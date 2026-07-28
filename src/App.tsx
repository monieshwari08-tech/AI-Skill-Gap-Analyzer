import { useState, useCallback } from 'react';
import { BrainCircuit, Loader2, Sparkles, KeyRound, Github, Zap, Target, Rocket } from 'lucide-react';
import { analyzeSkills, useGeminiKey } from './lib/api';
import type { AnalysisResult } from './types';
import { AnalysisResults } from './components/AnalysisResults';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ThemeToggle } from './components/ThemeToggle';
import { useHistory } from './lib/useHistory';
import { HistoryPanel } from './components/HistoryPanel';
import { GrowthTracker } from './components/GrowthTracker';
import { StudyPlanner } from './components/StudyPlanner';
import { RoadmapTimeline } from './components/RoadmapTimeline';
import { RecommendedResources } from './components/RecommendedResources';
import { AchievementBadges } from './components/AchievementBadges';
import { DailyQuote } from './components/DailyQuote';
import { DownloadPlan } from './components/DownloadPlan';

const EXAMPLE_JOBS = [
  'Full Stack Developer',
  'Data Scientist',
  'Java Developer',
  'DevOps Engineer',
  'Machine Learning Engineer',
];

export function App() {
  const { apiKey } = useGeminiKey();
  const history = useHistory<AnalysisResult>();
  const [skills, setSkills] = useState('');
  const [dreamJob, setDreamJob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [keyModalOpen, setKeyModalOpen] = useState(false);

  const handleAnalyze = async () => {
    if (!skills.trim() || !dreamJob.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeSkills(skills.trim(), dreamJob.trim(), apiKey);
      setResult(data);
      history.add({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        dreamJob: dreamJob.trim(),
        skills: skills.trim(),
        matchScore: data.matchScore,
        result: data,
      });
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const canAnalyze = skills.trim() && dreamJob.trim() && !loading;

  const loadHistoryEntry = useCallback((entry: typeof history.history[number]) => {
    setSkills(entry.skills);
    setDreamJob(entry.dreamJob);
    setResult(entry.result);
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-sky-300/30 blur-[120px] dark:bg-sky-600/20" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-indigo-300/30 blur-[120px] dark:bg-indigo-600/20" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-emerald-300/20 blur-[120px] dark:bg-emerald-600/10" />
      </div>

      <div className="relative">
        {/* Header */}
        <header className="border-b border-slate-200/60 backdrop-blur-sm dark:border-white/5">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-emerald-500">
                <BrainCircuit className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight">SkillGap<span className="text-sky-500 dark:text-sky-400">AI</span></span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setKeyModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {apiKey ? 'API Key Set' : 'Add API Key'}
              </button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Hero + form */}
        <main className="mx-auto max-w-6xl px-6 py-12">
          <section className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              Powered by Google Gemini
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 bg-clip-text text-transparent dark:from-sky-400 dark:via-indigo-400 dark:to-emerald-400">
                Close the gap between
              </span>
              <br />
              you and your dream job
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-500 dark:text-slate-400">
              Enter your current skills and the role you're aiming for. Get an instant
              AI-powered skill match score, a 30-day roadmap, project ideas, and career tips.
            </p>
          </section>

          {/* Form card */}
          <section className="mx-auto mt-10 max-w-2xl">
            <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-6 backdrop-blur-sm sm:p-8 dark:border-white/10 dark:bg-white/5">
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Your current skills
                  </label>
                  <textarea
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    rows={4}
                    placeholder="e.g. HTML, CSS, JavaScript, React, some Node.js, basic SQL..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 dark:border-white/10 dark:bg-slate-900/60 dark:text-white dark:placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Dream job
                  </label>
                  <input
                    type="text"
                    value={dreamJob}
                    onChange={(e) => setDreamJob(e.target.value)}
                    placeholder="e.g. Full Stack Developer"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 dark:border-white/10 dark:bg-slate-900/60 dark:text-white dark:placeholder-slate-500"
                  />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {EXAMPLE_JOBS.map((job) => (
                      <button
                        key={job}
                        onClick={() => setDreamJob(job)}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500 transition-colors hover:border-sky-500/40 hover:text-sky-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-sky-300"
                      >
                        {job}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing your skills...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Analyze
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Feature strip */}
          {!result && !loading && (
            <section className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3">
              {[
                { icon: Target, title: 'Match Score', desc: 'See how your skills stack up against the role.' },
                { icon: Rocket, title: '30-Day Roadmap', desc: 'A day-by-day plan to close your skill gaps.' },
                { icon: Github, title: 'Projects & Tips', desc: 'Portfolio ideas and career guidance tailored to you.' },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/60 bg-white/80 p-5 text-center transition-all hover:-translate-y-0.5 hover:bg-white hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/[0.07]"
                >
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20">
                    <f.icon className="h-5 w-5 text-sky-500 dark:text-sky-300" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
                </div>
              ))}
            </section>
          )}

          {/* Results */}
          {result && (
            <>
              <section id="results" className="mt-12 scroll-mt-20">
                <AnalysisResults result={result} dreamJob={dreamJob} />
              </section>

              <section className="mt-8 grid gap-4 lg:grid-cols-2">
                <GrowthTracker history={history.history} />
                <DailyQuote />
              </section>

              <section className="mt-8">
                <StudyPlanner dreamJob={dreamJob} apiKey={apiKey} />
              </section>

              <section className="mt-8">
                <RoadmapTimeline roadmap={result.roadmap} />
              </section>

              <section className="mt-8">
                <RecommendedResources missingSkills={result.missingSkills} apiKey={apiKey} />
              </section>

              <section className="mt-8">
                <AchievementBadges historyCount={history.history.length} bestScore={Math.max(...history.history.map((h) => h.matchScore), 0)} />
              </section>

              <section className="mt-8">
                <DownloadPlan dreamJob={dreamJob} result={result} />
              </section>
            </>
          )}
        </main>

        {history.history.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 pb-12">
            <HistoryPanel
              history={history.history}
              onLoad={loadHistoryEntry}
              onDelete={history.remove}
              onClear={history.clear}
            />
          </section>
        )}

        <footer className="border-t border-slate-200/60 py-6 text-center text-xs text-slate-400 dark:border-white/5 dark:text-slate-500">
          Built with React, Tailwind CSS &amp; Google Gemini
        </footer>
      </div>

      <ApiKeyModal open={keyModalOpen} onClose={() => setKeyModalOpen(false)} />
    </div>
  );
}

export default App;
