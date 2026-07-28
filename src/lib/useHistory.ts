import { useEffect, useState, useCallback } from 'react';

const KEY = 'skillgapai_history';

export interface HistoryEntry<T> {
  id: string;
  date: string;
  dreamJob: string;
  skills: string;
  matchScore: number;
  result: T;
}

function read<T>(): HistoryEntry<T>[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry<T>[];
  } catch {
    return [];
  }
}

export function useHistory<T>() {
  const [history, setHistory] = useState<HistoryEntry<T>[]>(() => read<T>());

  useEffect(() => {
    const handler = () => setHistory(read<T>());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const add = useCallback((entry: HistoryEntry<T>) => {
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setHistory([]);
    localStorage.setItem(KEY, '[]');
  }, []);

  return { history, add, remove, clear };
}
