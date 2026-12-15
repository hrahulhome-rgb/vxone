import {Clock, Monitor, Trash2} from 'lucide-react';
import {LaunchRecord} from '../types/tools';
import {extractDomain, formatLaunchTime} from '../utils/url';

interface RecentActivityListProps {
  records: LaunchRecord[];
  onClearHistory: () => void;
  onBrowseTools: () => void;
  onOpenRecord: (record: LaunchRecord) => void;
}

export function RecentActivityList({
  records,
  onClearHistory,
  onBrowseTools,
  onOpenRecord,
}: RecentActivityListProps) {
  if (records.length === 0) {
    return (
      <div className="bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl p-10 text-center">
        <div className="mx-auto h-11 w-11 rounded-lg bg-vertex-100 dark:bg-[#192846] text-vertex-700 dark:text-[#9EB8F5] flex items-center justify-center mb-4">
          <Clock className="h-5 w-5" />
        </div>
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          No recent tool launches recorded
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Open any tool from the directory or quick-launch bar and your local session history will appear here for fast re-access.
        </p>
        <button
          type="button"
          onClick={onBrowseTools}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          View All Tools
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#DFE6F2] dark:border-[#1D2B46]">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Session Launch History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Stored locally in this browser for quick return access
          </p>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-vertex-50 dark:hover:bg-[#192846] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DFE6F2] dark:border-[#1D2B46] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3 px-5">Tool</th>
              <th className="py-3 px-4">Domain</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-5 text-right">Reopen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF2F9] dark:divide-[#1A263E] text-sm">
            {records.map((rec) => (
              <tr
                key={rec.id}
                className="hover:bg-vertex-50/80 dark:hover:bg-[#15223B]/60 transition-colors"
              >
                <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {rec.toolName}
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {extractDomain(rec.url)}
                </td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {formatLaunchTime(rec.timestamp)}
                </td>
                <td className="py-3 px-5 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(rec)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-vertex-700 dark:text-[#9EB8F5] hover:bg-vertex-100 dark:hover:bg-[#192846] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Open Here</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
