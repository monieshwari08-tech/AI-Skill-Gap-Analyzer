import { CheckCircle2, AlertTriangle, Lightbulb, FolderGit2, Calendar, Sparkles } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { ScoreRing } from './ScoreRing';
import { SectionCard, Pill } from './ui';

interface Props {
  result: AnalysisResult;
  dreamJob: string;
}

export function AnalysisResults({ result, dreamJob }: Props) {
  const weeks: { week: number; days: typeof result.roadmap }[] = [];
  for (let i = 0; i < result.roadmap.length; i += 7) {
    weeks.push({ week: weeks.length + 1, days: result.roadmap.slice(i, i + 7) });
  }

  return (
    <div className="space-y-6">
      {/* Hero score */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/60 bg-gradient-to-br from-white via-slate-50 to-slate-100 p-8 dark:border-white/10 dark:from-slate-800/80 dark:via-slate-900/80 dark:to-slate-950/80">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              Analysis for {dreamJob}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Skill Gap Report</h2>
            <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {result.matchScore >= 70
                ? "You're well on your way. Polish the gaps below to stand out."
                : result.matchScore >= 40
                  ? "Solid foundation with clear gaps. Follow the roadmap to close them."
                  : "Early days, but a clear path exists. Start with the roadmap."}
            </p>
          </div>
          <ScoreRing score={result.matchScore} />
        </div>
      </div>

      {/* Skills */}
      <div className="grid gap-6 md:grid-cols-2">
        <SectionCard icon={CheckCircle2} title="Strong Skills" accent="bg-gradient-to-br from-emerald-500 to-teal-600">
          {result.strongSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {result.strongSkills.map((s) => (
                <Pill key={s} label={s} tone="green" />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No strongly matching skills detected yet.</p>
          )}
        </SectionCard>

        <SectionCard icon={AlertTriangle} title="Missing Skills" accent="bg-gradient-to-br from-rose-500 to-orange-600">
          {result.missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {result.missingSkills.map((s) => (
                <Pill key={s} label={s} tone="red" />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No major gaps detected. Impressive!</p>
          )}
        </SectionCard>
      </div>

      {/* Roadmap */}
      <SectionCard icon={Calendar} title="30-Day Learning Roadmap" accent="bg-gradient-to-br from-sky-500 to-indigo-600">
        <div className="space-y-6">
          {weeks.map((w) => (
            <div key={w.week}>
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-xs font-bold text-sky-600 dark:text-sky-300">
                  W{w.week}
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-sky-500/40 to-transparent" />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {w.days.map((d) => (
                  <div
                    key={d.day}
                    className="flex gap-3 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 transition-colors hover:border-sky-500/30 hover:bg-sky-500/5 dark:border-white/5 dark:bg-white/[0.03]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {d.day}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{d.focus}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{d.task}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Projects */}
      <SectionCard icon={FolderGit2} title="Recommended Projects" accent="bg-gradient-to-br from-violet-500 to-purple-600">
        <div className="grid gap-4 md:grid-cols-3">
          {result.projects.map((p, i) => (
            <div
              key={p.title}
              className="relative flex flex-col rounded-xl border border-slate-200/60 bg-slate-50/50 p-4 transition-all duration-300 hover:border-violet-500/30 hover:bg-violet-500/5 dark:border-white/5 dark:bg-white/[0.03]"
            >
              <span className="absolute right-3 top-3 text-3xl font-bold text-slate-900/5 dark:text-white/5">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h4 className="mb-2 pr-8 font-semibold text-slate-900 dark:text-white">{p.title}</h4>
              <p className="mb-3 flex-1 text-sm text-slate-500 dark:text-slate-400">{p.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.skillsGained.map((s) => (
                  <Pill key={s} label={s} tone="blue" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Career tips */}
      <SectionCard icon={Lightbulb} title="Career Tips" accent="bg-gradient-to-br from-amber-500 to-orange-600">
        <ul className="space-y-3">
          {result.careerTips.map((tip, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-700 dark:text-slate-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-600 dark:text-amber-300">
                {i + 1}
              </span>
              <span className="pt-0.5">{tip}</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
