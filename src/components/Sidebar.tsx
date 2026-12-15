import {
  ChevronDown,
  ChevronRight,
  Clock,
  LayoutGrid,
  Monitor,
  Moon,
  PanelLeftClose,
  Pin,
  Sun,
  X,
} from 'lucide-react';
import {LayoutGroup, motion} from 'motion/react';
import {useState} from 'react';
import {AgentTool, SidebarSection} from '../types/tools';
import {REORDER_SPRING} from '../utils/motion';
import {getToolIcon} from '../utils/url';

interface SidebarProps {
  tools: AgentTool[];
  pinnedCount: number;
  recentCount: number;
  activeSection: SidebarSection;
  activeToolId: string | null;
  onSelectSection: (section: SidebarSection) => void;
  onOpenTool: (tool: AgentTool) => void;
  isDark: boolean;
  onToggleTheme: (dark: boolean) => void;
  desktopHidden: boolean;
  onHideDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  tools,
  pinnedCount,
  recentCount,
  activeSection,
  activeToolId,
  onSelectSection,
  onOpenTool,
  isDark,
  onToggleTheme,
  desktopHidden,
  onHideDesktop,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [quickLaunchOpen, setQuickLaunchOpen] = useState(true);

  const navItems: {
    id: SidebarSection;
    label: string;
    count: number;
    icon: typeof LayoutGrid;
  }[] = [
    {id: 'directory', label: 'All Tools', count: tools.length, icon: LayoutGrid},
    {id: 'pinned', label: 'Pinned', count: pinnedCount, icon: Pin},
    {id: 'recent', label: 'Recent Activity', count: recentCount, icon: Clock},
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F9FBFE] dark:bg-[#0E1728] border-r border-[#DFE6F2] dark:border-[#1D2B46]">
      <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 px-5 py-3 border-b border-[#DFE6F2] dark:border-[#1D2B46]">
        <button
          type="button"
          onClick={() => {
            onSelectSection('directory');
            onCloseMobile();
          }}
          aria-label="Vertex One - Your One Stop Tool Launcher"
          className="flex items-center text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vertex-700 rounded"
        >
          <img
            src="./assets/aistudio/vertex-one-horizontal_9d9b7fae.png"
            alt="Vertex One - Your One Stop Tool Launcher"
            className="h-9 w-auto max-w-[198px] object-contain dark:brightness-0 dark:invert"
          />
        </button>
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onHideDesktop}
            aria-label="Hide sidebar"
            title="Hide sidebar"
            className="hidden lg:flex h-8 w-8 items-center justify-center -mr-1 text-slate-500 hover:text-vertex-700 hover:bg-vertex-100/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#192744] rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-vertex-700 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <nav className="px-4 py-5 space-y-1" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeToolId === null && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700 ${
                  isActive
                    ? 'bg-vertex-100 text-vertex-700 dark:bg-[#192846] dark:text-[#E2EBFC]'
                    : 'text-slate-600 hover:bg-vertex-50 hover:text-vertex-700 dark:text-slate-400 dark:hover:bg-[#142038] dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 pt-3 pb-4 border-t border-[#DFE6F2] dark:border-[#1D2B46]">
          <button
            type="button"
            onClick={() => setQuickLaunchOpen((prev) => !prev)}
            aria-expanded={quickLaunchOpen}
            className="w-full flex items-center justify-between px-3 py-1.5 mb-1 text-xs font-medium text-slate-500 hover:text-vertex-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <span>Quick Launch</span>
            {quickLaunchOpen ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            )}
          </button>

          {quickLaunchOpen && (
            <LayoutGroup id="sidebar-quick-launch">
              <div className="space-y-1">
                {tools.map((tool) => {
                  const ToolIcon = getToolIcon(tool.iconKey);
                  const isOpen = activeToolId === tool.id;
                  return (
                    <motion.div
                      key={tool.id}
                      layout="position"
                      transition={{layout: REORDER_SPRING}}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenTool(tool);
                          onCloseMobile();
                        }}
                        className={`w-full group flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700 ${
                          isOpen
                            ? 'bg-vertex-100 text-vertex-700 dark:bg-[#192846] dark:text-[#9EB8F5] font-medium'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-vertex-50 dark:hover:bg-[#142038] hover:text-vertex-700 dark:hover:text-[#B3C8F7]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <ToolIcon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isOpen
                                ? 'text-vertex-700 dark:text-[#9EB8F5]'
                                : 'text-slate-400 group-hover:text-vertex-700 dark:group-hover:text-[#B3C8F7]'
                            }`}
                          />
                          <span className="truncate">{tool.name}</span>
                        </span>
                        <Monitor className="h-3.5 w-3.5 shrink-0 opacity-45 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </LayoutGroup>
          )}
        </div>
      </div>

      <div className="shrink-0 p-4 border-t border-[#DFE6F2] dark:border-[#1D2B46]">
        <div
          className="grid grid-cols-2 gap-1 p-1 bg-[#EBF0F8] dark:bg-[#15223B] rounded-lg"
          role="group"
          aria-label="Theme appearance"
        >
          <button
            type="button"
            onClick={() => onToggleTheme(false)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700 ${
              !isDark
                ? 'bg-white text-vertex-700 shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="h-3.5 w-3.5 shrink-0" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleTheme(true)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700 ${
              isDark
                ? 'bg-[#243760] text-[#EFF4FC] shadow-xs'
                : 'text-slate-600 hover:text-vertex-700'
            }`}
          >
            <Moon className="h-3.5 w-3.5 shrink-0" />
            <span>Dark</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {!desktopHidden && (
        <aside className="hidden lg:block w-70 shrink-0 h-screen sticky top-0">
          {sidebarContent}
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1220]/55 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
