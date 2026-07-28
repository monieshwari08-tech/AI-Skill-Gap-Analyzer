import { useEffect, useState } from 'react';

interface Props {
  score: number;
}

export function ScoreRing({ score }: Props) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * score));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const radius = 70;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (display / 100) * circ;

  const hue = score >= 70 ? 'emerald' : score >= 40 ? 'amber' : 'rose';
  const colorMap: Record<string, string> = {
    emerald: '#10b981',
    amber: '#f59e0b',
    rose: '#f43f5e',
  };

  return (
    <div className="relative flex items-center justify-center">
      <svg width="180" height="180" viewBox="0 0 180 180" className="-rotate-90">
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          className="text-slate-200 dark:text-slate-200/20"
        />
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke={colorMap[hue]}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.1s linear' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold text-slate-900 dark:text-white tabular-nums">{display}</span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-widest uppercase">
          Match Score
        </span>
      </div>
    </div>
  );
}
