import { useState, useCallback } from 'react';
import type { AnalysisResult } from '../types';

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-skills`;
const KEY_STORAGE = 'gemini_api_key';

export function useGeminiKey() {
  const [apiKey, setApiKey] = useState<string>(
    () => localStorage.getItem(KEY_STORAGE) || ''
  );

  const save = useCallback((key: string) => {
    localStorage.setItem(KEY_STORAGE, key);
    setApiKey(key);
  }, []);

  return { apiKey, save };
}

export async function analyzeSkills(
  skills: string,
  dreamJob: string,
  apiKey: string
): Promise<AnalysisResult> {
  const res = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ skills, dreamJob, apiKey: apiKey || undefined }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (typeof data?.matchScore !== 'number') {
    throw new Error('Received an invalid analysis response.');
  }

  return data as AnalysisResult;
}
