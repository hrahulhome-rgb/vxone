import {
  ArrowLeft,
  Menu,
  PanelLeftOpen,
  RotateCw,
} from 'lucide-react';
import {useState} from 'react';
import {AgentTool} from '../types/tools';

interface EmbeddedWorkspaceProps {
  visible: boolean;
  activeTool: AgentTool;
  allTools: AgentTool[];
  openedToolIds: string[];
  frameKeys: Record<string, number>;
  sidebarHidden: boolean;
  onShowSidebar: () => void;
  onOpenMobileMenu: () => void;
  onSwitchTool: (tool: AgentTool) => void;
  onReloadTool: (toolId: string) => void;
  onClose: () => void;
}

export function EmbeddedWorkspace({
  visible,
  activeTool,
  allTools,
  openedToolIds,
  frameKeys,
  sidebarHidden,
  onShowSidebar,
  onOpenMobileMenu,
  onSwitchTool,
  onReloadTool,
  onClose,
}: EmbeddedWorkspaceProps) {
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const openedTools = allTools.filter((t) => openedToolIds.includes(t.id));
  const isActiveLoading = Boolean(loadingMap[activeTool.id]);

  const handleSelectTool = (nextTool: AgentTool) => {
    if (!openedToolIds.includes(nextTool.id)) {
      setLoadingMap((prev) => ({...prev, [nextTool.id]: true}));
    }
    onSwitchTool(nextTool);
  };

  const handleReloadActive = () => {
    setLoadingMap((prev) => ({...prev, [activeTool.id]: true}));
    onReloadTool(activeTool.id);
  };

  return (
    <div
      className={
        visible
          ? 'flex-1 flex flex-col w-full h-screen min-h-0 bg-[#FBFDFF] dark:bg-[#0E1728] overflow-hidden'
          : 'hidden'
      }
    >
      <header className="shrink-0 h-12 flex items-center justify-between gap-2.5 px-3 border-b border-[#DFE6F2] dark:border-[#1D2B46] bg-[#F9FBFE] dark:bg-[#0E1728]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden h-8 w-8 flex items-center justify-center text-slate-600 hover:text-vertex-700 dark:text-slate-300 dark:hover:text-slate-100 rounded-lg transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <Menu className="h-4 w-4" />
          </button>

          {sidebarHidden && (
            <button
              type="button"
              onClick={onShowSidebar}
              aria-label="Show sidebar"
              title="Show sidebar"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-vertex-700 dark:text-slate-200 bg-vertex-100 hover:bg-vertex-200/70 dark:bg-[#17243F] dark:hover:bg-[#1F3154] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
            >
              <PanelLeftOpen className="h-3.5 w-3.5 shrink-0" />
              <span>Sidebar</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-vertex-700 dark:text-slate-200 bg-[#FBFDFF] dark:bg-[#15223B] border border-[#D8E1EF] dark:border-[#243658] hover:bg-vertex-100 dark:hover:bg-[#1D2E4E] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Hub</span>
          </button>

          <nav
            aria-label="Open tools switcher"
            className="flex-1 min-w-0 flex items-center gap-1 p-1 bg-[#EBF0F8] dark:bg-[#15223B] rounded-lg overflow-x-auto"
          >
            {allTools.map((item) => {
              const active = item.id === activeTool.id;
              const hasSession = openedToolIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700 ${
                    active
                      ? 'bg-[#23376B] text-white dark:bg-[#324E96] dark:text-white shadow-xs'
                      : hasSession
                        ? 'text-vertex-700 dark:text-[#9EB8F5] hover:bg-white/70 dark:hover:bg-[#1D2E4E]'
                        : 'text-slate-600 dark:text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isActiveLoading && (
            <span className="hidden xl:inline-block font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Loading...
            </span>
          )}

          <button
            type="button"
            onClick={handleReloadActive}
            aria-label="Reload active tool"
            title="Reload current tool"
            className="h-8 w-8 flex items-center justify-center rounded-lg text-vertex-700 dark:text-slate-300 bg-[#FBFDFF] dark:bg-[#15223B] border border-[#D8E1EF] dark:border-[#243658] hover:bg-vertex-100 dark:hover:bg-[#1D2E4E] transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="relative flex-1 w-full min-h-0 bg-white dark:bg-[#0B1220]">
        {openedTools.map((openedTool) => {
          const isCurrent = openedTool.id === activeTool.id;
          const reloadCount = frameKeys[openedTool.id] || 0;
          return (
            <iframe
              key={`${openedTool.id}-${reloadCount}`}
              src={openedTool.url}
              title={openedTool.name}
              onLoad={() =>
                setLoadingMap((prev) => ({...prev, [openedTool.id]: false}))
              }
              allow="clipboard-read; clipboard-write; fullscreen"
              className={isCurrent ? 'w-full h-full border-0 block' : 'hidden'}
              referrerPolicy="no-referrer"
            />
          );
        })}
      </div>
    </div>
  );
}
