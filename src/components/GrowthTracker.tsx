import { TrendingUp } from 'lucide-react';
import type { AnalysisResult } from '../types';
import type { HistoryEntry } from '../lib/useHistory';
import { SectionCard, EmptyState } from './ui';

interface Props {
  history: HistoryEntry<AnalysisResult>[];
}

export function GrowthTracker({ history }: Props) {
  const scores = [...history].reverse().map((h) => h.matchScore);
  const max = Math.max(...scores, 100);
  const min = Math.min(...scores, 0);
  const range = max - min || 1;
  const width = 280;
  const height = 120;
  const pad = 8;

  const points = scores.map((s, i) => {
    const x = pad + (i / Math.max(scores.length - 1, 1)) * (width - pad * 2);
    const y = height - pad - ((s - min) / range) * (height - pad * 2);
    return { x, y, score: s };
  });

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0
    ? `${path} L ${points[points.length - 1].x} ${height - pad} L ${points[0].x} ${height - pad} Z`
    : '';

  const trend = scores.length >= 2 ? scores[scores.length - 1] - scores[0] : 0;

  return (
    <SectionCard icon={TrendingUp} title="Skill Growth Tracker" accent="bg-gradient-to-br from-emerald-500 to-teal-600">
      {scores.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No data yet" description="Run an analysis to start tracking your match score over time." />
      ) : (
        <div>
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
            <defs>
              <linearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(16 185 129)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="rgb(16 185 129)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {points.length > 1 && <path d={areaPath} fill="url(#growthArea)" />}
            {points.length > 1 && (
              <path d={path} fill="none" stroke="rgb(16 185 129)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            )}
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="3.5" fill="rgb(16 185 129)" />
                <text x={p.x} y={p.y - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="9">
                  {p.score}
                </text>
              </g>
            ))}
          </svg>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">{scores.length} analysis{scores.length !== 1 ? 'es' : ''}</span>
            {trend !== 0 && (
              <span className={trend > 0 ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'font-medium text-rose-600 dark:text-rose-400'}>
                {trend > 0 ? '+' : ''}{trend} pts trend
              </span>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
