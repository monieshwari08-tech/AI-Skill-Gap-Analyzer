import type { ReactNode } from 'react';

interface SectionCardProps {
  icon: React.ElementType;
  title: string;
  accent: string;
  children: ReactNode;
}

export function SectionCard({ icon: Icon, title, accent, children }: SectionCardProps) {
  return (
    <div className="group rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm p-6 transition-all duration-300 hover:border-slate-300 hover:bg-white hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/[0.07]">
      <div className="flex items-center gap-3 mb-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

interface PillProps {
  label: string;
  tone: 'green' | 'red' | 'blue';
}

export function Pill({ label, tone }: PillProps) {
  const tones = {
    green: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    red: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    blue: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${tones[tone]}`}>
      {label}
    </span>
  );
}

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-white/10 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5">
        <Icon className="h-6 w-6 text-slate-400" />
      </div>
      <h4 className="font-semibold text-slate-700 dark:text-slate-200">{title}</h4>
      <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  );
}
