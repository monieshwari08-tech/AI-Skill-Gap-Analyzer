import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MODEL = "gemini-3-flash-preview";

interface AnalyzeBody {
  skills: string;
  dreamJob: string;
  apiKey?: string;
}

function validateResult(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  if (typeof p.matchScore !== "number") return false;
  if (!Array.isArray(p.strongSkills) || !p.strongSkills.every((s) => typeof s === "string")) return false;
  if (!Array.isArray(p.missingSkills) || !p.missingSkills.every((s) => typeof s === "string")) return false;
  if (!Array.isArray(p.roadmap)) return false;
  for (const d of p.roadmap) {
    if (!d || typeof d !== "object") return false;
    const day = d as Record<string, unknown>;
    if (typeof day.day !== "number" || typeof day.focus !== "string" || typeof day.task !== "string") return false;
  }
  if (!Array.isArray(p.projects)) return false;
  for (const proj of p.projects) {
    if (!proj || typeof proj !== "object") return false;
    const pr = proj as Record<string, unknown>;
    if (typeof pr.title !== "string" || typeof pr.description !== "string") return false;
    if (!Array.isArray(pr.skillsGained) || !pr.skillsGained.every((s) => typeof s === "string")) return false;
  }
  if (!Array.isArray(p.careerTips) || !p.careerTips.every((t) => typeof t === "string")) return false;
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
    const { skills, dreamJob, apiKey } = (await req.json()) as AnalyzeBody;

    if (!skills || !dreamJob) {
      return new Response(
        JSON.stringify({ error: "Skills and dream job are required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY") || apiKey;
    if (!geminiKey) {
      return new Response(
        JSON.stringify({
          error:
            "No Gemini API key configured. Add your key in the app settings or set the GEMINI_API_KEY secret.",
        }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = `You are an expert technical career advisor and skills analyst.

A user has provided:
- Current skills: "${skills}"
- Dream job: "${dreamJob}"

Analyze the gap between the user's current skills and the typical requirements for the dream job.

Return ONLY a valid JSON object (no markdown, no code fences) with this exact shape:
{
  "matchScore": number (0-100, how well current skills match the dream job),
  "strongSkills": string[] (skills the user already has that are relevant to the dream job),
  "missingSkills": string[] (important skills for the dream job the user lacks),
  "roadmap": [{ "day": number (1-30), "focus": string, "task": string }] (a 30-day learning plan, one entry per day, grouped into weekly themes),
  "projects": [{ "title": string, "description": string, "skillsGained": string[] }] (3 recommended portfolio projects),
  "careerTips": string[] (5 actionable career tips specific to this dream job)
}

Be specific, practical, and concise. Tailor everything to the dream job.`;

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

    if (!validateResult(parsed)) {
      return new Response(
        JSON.stringify({ error: "AI response did not match the expected format. Please try again." }),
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
