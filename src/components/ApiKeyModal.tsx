import { useState } from 'react';
import { KeyRound, X, Check } from 'lucide-react';
import { useGeminiKey } from '../lib/api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ApiKeyModal({ open, onClose }: Props) {
  const { apiKey, save } = useGeminiKey();
  const [draft, setDraft] = useState(apiKey);

  if (!open) return null;

  const handleSave = () => {
    save(draft.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm dark:bg-slate-950/70" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600">
            <KeyRound className="h-5 w-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Gemini API Key</h3>
        </div>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          Paste your Google Gemini API key. It's stored only in your browser and sent
          to the secure edge function — never exposed in the page source.
        </p>
        <input
          type="password"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="AIza..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-sky-500/50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-slate-500"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            <Check className="h-4 w-4" />
            Save
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          Get a key at aistudio.google.com/app/apikey
        </p>
      </div>
    </div>
  );
}
