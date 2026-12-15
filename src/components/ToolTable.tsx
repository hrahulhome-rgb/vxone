import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  GripVertical,
  Monitor,
  Pin,
  Trash2,
} from 'lucide-react';
import {AnimatePresence, LayoutGroup, motion} from 'motion/react';
import {type DragEvent, useState} from 'react';
import {AgentTool} from '../types/tools';
import {REORDER_SPRING, TACTILE_EASE} from '../utils/motion';
import {
  extractDomain,
  getNoticeIcon,
  getToolIcon,
  getToolNotice,
} from '../utils/url';

interface ToolTableProps {
  tools: AgentTool[];
  pinnedIds: string[];
  isAdmin: boolean;
  launchCounts: Record<string, number>;
  isArranging: boolean;
  draggedId: string | null;
  dragOverId: string | null;
  justMovedId: string | null;
  onTogglePin: (id: string) => void;
  onPreview: (tool: AgentTool) => void;
  onDeleteCustom?: (id: string) => void;
  onMoveTool: (id: string, direction: 'earlier' | 'later') => void;
  onDragStart: (e: DragEvent<HTMLElement>, id: string) => void;
  onDragOver: (e: DragEvent<HTMLTableRowElement>, id: string) => void;
  onDrop: (id: string) => void;
  onDragEnd: () => void;
}

export function ToolTable({
  tools,
  pinnedIds,
  isAdmin,
  launchCounts,
  isArranging,
  draggedId,
  dragOverId,
  justMovedId,
  onTogglePin,
  onPreview,
  onDeleteCustom,
  onMoveTool,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: ToolTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (tool: AgentTool) => {
    try {
      await navigator.clipboard.writeText(tool.url);
      setCopiedId(tool.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DFE6F2] dark:border-[#1D2B46] text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-3.5 px-5">Tool</th>
              <th className="py-3.5 px-4">Notice</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">URL</th>
              <th className="py-3.5 px-4 text-right">Opens</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <LayoutGroup id="tool-table-rows">
            <tbody className="divide-y divide-[#EDF2F9] dark:divide-[#1A263E] text-sm">
              {tools.map((tool, index) => {
                const Icon = getToolIcon(tool.iconKey);
                const isPinned = pinnedIds.includes(tool.id);
                const count = launchCounts[tool.id] || 0;
                const isDragging = draggedId === tool.id;
                const isDropTarget = dragOverId === tool.id && draggedId !== tool.id;
                const isJustMoved = justMovedId === tool.id;
                const orderLabel = String(index + 1).padStart(2, '0');
                const notice = getToolNotice(tool);
                const NoticeIcon = notice ? getNoticeIcon(notice.tone) : null;
                const noticeTextClass =
                  notice?.tone === 'new'
                    ? 'text-vertex-700 dark:text-[#9EB8F5]'
                    : notice?.tone === 'updated'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-teal-700 dark:text-teal-400';

                return (
                  <motion.tr
                    key={tool.id}
                    layout="position"
                    transition={{layout: REORDER_SPRING}}
                    draggable
                    onDragStartCapture={(e) => onDragStart(e, tool.id)}
                    onDragOver={(e) => onDragOver(e, tool.id)}
                    onDrop={() => onDrop(tool.id)}
                    onDragEnd={onDragEnd}
                    className={`transition-colors duration-200 ${
                      isDragging
                        ? 'bg-vertex-100/75 dark:bg-[#192846]/55 opacity-55'
                        : isJustMoved
                          ? 'bg-vertex-100/85 dark:bg-[#192846]/70'
                          : isDropTarget
                            ? 'bg-vertex-100/70 dark:bg-[#192846]/50'
                            : 'hover:bg-vertex-50/80 dark:hover:bg-[#15223B]/60'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2.5 min-w-[210px]">
                        <AnimatePresence initial={false}>
                          {isArranging && (
                            <motion.span
                              key="row-index"
                              initial={{opacity: 0, x: -4}}
                              animate={{opacity: 1, x: 0}}
                              exit={{opacity: 0, x: -4}}
                              transition={{duration: 0.16, ease: TACTILE_EASE}}
                              className="font-mono text-xs font-semibold tabular-nums text-vertex-700 dark:text-[#9EB8F5] shrink-0"
                            >
                              {orderLabel}
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span
                          title="Drag row to reorder"
                          aria-hidden="true"
                          className="text-slate-400 dark:text-slate-500 hover:text-vertex-700 dark:hover:text-[#9EB8F5] cursor-grab active:cursor-grabbing shrink-0 transition-colors"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <div className="h-8 w-8 rounded-md bg-vertex-100 dark:bg-[#192846] text-vertex-700 dark:text-[#A3BDF5] flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-[#172033] dark:text-[#EFF4FC] whitespace-nowrap">
                          {tool.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {notice && NoticeIcon ? (
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${noticeTextClass}`}
                        >
                          <NoticeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{notice.label}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {tool.category}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 max-w-[240px] truncate">
                      {extractDomain(tool.url)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {count}
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <AnimatePresence initial={false}>
                          {isArranging && (
                            <motion.div
                              key="table-arrows"
                              initial={{opacity: 0, scale: 0.85}}
                              animate={{opacity: 1, scale: 1}}
                              exit={{opacity: 0, scale: 0.85}}
                              transition={{duration: 0.18, ease: TACTILE_EASE}}
                              className="flex items-center gap-1"
                            >
                              <motion.button
                                type="button"
                                disabled={index === 0}
                                whileTap={index > 0 ? {scale: 0.9} : undefined}
                                onClick={() => onMoveTool(tool.id, 'earlier')}
                                aria-label={`Move ${tool.name} up`}
                                title="Move up"
                                className="h-9 w-8 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] text-vertex-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#192846] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </motion.button>
                              <motion.button
                                type="button"
                                disabled={index === tools.length - 1}
                                whileTap={index < tools.length - 1 ? {scale: 0.9} : undefined}
                                onClick={() => onMoveTool(tool.id, 'later')}
                                aria-label={`Move ${tool.name} down`}
                                title="Move down"
                                className="h-9 w-8 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] text-vertex-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#192846] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </motion.button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <button
                          type="button"
                          onClick={() => handleCopy(tool)}
                          aria-label={`Copy URL for ${tool.name}`}
                          className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-vertex-700 hover:bg-vertex-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#192846] transition-colors"
                        >
                          {copiedId === tool.id ? (
                            <Check className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePin(tool.id)}
                          aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                          className={`h-9 w-9 flex items-center justify-center rounded-lg transition-colors ${
                            isPinned
                              ? 'text-vertex-700 bg-vertex-100 dark:text-[#9EB8F5] dark:bg-[#192846]'
                              : 'text-slate-500 hover:text-vertex-700 hover:bg-vertex-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#192846]'
                          }`}
                        >
                          <Pin className="h-4 w-4" />
                        </button>

                        {isAdmin && !tool.isDefault && onDeleteCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustom(tool.id)}
                            aria-label={`Remove ${tool.name}`}
                            className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}

                        <motion.button
                          type="button"
                          whileTap={{scale: 0.97}}
                          onClick={() => onPreview(tool)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          <Monitor className="h-3.5 w-3.5" />
                          <span>Open Here</span>
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </LayoutGroup>
        </table>
      </div>
    </div>
  );
}
