import { useState } from 'react';
import { BookOpen, Loader2, Sparkles, ExternalLink } from 'lucide-react';
import type { LearningResource } from '../types';
import { SectionCard, EmptyState } from './ui';

interface Props {
  missingSkills: string[];
  apiKey: string;
}

export function RecommendedResources({ missingSkills, apiKey }: Props) {
  const [resources, setResources] = useState<LearningResource[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/resources`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ missingSkills, apiKey: apiKey || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `Failed (${res.status})`);
      if (!Array.isArray(data?.resources)) throw new Error('Invalid resources response.');
      setResources(data.resources as LearningResource[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionCard icon={BookOpen} title="Recommended Resources" accent="bg-gradient-to-br from-amber-500 to-orange-600">
      {!resources && !loading && !error && (
        <EmptyState
          icon={BookOpen}
          title="Find learning resources"
          description="Get curated courses, docs, and tutorials for the skills you're missing."
        />
      )}

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {resources && (
        <div className="grid gap-3 sm:grid-cols-2">
          {resources.map((r, i) => (
            <a
              key={i}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-xl border border-slate-200/60 bg-slate-50/50 p-4 transition-all hover:-translate-y-0.5 hover:border-amber-500/30 dark:border-white/5 dark:bg-white/[0.03]"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-300">{r.type}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{r.provider}</span>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">{r.title}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{r.skill}</p>
              <p className="mt-2 flex-1 text-xs text-slate-500 dark:text-slate-400">{r.reason}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-300">
                Open <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      )}

      <button
        onClick={generate}
        disabled={loading || missingSkills.length === 0}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Finding resources...</> : <><Sparkles className="h-4 w-4" /> {resources ? 'Refresh Resources' : 'Recommend Resources'}</>}
      </button>
    </SectionCard>
  );
}
