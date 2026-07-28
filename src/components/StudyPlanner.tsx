import { useState } from 'react';
import { CalendarClock, Loader2, Sparkles } from 'lucide-react';
import type { StudyPlan } from '../types';
import { SectionCard, EmptyState } from './ui';

interface Props {
  dreamJob: string;
  apiKey: string;
}

export function StudyPlanner({ dreamJob, apiKey }: Props) {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/study-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ dreamJob, apiKey: apiKey || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Failed (${res.status})`);
      if (typeof data?.goal !== 'string') throw new Error('Invalid plan response.');
      setPlan(data as StudyPlan);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionCard icon={CalendarClock} title="AI Study Planner" accent="bg-gradient-to-br from-violet-500 to-purple-600">
      {!plan && !loading && !error && (
        <EmptyState
          icon={CalendarClock}
          title="Generate a study plan"
          description={`Get a personalized day-by-day study schedule for becoming a ${dreamJob || 'your dream role'}.`}
        />
      )}

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {plan && (
        <div className="mb-4 rounded-xl border border-slate-200/60 bg-slate-50/50 p-4 dark:border-white/5 dark:bg-white/[0.03]">
          <p className="text-sm font-medium text-slate-900 dark:text-white">{plan.goal}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plan.weeklyHours} hours per week</p>
        </div>
      )}

      {plan?.days.map((d) => (
        <div key={d.day} className="mb-2 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 dark:border-white/5 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-xs font-bold text-violet-600 dark:text-violet-300">
              {d.day}
            </span>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{d.title}</p>
            <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">{d.duration}</span>
          </div>
          <ul className="mt-2 ml-9 space-y-1">
            {d.activities.map((a, i) => (
              <li key={i} className="text-xs text-slate-500 dark:text-slate-400">• {a}</li>
            ))}
          </ul>
        </div>
      ))}

      <button
        onClick={generate}
        disabled={loading || !dreamJob}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : <><Sparkles className="h-4 w-4" /> {plan ? 'Regenerate Plan' : 'Generate Study Plan'}</>}
      </button>
    </SectionCard>
  );
}
