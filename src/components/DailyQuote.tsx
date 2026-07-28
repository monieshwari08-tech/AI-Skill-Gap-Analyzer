import { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';
import { SectionCard } from './ui';

const QUOTES = [
  'The expert in anything was once a beginner.',
  'Your only competition is who you were yesterday.',
  'Skills are built in hours, not in days. Show up daily.',
  'The gap between where you are and where you want to be is closed by learning.',
  'Every master was once a disaster who refused to give up.',
  'Learn as if you will live forever, live as if you will die tomorrow.',
  'The beautiful thing about learning is nobody can take it away from you.',
  'Success is the sum of small efforts repeated day in and day out.',
  'Don\'t watch the clock; do what it does. Keep going.',
  'The only way to do great work is to love what you learn.',
  'An investment in knowledge pays the best interest.',
  'The more you learn, the more you earn — and the more you grow.',
  'Discipline is choosing between what you want now and what you want most.',
  'Fall seven times, stand up eight.',
  'The future depends on what you learn today.',
];

const KEY = 'skillgapai_quote';
const DAY_MS = 86400000;

function getDailyQuote(): string {
  const stored = localStorage.getItem(KEY);
  if (stored) {
    try {
      const { date, quote } = JSON.parse(stored);
      if (date === new Date().toDateString()) return quote;
    } catch { /* ignore */ }
  }
  const dayIndex = Math.floor(Date.now() / DAY_MS) % QUOTES.length;
  const quote = QUOTES[dayIndex];
  localStorage.setItem(KEY, JSON.stringify({ date: new Date().toDateString(), quote }));
  return quote;
}

export function DailyQuote() {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    setQuote(getDailyQuote());
  }, []);

  return (
    <SectionCard icon={Quote} title="Daily Motivation" accent="bg-gradient-to-br from-rose-500 to-pink-600">
      <div className="flex h-full flex-col justify-center">
        <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-white">
          "{quote}"
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          New quote every day
        </p>
      </div>
    </SectionCard>
  );
}
