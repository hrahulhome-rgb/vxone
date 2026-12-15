import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GripVertical,
  Monitor,
  Pin,
  Trash2,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {type DragEvent, useState} from 'react';
import {AgentTool} from '../types/tools';
import {REORDER_SPRING, TACTILE_EASE} from '../utils/motion';
import {
  extractDomain,
  getNoticeIcon,
  getToolIcon,
  getToolNotice,
} from '../utils/url';

interface ToolCardProps {
  tool: AgentTool;
  positionIndex: number;
  isPinned: boolean;
  isAdmin: boolean;
  launchCount: number;
  isArranging: boolean;
  canMoveEarlier: boolean;
  canMoveLater: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
  isJustMoved: boolean;
  onTogglePin: (id: string) => void;
  onPreview: (tool: AgentTool) => void;
  onDeleteCustom?: (id: string) => void;
  onMove: (direction: 'earlier' | 'later') => void;
  onDragStart: (e: DragEvent<HTMLElement>) => void;
  onDragOver: (e: DragEvent<HTMLElement>) => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

export function ToolCard({
  tool,
  positionIndex,
  isPinned,
  isAdmin,
  launchCount,
  isArranging,
  canMoveEarlier,
  canMoveLater,
  isDragging,
  isDropTarget,
  isJustMoved,
  onTogglePin,
  onPreview,
  onDeleteCustom,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: ToolCardProps) {
  const [copied, setCopied] = useState(false);
  const Icon = getToolIcon(tool.iconKey);
  const domain = extractDomain(tool.url);
  const orderLabel = String(positionIndex + 1).padStart(2, '0');
  const notice = getToolNotice(tool);
  const NoticeIcon = notice ? getNoticeIcon(notice.tone) : null;

  const flagBgClass =
    notice?.tone === 'new'
      ? 'bg-vertex-600 dark:bg-[#3A60BA]'
      : notice?.tone === 'updated'
        ? 'bg-amber-700 dark:bg-amber-600'
        : 'bg-teal-700 dark:bg-teal-600';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tool.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      layout
      transition={{layout: REORDER_SPRING}}
      whileHover={isDragging ? undefined : {y: -2}}
      className="h-full relative min-w-0"
    >
      <AnimatePresence>
        {isJustMoved && !isDragging && (
          <motion.span
            key="landing-ring"
            aria-hidden="true"
            initial={{opacity: 0.9, scale: 0.97}}
            animate={{opacity: 0, scale: 1.025}}
            exit={{opacity: 0}}
            transition={{duration: 0.55, ease: TACTILE_EASE}}
            className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-vertex-700 dark:ring-[#7FA0E6] z-10"
          />
        )}
      </AnimatePresence>

      {notice && NoticeIcon && (
        <span
          className={`flag-pennant pointer-events-none absolute -top-2.5 right-4 z-20 inline-flex items-center gap-1 pl-2.5 pr-3.5 py-1 text-[10px] font-bold leading-none tracking-wide text-white rounded-l-[3px] shadow-xs transition-opacity ${
            isDragging ? 'opacity-45 bg-slate-500' : flagBgClass
          }`}
        >
          <NoticeIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
          <span>{notice.label}</span>
        </span>
      )}

      <article
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
        className={`group min-w-0 h-full overflow-hidden flex flex-col justify-between rounded-xl p-5 sm:p-6 transition-all duration-200 ${
          isDragging
            ? 'bg-vertex-100/75 dark:bg-[#16233F]/60 border-2 border-dashed border-vertex-500 dark:border-[#6C8EDB] scale-[0.975]'
            : isDropTarget
              ? 'bg-[#FBFDFF] dark:bg-[#111B2E] border-2 border-vertex-700 dark:border-[#6C8EDB] shadow-sm'
              : 'bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] hover:border-[#BCC8DF] dark:hover:border-[#324B7D] hover:shadow-md hover:shadow-vertex-700/[0.05]'
        }`}
      >
        <div
          className={`min-w-0 transition-opacity duration-150 ${
            isDragging ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="h-10 w-10 rounded-lg bg-vertex-100 dark:bg-[#192846] text-vertex-700 dark:text-[#A3BDF5] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                  <AnimatePresence initial={false}>
                    {isArranging && (
                      <motion.span
                        key="order-index"
                        initial={{opacity: 0, x: -4}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: -4}}
                        transition={{duration: 0.16, ease: TACTILE_EASE}}
                        className="font-mono font-semibold tabular-nums text-vertex-700 dark:text-[#9EB8F5] shrink-0"
                      >
                        {orderLabel} ·
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span className="shrink-0">{tool.category}</span>
                  <span aria-hidden="true" className="shrink-0">
                    ·
                  </span>
                  <span className="font-mono truncate min-w-0">{domain}</span>
                </div>
                <h2
                  className="mt-0.5 font-display text-base sm:text-lg font-semibold text-[#172033] dark:text-[#EFF4FC] leading-snug break-words"
                  title={tool.name}
                >
                  {tool.name}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <span
                title="Drag card to reorder"
                aria-hidden="true"
                className="h-8 w-7 flex items-center justify-center rounded-md text-slate-400 dark:text-slate-500 hover:text-vertex-700 dark:hover:text-[#9EB8F5] hover:bg-vertex-100 dark:hover:bg-[#192846] cursor-grab active:cursor-grabbing transition-all duration-150 group-hover:scale-105"
              >
                <GripVertical className="h-4 w-4" />
              </span>

              <button
                type="button"
                onClick={handleCopy}
                title="Copy tool URL"
                aria-label={`Copy URL for ${tool.name}`}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-vertex-700 hover:bg-vertex-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#192846] transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onTogglePin(tool.id)}
                title={isPinned ? 'Unpin tool' : 'Pin tool'}
                aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                aria-pressed={isPinned}
                className={`h-8 w-8 flex items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700 ${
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
                  title="Remove custom link"
                  aria-label={`Remove ${tool.name}`}
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <p className="mt-3.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {tool.description}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <span className="font-mono truncate min-w-0 flex-1" title={tool.url}>
              {tool.url}
            </span>
            <span className="tabular-nums shrink-0 whitespace-nowrap">
              {launchCount === 0
                ? 'Not opened yet'
                : `${launchCount} ${launchCount === 1 ? 'open' : 'opens'}`}
            </span>
          </div>
        </div>

        <div
          className={`mt-5 pt-4 border-t border-[#EDF2F9] dark:border-[#1A263E] flex items-center gap-2 transition-opacity duration-150 ${
            isDragging ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <AnimatePresence initial={false}>
            {isArranging && (
              <motion.div
                key="arrange-arrows"
                initial={{opacity: 0, scale: 0.85, x: -6}}
                animate={{opacity: 1, scale: 1, x: 0}}
                exit={{opacity: 0, scale: 0.85, x: -6}}
                transition={{duration: 0.18, ease: TACTILE_EASE}}
                className="flex items-center gap-1 shrink-0"
              >
                <motion.button
                  type="button"
                  disabled={!canMoveEarlier}
                  whileTap={canMoveEarlier ? {scale: 0.9} : undefined}
                  onClick={() => onMove('earlier')}
                  aria-label={`Move ${tool.name} earlier`}
                  title="Move earlier"
                  className="h-10 w-9 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] text-vertex-700 dark:text-slate-200 hover:bg-vertex-100 dark:hover:bg-[#192846] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  disabled={!canMoveLater}
                  whileTap={canMoveLater ? {scale: 0.9} : undefined}
                  onClick={() => onMove('later')}
                  aria-label={`Move ${tool.name} later`}
                  title="Move later"
                  className="h-10 w-9 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] text-vertex-700 dark:text-slate-200 hover:bg-vertex-100 dark:hover:bg-[#192846] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{scale: 0.98}}
            onClick={() => onPreview(tool)}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vertex-700"
          >
            <Monitor className="h-4 w-4 shrink-0" />
            <span>Open Here</span>
          </motion.button>
        </div>
      </article>
    </motion.div>
  );
}
