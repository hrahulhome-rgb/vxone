import {X} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {ToolCategory} from '../types/tools';
import {normalizeAndValidateUrl} from '../utils/url';

export interface NewToolPayload {
  name: string;
  url: string;
  category: ToolCategory;
  buttonLabel: string;
  statusLabel: string;
  description: string;
}

interface AddToolModalProps {
  onClose: () => void;
  onAdd: (payload: NewToolPayload) => Promise<void>;
}

const CATEGORIES: ToolCategory[] = ['Audit & QA', 'Operations', 'Analytics', 'Support', 'Custom'];
const NOTICE_OPTIONS = ['Now Live', 'New', 'Live', 'Updated', 'None'] as const;

export function AddToolModal({onClose, onAdd}: AddToolModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ToolCategory>('Custom');
  const [buttonLabel, setButtonLabel] = useState('');
  const [statusLabel, setStatusLabel] = useState<string>('Now Live');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Enter a tool name.');
      return;
    }
    const validUrl = normalizeAndValidateUrl(url);
    if (!validUrl) {
      setError('Enter a valid http:// or https:// URL.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onAdd({
        name: cleanName,
        url: validUrl,
        category,
        buttonLabel: buttonLabel.trim() || 'Open Here',
        statusLabel: statusLabel === 'None' ? '' : statusLabel,
        description:
          description.trim() ||
          `Direct access link to ${cleanName} for daily agent operations.`,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save link.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-tool-title"
    >
      <div className="w-full max-w-lg bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFE6F2] dark:border-[#1D2B46]">
          <h2
            id="add-tool-title"
            className="font-display text-lg font-semibold text-[#172033] dark:text-[#EFF4FC]"
          >
            Add Agent Link
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 -mr-2 text-slate-500 hover:text-vertex-700 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="tool-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Tool Name
            </label>
            <input
              id="tool-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Shift Schedule Portal"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
            />
          </div>

          <div>
            <label
              htmlFor="tool-url"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Destination URL
            </label>
            <input
              id="tool-url"
              type="text"
              required
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              placeholder="https://example.netlify.app"
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tool-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="tool-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ToolCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tool-button-label"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Button Label
              </label>
              <input
                id="tool-button-label"
                type="text"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                placeholder="Open Here"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tool-status-label"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Launcher Notification Header
            </label>
            <select
              id="tool-status-label"
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
            >
              {NOTICE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tool-description"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="tool-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief note explaining when agents should use this link."
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#192846] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 disabled:opacity-60 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSubmitting ? 'Saving...' : 'Save Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
