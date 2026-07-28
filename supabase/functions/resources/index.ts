import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MODEL = "gemini-3-flash-preview";

interface LearningResource {
  skill: string;
  title: string;
  type: string;
  provider: string;
  url: string;
  reason: string;
}

function validateResources(parsed: unknown): parsed is { resources: LearningResource[] } {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  if (!Array.isArray(p.resources)) return false;
  for (const r of p.resources) {
    if (!r || typeof r !== "object") return false;
    const res = r as Record<string, unknown>;
    if (typeof res.skill !== "string" || typeof res.title !== "string" ||
        typeof res.type !== "string" || typeof res.provider !== "string" ||
        typeof res.url !== "string" || typeof res.reason !== "string") return false;
  }
  return true;
}

const BUSY_MESSAGE = "The AI service is temporarily busy. Please try again in a few moments.";
const RETRY_DELAYS_MS = [1000, 2000, 4000];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryable(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function callGemini(geminiKey: string, prompt: string): Promise<string> {
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    let res: Response;
    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
          }),
        }
      );
    } catch {
      if (attempt >= RETRY_DELAYS_MS.length) throw new Error(BUSY_MESSAGE);
      await sleep(RETRY_DELAYS_MS[attempt]);
      continue;
    }

    if (res.ok) {
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    }

    await res.text().catch(() => {});

    if (!isRetryable(res.status) || attempt >= RETRY_DELAYS_MS.length) {
      throw new Error(BUSY_MESSAGE);
    }
    await sleep(RETRY_DELAYS_MS[attempt]);
  }
  throw new Error(BUSY_MESSAGE);
}

function extractJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object found in AI response.");
    return JSON.parse(match[0]);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { missingSkills, apiKey } = await req.json();

    if (!missingSkills || !Array.isArray(missingSkills) || missingSkills.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing skills array is required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY") || apiKey;
    if (!geminiKey) {
      return new Response(
        JSON.stringify({ error: "No Gemini API key configured. Add your key in the app settings." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = `You are an expert learning resource curator.
The user is missing these skills: ${missingSkills.join(", ")}.
For each skill, recommend the best free or accessible learning resource.
Return ONLY a valid JSON object (no markdown, no code fences) with this exact shape:
{
  "resources": [{
    "skill": string,
    "title": string (name of the course/doc/tutorial),
    "type": string (e.g. "Course", "Docs", "Tutorial", "Video"),
    "provider": string (e.g. "freeCodeCamp", "MDN", "YouTube"),
    "url": string (a real, working URL — use well-known official sites only),
    "reason": string (one sentence why this resource)
  }]
}
Provide one resource per skill. Use only real, well-known URLs.`;

    const text = await callGemini(geminiKey, prompt);
    if (!text.trim()) {
      return new Response(
        JSON.stringify({ error: "AI returned an empty response. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let parsed: unknown;
    try {
      parsed = extractJson(text);
    } catch {
      return new Response(
        JSON.stringify({ error: "Could not parse the AI response. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!validateResources(parsed)) {
      return new Response(
        JSON.stringify({ error: "AI response did not match the expected resources format. Please try again." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Unexpected server error." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
