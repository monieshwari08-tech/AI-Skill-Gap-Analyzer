import { Download } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { SectionCard } from './ui';

interface Props {
  dreamJob: string;
  result: AnalysisResult;
}

export function DownloadPlan({ dreamJob, result }: Props) {
  const download = () => {
    const date = new Date().toLocaleDateString();
    const html = buildPdfHtml(dreamJob, date, result);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      win.onload = () => {
        win.print();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
    }
  };

  return (
    <SectionCard icon={Download} title="Download Learning Plan" accent="bg-gradient-to-br from-slate-600 to-slate-800">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Export your complete AI learning plan as a printable PDF — including your match score, skill gaps, 30-day roadmap, projects, and career tips.
      </p>
      <button
        onClick={download}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-600 to-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-lg disabled:opacity-50"
      >
        <Download className="h-4 w-4" /> Download as PDF
      </button>
    </SectionCard>
  );
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildPdfHtml(dreamJob: string, date: string, r: AnalysisResult): string {
  const weeks: Record<number, typeof r.roadmap> = {};
  r.roadmap.forEach((d) => {
    const w = Math.ceil(d.day / 7);
    (weeks[w] ||= []).push(d);
  });

  return `<!doctype html><html><head><meta charset="utf-8"><title>Learning Plan — ${esc(dreamJob)}</title>
<style>
  *{box-sizing:border-box} body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:800px;margin:0 auto;padding:40px 20px;color:#1e293b;line-height:1.6}
  h1{font-size:28px;margin:0 0 4px;background:linear-gradient(90deg,#0ea5e9,#6366f1,#10b981);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .sub{color:#64748b;font-size:14px;margin-bottom:24px}
  .score{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:12px;background:#f1f5f9;font-weight:700;font-size:20px;margin-bottom:24px}
  h2{font-size:20px;margin:28px 0 12px;border-bottom:2px solid #e2e8f0;padding-bottom:6px}
  .pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
  .pill{padding:4px 12px;border-radius:999px;font-size:13px;font-weight:500}
  .green{background:#dcfce7;color:#166534}.red{background:#fee2e2;color:#991b1b}
  .day{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #f1f5f9}
  .day .n{flex-shrink:0;width:28px;height:28px;border-radius:8px;background:#e0f2fe;color:#0369a1;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px}
  .week{font-weight:700;color:#475569;margin:16px 0 4px;font-size:14px}
  .proj{border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px}
  .proj h4{margin:0 0 4px;font-size:15px}.proj p{margin:0 0 6px;font-size:13px;color:#64748b}
  ol{padding-left:20px}ol li{margin-bottom:6px}
  @media print{body{padding:20px}}
</style></head><body>
  <h1>Learning Plan</h1>
  <p class="sub">Dream job: ${esc(dreamJob)} &middot; Generated ${esc(date)}</p>
  <div class="score">Match Score: ${r.matchScore}/100</div>

  <h2>Strong Skills</h2>
  <div class="pills">${r.strongSkills.map((s) => `<span class="pill green">${esc(s)}</span>`).join('')}</div>

  <h2>Missing Skills</h2>
  <div class="pills">${r.missingSkills.map((s) => `<span class="pill red">${esc(s)}</span>`).join('')}</div>

  <h2>30-Day Roadmap</h2>
  ${Object.entries(weeks).map(([w, days]) => `<div class="week">Week ${w}</div>${days.map((d) => `<div class="day"><div class="n">${d.day}</div><div><strong>${esc(d.focus)}</strong><br><span style="font-size:13px;color:#64748b">${esc(d.task)}</span></div></div>`).join('')}`).join('')}

  <h2>Recommended Projects</h2>
  ${r.projects.map((p) => `<div class="proj"><h4>${esc(p.title)}</h4><p>${esc(p.description)}</p><div class="pills">${p.skillsGained.map((s) => `<span class="pill green">${esc(s)}</span>`).join('')}</div></div>`).join('')}

  <h2>Career Tips</h2>
  <ol>${r.careerTips.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
</body></html>`;
}
