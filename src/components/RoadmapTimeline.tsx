import { Map } from 'lucide-react';
import type { RoadmapDay } from '../types';
import { SectionCard } from './ui';

interface Props {
  roadmap: RoadmapDay[];
}

export function RoadmapTimeline({ roadmap }: Props) {
  return (
    <SectionCard icon={Map} title="Learning Roadmap Timeline" accent="bg-gradient-to-br from-sky-500 to-cyan-600">
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-sky-500/40 via-sky-500/20 to-transparent" />
        <div className="space-y-3">
          {roadmap.map((day) => (
            <div key={day.day} className="relative flex gap-4 pl-0">
              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-sky-500/30 bg-white text-xs font-bold text-sky-600 shadow-sm dark:bg-slate-900 dark:text-sky-300">
                {day.day}
              </div>
              <div className="flex-1 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 transition-colors hover:border-sky-500/30 dark:border-white/5 dark:bg-white/[0.03]">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{day.focus}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{day.task}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
