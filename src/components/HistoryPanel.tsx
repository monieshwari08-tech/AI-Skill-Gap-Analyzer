import { History, Trash2, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import type { AnalysisResult } from '../types';
import type { HistoryEntry } from '../lib/useHistory';

interface Props {
  history: HistoryEntry<AnalysisResult>[];
  onLoad: (entry: HistoryEntry<AnalysisResult>) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onLoad, onDelete, onClear }: Props) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-6 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-500 to-slate-700">
            <History className="h-5 w-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Analysis History</h3>
        </div>
        {history.length > 0 && !confirmClear && (
          <button
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
        {confirmClear && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Sure?</span>
            <button
              onClick={() => { onClear(); setConfirmClear(false); }}
              className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-600"
            >
              Yes, clear
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {history.map((entry) => (
          <div
            key={entry.id}
            className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 transition-colors hover:border-sky-500/30 dark:border-white/5 dark:bg-white/[0.03]"
          >
            <button onClick={() => onLoad(entry)} className="flex flex-1 items-center gap-3 text-left">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/20 to-indigo-500/20 text-sm font-bold text-sky-600 dark:text-sky-300">
                {entry.matchScore}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{entry.dreamJob}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onLoad(entry)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-sky-500/10 hover:text-sky-500"
                aria-label="Load"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(entry.id)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
