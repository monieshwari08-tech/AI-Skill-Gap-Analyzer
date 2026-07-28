import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MODEL = "gemini-3-flash-preview";

interface StudyPlanDay {
  day: number;
  title: string;
  duration: string;
  activities: string[];
}

interface StudyPlan {
  goal: string;
  weeklyHours: number;
  days: StudyPlanDay[];
}

function validatePlan(parsed: unknown): parsed is StudyPlan {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  if (typeof p.goal !== "string" || !p.goal.trim()) return false;
  if (typeof p.weeklyHours !== "number" || p.weeklyHours <= 0) return false;
  if (!Array.isArray(p.days) || p.days.length === 0) return false;
  for (const d of p.days) {
    if (!d || typeof d !== "object") return false;
    const day = d as Record<string, unknown>;
    if (typeof day.day !== "number") return false;
    if (typeof day.title !== "string" || !day.title.trim()) return false;
    if (typeof day.duration !== "string" || !day.duration.trim()) return false;
    if (!Array.isArray(day.activities) || day.activities.length === 0) return false;
    if (!day.activities.every((a) => typeof a === "string" && a.trim())) return false;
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
    const { dreamJob, apiKey } = await req.json();

    if (!dreamJob || typeof dreamJob !== "string") {
      return new Response(
        JSON.stringify({ error: "Dream job is required." }),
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

    const prompt = `You are an expert study planner for tech careers.
Create a 7-day study plan to help someone become a "${dreamJob}".
Return ONLY a valid JSON object (no markdown, no code fences) with this exact shape:
{
  "goal": string (a one-sentence learning goal),
  "weeklyHours": number (suggested hours per week),
  "days": [{ "day": number (1-7), "title": string, "duration": string (e.g. "2 hours"), "activities": string[] (3-4 specific activities) }]
}
Be specific and practical.`;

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

    if (!validatePlan(parsed)) {
      return new Response(
        JSON.stringify({ error: "AI response did not match the expected study plan format. Please try again." }),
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
