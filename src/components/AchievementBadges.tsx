import { Award } from 'lucide-react';
import { SectionCard } from './ui';

interface Props {
  historyCount: number;
  bestScore: number;
}

interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: (p: Props) => boolean;
}

const BADGES: BadgeDef[] = [
  { id: 'first', title: 'First Steps', description: 'Completed your first analysis', icon: '🎯', check: (p) => p.historyCount >= 1 },
  { id: 'explorer', title: 'Explorer', description: 'Ran 3 analyses', icon: '🧭', check: (p) => p.historyCount >= 3 },
  { id: 'dedicated', title: 'Dedicated', description: 'Ran 5 analyses', icon: '🔥', check: (p) => p.historyCount >= 5 },
  { id: 'climbing', title: 'Climbing Up', description: 'Scored 50+ match', icon: '📈', check: (p) => p.bestScore >= 50 },
  { id: 'skilled', title: 'Skilled', description: 'Scored 75+ match', icon: '⭐', check: (p) => p.bestScore >= 75 },
  { id: 'expert', title: 'Expert', description: 'Scored 90+ match', icon: '🏆', check: (p) => p.bestScore >= 90 },
];

export function AchievementBadges(props: Props) {
  const earned = BADGES.filter((b) => b.check(props));
  const progress = Math.round((earned.length / BADGES.length) * 100);

  return (
    <SectionCard icon={Award} title="Achievement Badges" accent="bg-gradient-to-br from-yellow-500 to-amber-600">
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{earned.length} of {BADGES.length} earned</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {BADGES.map((badge) => {
          const isEarned = badge.check(props);
          return (
            <div
              key={badge.id}
              className={`flex flex-col items-center text-center transition-all ${isEarned ? 'opacity-100' : 'opacity-40 grayscale'}`}
            >
              <div className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl ${isEarned ? 'bg-gradient-to-br from-yellow-400/20 to-amber-500/20 ring-2 ring-amber-500/30' : 'bg-slate-200 dark:bg-white/5'}`}>
                {badge.icon}
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-900 dark:text-white">{badge.title}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{badge.description}</p>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
