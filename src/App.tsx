import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Monitor,
  PanelLeftOpen,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Table2,
  X,
} from 'lucide-react';
import {AnimatePresence, LayoutGroup, MotionConfig, motion} from 'motion/react';
import {type DragEvent, useEffect, useMemo, useRef, useState} from 'react';
import {AddToolModal, NewToolPayload} from './components/AddToolModal';
import {AdminLoginModal} from './components/AdminLoginModal';
import {EmbeddedWorkspace} from './components/EmbeddedWorkspace';
import {RecentActivityList} from './components/RecentActivityList';
import {Sidebar} from './components/Sidebar';
import {ToolCard} from './components/ToolCard';
import {ToolTable} from './components/ToolTable';
import {DEFAULT_AGENT_TOOLS} from './data/defaultTools';
import {
  AgentTool,
  LaunchRecord,
  SidebarSection,
  ToolCategory,
  ViewLayout,
} from './types/tools';
import {REORDER_SPRING, TACTILE_EASE} from './utils/motion';
import {getNoticeIcon, getToolIcon, getToolNotice} from './utils/url';

const STORAGE_KEYS = {
  PINNED_IDS: 'vertex_agent_hub_pinned_ids_v1',
  HISTORY: 'vertex_agent_hub_history_v1',
  THEME: 'vertex_agent_hub_theme_v1',
  LAYOUT: 'vertex_agent_hub_layout_v1',
  SIDEBAR_HIDDEN: 'vertex_agent_hub_sidebar_hidden_v1',
  TOOL_ORDER: 'vertex_agent_hub_tool_order_v1',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (parsed === null || parsed === undefined) return fallback;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [customTools, setCustomTools] = useState<AgentTool[]>([]);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.PINNED_IDS, [
      'kpi-audit-form',
      'login-exception-tracker',
      'vertex-outlier-finder',
      'canned-responses',
      'cd-issues-handbook',
      'rebuttal-sheet',
      'roster-attendance-desk',
    ])
  );
  const [history, setHistory] = useState<LaunchRecord[]>(() =>
    readJsonStorage<LaunchRecord[]>(STORAGE_KEYS.HISTORY, [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = readJsonStorage<string | null>(STORAGE_KEYS.THEME, null);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return false;
  });
  const [layout, setLayout] = useState<ViewLayout>(() =>
    readJsonStorage<ViewLayout>(STORAGE_KEYS.LAYOUT, 'cards')
  );

  const [activeSection, setActiveSection] = useState<SidebarSection>('directory');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ToolCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [openedToolIds, setOpenedToolIds] = useState<string[]>([]);
  const [activeEmbeddedId, setActiveEmbeddedId] = useState<string | null>(null);
  const [isEmbeddedVisible, setIsEmbeddedVisible] = useState(false);
  const [frameKeys, setFrameKeys] = useState<Record<string, number>>({});

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>(
    'rahul.hajong@vertexgroupofcompanies.com'
  );
  const [needsAdminSetup, setNeedsAdminSetup] = useState<boolean>(false);
  const [backendAvailable, setBackendAvailable] = useState<boolean>(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.SIDEBAR_HIDDEN, false)
  );
  const [toolOrder, setToolOrder] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.TOOL_ORDER, [])
  );
  const [isArranging, setIsArranging] = useState(false);
  const [draggedToolId, setDraggedToolId] = useState<string | null>(null);
  const [dragOverToolId, setDragOverToolId] = useState<string | null>(null);
  const [justMovedId, setJustMovedId] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastSwapRef = useRef<{targetId: string; at: number}>({targetId: '', at: 0});
  const justMovedTimerRef = useRef<number | null>(null);

  const allTools = useMemo(
    () => [...DEFAULT_AGENT_TOOLS, ...customTools],
    [customTools]
  );

  const orderedTools = useMemo(() => {
    if (toolOrder.length === 0) return allTools;
    const orderMap = new Map<string, number>();
    toolOrder.forEach((id, idx) => orderMap.set(id, idx));
    return [...allTools].sort((a, b) => {
      const idxA = orderMap.has(a.id) ? orderMap.get(a.id)! : Number.MAX_SAFE_INTEGER;
      const idxB = orderMap.has(b.id) ? orderMap.get(b.id)! : Number.MAX_SAFE_INTEGER;
      return idxA - idxB;
    });
  }, [allTools, toolOrder]);

  const activeEmbeddedTool = useMemo(
    () => orderedTools.find((t) => t.id === activeEmbeddedId) ?? null,
    [orderedTools, activeEmbeddedId]
  );

  const isAdmin = Boolean(adminToken);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapFromServer() {
      try {
        const [authRes, toolsRes] = await Promise.all([
          fetch('/api/auth/status'),
          fetch('/api/tools'),
        ]);
        if (!cancelled) {
          const authIsJson =
            authRes.ok &&
            (authRes.headers.get('content-type') || '').includes('application/json');
          if (authIsJson) {
            setBackendAvailable(true);
            const authData = (await authRes.json()) as {
              needsSetup?: boolean;
              adminEmail?: string;
            };
            if (typeof authData.needsSetup === 'boolean') {
              setNeedsAdminSetup(authData.needsSetup);
            }
            if (authData.adminEmail) {
              setAdminEmail(authData.adminEmail);
            }
          } else {
            setBackendAvailable(false);
          }
        }
        if (
          !cancelled &&
          toolsRes.ok &&
          (toolsRes.headers.get('content-type') || '').includes('application/json')
        ) {
          const toolsData = (await toolsRes.json()) as {tools?: AgentTool[]};
          if (Array.isArray(toolsData.tools)) {
            setCustomTools(toolsData.tools);
          }
        }
      } catch {
        if (!cancelled) {
          setBackendAvailable(false);
        }
      }
    }
    bootstrapFromServer();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(isDark ? 'dark' : 'light'));
    } catch {
      // Ignore storage quota issues
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PINNED_IDS, JSON.stringify(pinnedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [pinnedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LAYOUT, JSON.stringify(layout));
    } catch {
      // Ignore storage quota issues
    }
  }, [layout]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_HIDDEN, JSON.stringify(sidebarHidden));
    } catch {
      // Ignore storage quota issues
    }
  }, [sidebarHidden]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TOOL_ORDER, JSON.stringify(toolOrder));
    } catch {
      // Ignore storage quota issues
    }
  }, [toolOrder]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (
        event.key === '/' &&
        !isTyping &&
        !isAddModalOpen &&
        !isLoginModalOpen &&
        !isEmbeddedVisible
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'Escape') {
        if (isLoginModalOpen) {
          setIsLoginModalOpen(false);
        } else if (isAddModalOpen) {
          setIsAddModalOpen(false);
        } else if (isEmbeddedVisible) {
          setIsEmbeddedVisible(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAddModalOpen, isLoginModalOpen, isEmbeddedVisible]);

  const recordLaunch = (tool: AgentTool, mode: 'new-tab' | 'embedded') => {
    const nextRecord: LaunchRecord = {
      id: `${tool.id}-${Date.now()}`,
      toolId: tool.id,
      toolName: tool.name,
      url: tool.url,
      mode,
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => [nextRecord, ...prev].slice(0, 50));
  };

  const handleOpenEmbedded = (tool: AgentTool) => {
    recordLaunch(tool, 'embedded');
    setOpenedToolIds((prev) => (prev.includes(tool.id) ? prev : [...prev, tool.id]));
    setActiveEmbeddedId(tool.id);
    setIsEmbeddedVisible(true);
  };

  const handleReloadEmbeddedTool = (toolId: string) => {
    setFrameKeys((prev) => ({
      ...prev,
      [toolId]: (prev[toolId] || 0) + 1,
    }));
  };

  const handleOpenRecentRecord = (record: LaunchRecord) => {
    const matched = allTools.find((t) => t.id === record.toolId);
    if (matched) {
      handleOpenEmbedded(matched);
    }
  };

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const triggerJustMoved = (toolId: string) => {
    if (justMovedTimerRef.current !== null) {
      window.clearTimeout(justMovedTimerRef.current);
    }
    setJustMovedId(toolId);
    justMovedTimerRef.current = window.setTimeout(() => {
      setJustMovedId(null);
      justMovedTimerRef.current = null;
    }, 620);
  };

  useEffect(() => {
    return () => {
      if (justMovedTimerRef.current !== null) {
        window.clearTimeout(justMovedTimerRef.current);
      }
    };
  }, []);

  const handleReorderTools = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const currentIds = orderedTools.map((t) => t.id);
    const fromIndex = currentIds.indexOf(sourceId);
    const toIndex = currentIds.indexOf(targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const next = [...currentIds];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setToolOrder(next);
  };

  const handleMoveTool = (toolId: string, direction: 'earlier' | 'later') => {
    const currentIds = orderedTools.map((t) => t.id);
    const index = currentIds.indexOf(toolId);
    if (index === -1) return;
    const targetIndex = direction === 'earlier' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentIds.length) return;
    const next = [...currentIds];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setToolOrder(next);
    triggerJustMoved(toolId);
  };

  const handleDragStartTool = (e: DragEvent<HTMLElement>, toolId: string) => {
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', toolId);
    } catch {
      // Ignore restricted dataTransfer environments
    }
    lastSwapRef.current = {targetId: '', at: 0};
    window.requestAnimationFrame(() => {
      setDraggedToolId(toolId);
    });
  };

  const handleDragOverTool = (e: DragEvent, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverToolId !== targetId) {
      setDragOverToolId(targetId);
    }
    if (draggedToolId && draggedToolId !== targetId) {
      const now = Date.now();
      if (now - lastSwapRef.current.at > 200) {
        lastSwapRef.current = {targetId, at: now};
        handleReorderTools(draggedToolId, targetId);
      }
    }
  };

  const handleDropTool = (targetId: string) => {
    const movedId = draggedToolId;
    if (movedId && movedId !== targetId) {
      handleReorderTools(movedId, targetId);
    }
    if (movedId) {
      triggerJustMoved(movedId);
    }
    setDraggedToolId(null);
    setDragOverToolId(null);
  };

  const handleDragEndTool = () => {
    if (draggedToolId) {
      triggerJustMoved(draggedToolId);
    }
    setDraggedToolId(null);
    setDragOverToolId(null);
  };

  const handleAddCustomTool = async (payload: NewToolPayload) => {
    if (!adminToken) {
      setIsLoginModalOpen(true);
      throw new Error('Admin sign-in is required.');
    }

    const response = await fetch('/api/tools', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {tool?: AgentTool; error?: string};
    if (response.status === 401) {
      setAdminToken(null);
      setIsAddModalOpen(false);
      setIsLoginModalOpen(true);
      throw new Error('Admin session expired. Please sign in again.');
    }
    if (!response.ok || !data.tool) {
      throw new Error(data.error || 'Failed to save link.');
    }

    const savedTool = data.tool;
    setCustomTools((prev) => [...prev, savedTool]);
    setPinnedIds((prev) => [...prev, savedTool.id]);
    setActiveSection('directory');
    setCategoryFilter('All');
  };

  const handleDeleteCustomTool = async (id: string) => {
    if (!adminToken) {
      setIsLoginModalOpen(true);
      return;
    }

    try {
      const response = await fetch(`/api/tools/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (response.status === 401) {
        setAdminToken(null);
        setIsLoginModalOpen(true);
        return;
      }
      if (!response.ok) return;

      setCustomTools((prev) => prev.filter((item) => item.id !== id));
      setPinnedIds((prev) => prev.filter((item) => item !== id));
      setOpenedToolIds((prev) => prev.filter((item) => item !== id));
      if (activeEmbeddedId === id) {
        setIsEmbeddedVisible(false);
        setActiveEmbeddedId(null);
      }
    } catch {
      // Ignore network errors
    }
  };

  const launchCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of history) {
      counts[item.toolId] = (counts[item.toolId] || 0) + 1;
    }
    return counts;
  }, [history]);

  const availableCategories = useMemo(() => {
    const base: ('All' | ToolCategory)[] = ['All', 'Audit & QA', 'Operations', 'Analytics', 'Support'];
    if (customTools.some((t) => t.category === 'Custom')) {
      base.push('Custom');
    }
    return base;
  }, [customTools]);

  const visibleTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orderedTools.filter((tool) => {
      if (activeSection === 'pinned' && !pinnedIds.includes(tool.id)) {
        return false;
      }
      if (categoryFilter !== 'All' && tool.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const haystack = `${tool.name} ${tool.category} ${tool.description} ${tool.url}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [orderedTools, activeSection, pinnedIds, categoryFilter, searchQuery]);

  const breadcrumbLabel =
    isEmbeddedVisible && activeEmbeddedTool
      ? activeEmbeddedTool.name
      : activeSection === 'directory'
        ? 'Tool Directory'
        : activeSection === 'pinned'
          ? 'Pinned Links'
          : 'Recent Activity';

  return (
    <MotionConfig reducedMotion="user">
    <div id="top" className="min-h-screen flex bg-[#F3F6FA] text-[#172033] dark:bg-[#0B1220] dark:text-[#E6ECF7]">
      <Sidebar
        tools={orderedTools}
        pinnedCount={pinnedIds.filter((id) => orderedTools.some((t) => t.id === id)).length}
        recentCount={history.length}
        activeSection={activeSection}
        activeToolId={isEmbeddedVisible ? activeEmbeddedId : null}
        onSelectSection={(section) => {
          setActiveSection(section);
          setIsEmbeddedVisible(false);
        }}
        onOpenTool={handleOpenEmbedded}
        isDark={isDark}
        onToggleTheme={setIsDark}
        desktopHidden={sidebarHidden}
        onHideDesktop={() => setSidebarHidden(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {!isEmbeddedVisible && (
          <header className="sticky top-0 z-30 h-16 bg-[#F9FBFE]/95 dark:bg-[#0E1728]/95 backdrop-blur-sm border-b border-[#DFE6F2] dark:border-[#1D2B46] px-4 sm:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-vertex-700 dark:text-slate-300 dark:hover:text-slate-100 rounded-lg focus-visible:outline-2 focus-visible:outline-vertex-700"
              >
                <Menu className="h-5 w-5" />
              </button>

              {sidebarHidden && (
                <button
                  type="button"
                  onClick={() => setSidebarHidden(false)}
                  aria-label="Show sidebar"
                  title="Show sidebar"
                  className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-vertex-700 dark:text-slate-200 bg-vertex-100 hover:bg-vertex-200/70 dark:bg-[#17243F] dark:hover:bg-[#1F3154] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
                >
                  <PanelLeftOpen className="h-4 w-4 shrink-0" />
                  <span>Sidebar</span>
                </button>
              )}

              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
                <img
                  src="./assets/aistudio/vertex-one-horizontal_9d9b7fae.png"
                  alt="Vertex One - Your One Stop Tool Launcher"
                  className={`${
                    sidebarHidden ? 'block' : 'lg:hidden'
                  } h-7 w-auto object-contain shrink-0 dark:brightness-0 dark:invert`}
                />
                {!sidebarHidden && (
                  <span className="hidden lg:inline text-slate-500 dark:text-slate-400 truncate">
                    Vertex One - Your One Stop Tool Launcher
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="font-medium text-[#172033] dark:text-[#EFF4FC] whitespace-nowrap shrink-0">
                  {breadcrumbLabel}
                </span>
              </nav>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {isAdmin ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vertex-700"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>Add Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminToken(null)}
                    title={`Signed in as ${adminEmail}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-vertex-700 dark:text-slate-200 bg-vertex-100 hover:bg-vertex-200/70 dark:bg-[#17243F] dark:hover:bg-[#1F3154] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-vertex-700 dark:text-slate-200 bg-vertex-100 hover:bg-vertex-200/70 dark:bg-[#17243F] dark:hover:bg-[#1F3154] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin Login</span>
                </button>
              )}
            </div>
          </header>
        )}

        <main
          className={
            isEmbeddedVisible
              ? 'flex-1 w-full min-w-0 flex flex-col'
              : 'flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8'
          }
        >
          {activeEmbeddedTool && openedToolIds.length > 0 && (
            <EmbeddedWorkspace
              visible={isEmbeddedVisible}
              activeTool={activeEmbeddedTool}
              allTools={orderedTools}
              openedToolIds={openedToolIds}
              frameKeys={frameKeys}
              sidebarHidden={sidebarHidden}
              onShowSidebar={() => setSidebarHidden(false)}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
              onSwitchTool={handleOpenEmbedded}
              onReloadTool={handleReloadEmbeddedTool}
              onClose={() => setIsEmbeddedVisible(false)}
            />
          )}

          {!isEmbeddedVisible && (
            <div className="space-y-8">
              <section className="relative overflow-hidden bg-gradient-to-br from-[#FBFDFF] via-[#F7F9FD] to-[#EBF0F8] dark:from-[#121D34] dark:via-[#10192D] dark:to-[#0C1425] border border-[#DCE4F1] dark:border-[#1E2E4D] rounded-xl p-6 sm:p-8">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 140"
                  className="pointer-events-none hidden md:block absolute -top-4 right-4 h-36 w-56 text-vertex-700 dark:text-[#7FA0E6] opacity-[0.055] dark:opacity-[0.08]"
                  fill="currentColor"
                >
                  <polygon points="10,78 46,72 72,114 54,132" />
                  <polygon points="48,94 84,84 110,122 86,134" />
                  <polygon points="88,76 130,66 150,94 114,106" />
                  <polygon points="122,52 166,42 184,66 146,78" />
                  <polygon points="154,30 198,20 212,38 176,48" />
                  <polygon points="184,12 216,4 220,16 198,24" />
                </svg>

                <div className="relative max-w-3xl">
                  <h1 className="sr-only">Vertex One - Your One Stop Tool Launcher</h1>
                  <img
                    src="./assets/aistudio/vertex-one-horizontal_9d9b7fae.png"
                    alt="Vertex One - Your One Stop Tool Launcher"
                    className="h-11 sm:h-14 w-auto max-w-full object-contain dark:brightness-0 dark:invert"
                  />
                  <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    Access every operational portal directly within this workspace. Drag or arrange launchers in the order that fits your workflow—your layout is saved locally to your browser only.
                  </p>
                </div>

                <div className="relative mt-6 pt-6 border-t border-[#DCE4F1]/80 dark:border-[#1E2E4D]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Direct Launch Buttons
                    </p>
                    <div className="flex items-center gap-2">
                      <AnimatePresence initial={false}>
                        {toolOrder.length > 0 && (
                          <motion.button
                            key="reset-order-btn"
                            type="button"
                            initial={{opacity: 0, scale: 0.9}}
                            animate={{opacity: 1, scale: 1}}
                            exit={{opacity: 0, scale: 0.9}}
                            transition={{duration: 0.16, ease: TACTILE_EASE}}
                            whileTap={{scale: 0.95}}
                            onClick={() => setToolOrder([])}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#192846] rounded-md transition-colors whitespace-nowrap shrink-0"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reset Order</span>
                          </motion.button>
                        )}
                      </AnimatePresence>
                      <motion.button
                        type="button"
                        whileTap={{scale: 0.96}}
                        onClick={() => setIsArranging((prev) => !prev)}
                        aria-pressed={isArranging}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          isArranging
                            ? 'bg-vertex-700 text-white dark:bg-[#324E96]'
                            : 'text-vertex-700 dark:text-slate-300 bg-vertex-100/90 hover:bg-vertex-200/70 dark:bg-[#17243F] dark:hover:bg-[#1F3154]'
                        }`}
                      >
                        <motion.span
                          animate={{rotate: isArranging ? 180 : 0}}
                          transition={{duration: 0.25, ease: TACTILE_EASE}}
                          className="inline-flex"
                        >
                          <ArrowUpDown className="h-3 w-3" />
                        </motion.span>
                        <span>{isArranging ? 'Done Arranging' : 'Arrange Order'}</span>
                      </motion.button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isArranging && (
                      <motion.div
                        key="arrange-guidance"
                        initial={{opacity: 0, y: -6}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -6}}
                        transition={{duration: 0.2, ease: TACTILE_EASE}}
                        className="mb-3.5 px-3.5 py-2 rounded-lg bg-vertex-100/80 dark:bg-[#17243F]/80 text-xs text-vertex-800 dark:text-[#C4D6FA] flex items-center gap-2"
                      >
                        <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-75" />
                        <span>
                          Drag any launcher across the grid or use the arrows to arrange tools for your browser.
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <LayoutGroup id="direct-launch-grid">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-3 gap-y-4 pt-1">
                      {orderedTools.map((tool, index) => {
                        const Icon = getToolIcon(tool.iconKey);
                        const isDragging = draggedToolId === tool.id;
                        const isDropTarget =
                          dragOverToolId === tool.id && draggedToolId !== tool.id;
                        const isJustMoved = justMovedId === tool.id;
                        const orderLabel = String(index + 1).padStart(2, '0');
                        const notice = getToolNotice(tool);
                        const NoticeIcon = notice ? getNoticeIcon(notice.tone) : null;
                        const flagBgClass =
                          notice?.tone === 'new'
                            ? 'bg-vertex-600 dark:bg-[#3A60BA]'
                            : notice?.tone === 'updated'
                              ? 'bg-amber-700 dark:bg-amber-600'
                              : 'bg-teal-700 dark:bg-teal-600';
                        return (
                          <motion.div
                            key={tool.id}
                            layout
                            transition={{layout: REORDER_SPRING}}
                            className="relative min-w-0"
                          >
                            <AnimatePresence>
                              {isJustMoved && !isDragging && (
                                <motion.span
                                  key="btn-landing-ring"
                                  aria-hidden="true"
                                  initial={{opacity: 0.9, scale: 0.97}}
                                  animate={{opacity: 0, scale: 1.03}}
                                  exit={{opacity: 0}}
                                  transition={{duration: 0.55, ease: TACTILE_EASE}}
                                  className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-vertex-700 dark:ring-[#7FA0E6] z-10"
                                />
                              )}
                            </AnimatePresence>

                            <div
                              draggable
                              onDragStart={(e) => handleDragStartTool(e, tool.id)}
                              onDragOver={(e) => handleDragOverTool(e, tool.id)}
                              onDrop={() => handleDropTool(tool.id)}
                              onDragEnd={handleDragEndTool}
                              className={`min-w-0 flex items-center gap-1.5 rounded-lg transition-transform duration-150 ${
                                isDragging ? 'scale-[0.97]' : ''
                              } ${
                                isDropTarget && !isDragging
                                  ? 'ring-2 ring-vertex-600/70 ring-offset-1 dark:ring-offset-[#10192D]'
                                  : ''
                              }`}
                            >
                              <AnimatePresence initial={false}>
                                {isArranging && (
                                  <motion.button
                                    key="move-earlier"
                                    type="button"
                                    initial={{opacity: 0, scale: 0.8}}
                                    animate={{opacity: 1, scale: 1}}
                                    exit={{opacity: 0, scale: 0.8}}
                                    transition={{duration: 0.16, ease: TACTILE_EASE}}
                                    whileTap={index > 0 ? {scale: 0.9} : undefined}
                                    disabled={index === 0}
                                    onClick={() => handleMoveTool(tool.id, 'earlier')}
                                    aria-label={`Move ${tool.name} earlier`}
                                    className="h-10 w-8 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] bg-[#FBFDFF] dark:bg-[#15223B] text-vertex-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#1D2E4E] disabled:opacity-35 disabled:pointer-events-none shrink-0 transition-colors"
                                  >
                                    <ChevronLeft className="h-4 w-4" />
                                  </motion.button>
                                )}
                              </AnimatePresence>

                              <motion.button
                                type="button"
                                whileHover={isDragging ? undefined : {y: -2}}
                                whileTap={isDragging ? undefined : {scale: 0.985}}
                                transition={{duration: 0.16, ease: TACTILE_EASE}}
                                onClick={() => handleOpenEmbedded(tool)}
                                className={`group relative min-w-0 flex-1 inline-flex items-center justify-between gap-2.5 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vertex-700 ${
                                  isDragging
                                    ? 'border-2 border-dashed border-vertex-500 dark:border-[#6C8EDB] bg-vertex-100/80 dark:bg-[#16233F]/60 text-vertex-700 dark:text-[#9EB8F5]'
                                    : 'text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:shadow-sm'
                                }`}
                              >
                                {notice && NoticeIcon && (
                                  <span
                                    className={`flag-pennant pointer-events-none absolute -top-2 right-2.5 inline-flex items-center gap-1 pl-2 pr-3 py-[3px] text-[10px] font-bold leading-none tracking-wide text-white rounded-l-[3px] shadow-xs transition-opacity ${
                                      isDragging ? 'opacity-45 bg-slate-500' : flagBgClass
                                    }`}
                                  >
                                    <NoticeIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                    <span>{notice.label}</span>
                                  </span>
                                )}

                                <span className="flex items-center gap-2 min-w-0">
                                  <GripVertical
                                    className={`h-3.5 w-3.5 shrink-0 cursor-grab active:cursor-grabbing transition-transform duration-150 group-hover:scale-110 ${
                                      isDragging ? 'opacity-80' : 'opacity-60 group-hover:opacity-100'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  {isArranging && (
                                    <span
                                      className={`font-mono text-xs tabular-nums shrink-0 ${
                                        isDragging
                                          ? 'text-vertex-700 dark:text-[#9EB8F5]'
                                          : 'text-vertex-200'
                                      }`}
                                    >
                                      {orderLabel}
                                    </span>
                                  )}
                                  <Icon className="h-4 w-4 shrink-0" />
                                  <span className="truncate">{tool.name}</span>
                                </span>
                                <Monitor className="h-3.5 w-3.5 shrink-0 opacity-85" />
                              </motion.button>

                              <AnimatePresence initial={false}>
                                {isArranging && (
                                  <motion.button
                                    key="move-later"
                                    type="button"
                                    initial={{opacity: 0, scale: 0.8}}
                                    animate={{opacity: 1, scale: 1}}
                                    exit={{opacity: 0, scale: 0.8}}
                                    transition={{duration: 0.16, ease: TACTILE_EASE}}
                                    whileTap={
                                      index < orderedTools.length - 1 ? {scale: 0.9} : undefined
                                    }
                                    disabled={index === orderedTools.length - 1}
                                    onClick={() => handleMoveTool(tool.id, 'later')}
                                    aria-label={`Move ${tool.name} later`}
                                    className="h-10 w-8 flex items-center justify-center rounded-lg border border-[#D8E1EF] dark:border-[#243658] bg-[#FBFDFF] dark:bg-[#15223B] text-vertex-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#1D2E4E] disabled:opacity-35 disabled:pointer-events-none shrink-0 transition-colors"
                                  >
                                    <ChevronRight className="h-4 w-4" />
                                  </motion.button>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                </div>
              </section>

              {activeSection === 'recent' ? (
                <RecentActivityList
                  records={history}
                  onClearHistory={() => setHistory([])}
                  onBrowseTools={() => setActiveSection('directory')}
                  onOpenRecord={handleOpenRecentRecord}
                />
              ) : (
                <section aria-label="Available agent links" className="space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E7EDF6] dark:bg-[#111B2E] border border-[#DCE4F1] dark:border-[#1D2B46] rounded-lg w-fit">
                      {availableCategories.map((cat) => {
                        const active = categoryFilter === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-vertex-700 ${
                              active
                                ? 'bg-[#FBFDFF] dark:bg-[#1E2E4E] text-vertex-700 dark:text-[#EFF4FC] shadow-xs'
                                : 'text-slate-600 dark:text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="relative flex-1 sm:w-64">
                        <Search
                          className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Filter tools (press /)"
                          aria-label="Filter available tools"
                          className="w-full pl-9 pr-8 py-2 text-sm bg-[#FBFDFF] dark:bg-[#111B2E] text-[#172033] dark:text-[#EFF4FC] border border-[#DCE4F1] dark:border-[#1D2B46] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear filter"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1 p-1 bg-[#E7EDF6] dark:bg-[#111B2E] border border-[#DCE4F1] dark:border-[#1D2B46] rounded-lg shrink-0"
                        role="group"
                        aria-label="Layout view"
                      >
                        <button
                          type="button"
                          onClick={() => setLayout('cards')}
                          aria-label="Card grid view"
                          aria-pressed={layout === 'cards'}
                          className={`p-1.5 rounded-md transition-colors ${
                            layout === 'cards'
                              ? 'bg-[#FBFDFF] dark:bg-[#1E2E4E] text-vertex-700 dark:text-[#EFF4FC] shadow-xs'
                              : 'text-slate-500 dark:text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setLayout('table')}
                          aria-label="Table list view"
                          aria-pressed={layout === 'table'}
                          className={`p-1.5 rounded-md transition-colors ${
                            layout === 'table'
                              ? 'bg-[#FBFDFF] dark:bg-[#1E2E4E] text-vertex-700 dark:text-[#EFF4FC] shadow-xs'
                              : 'text-slate-500 dark:text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Table2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {visibleTools.length === 0 ? (
                    <div className="bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl p-10 text-center">
                      <div className="mx-auto h-11 w-11 rounded-lg bg-vertex-100 dark:bg-[#192846] text-vertex-700 dark:text-[#9EB8F5] flex items-center justify-center mb-4">
                        {activeSection === 'pinned' ? (
                          <Pin className="h-5 w-5" />
                        ) : (
                          <Search className="h-5 w-5" />
                        )}
                      </div>
                      <h2 className="font-display text-base font-semibold text-[#172033] dark:text-[#EFF4FC]">
                        {activeSection === 'pinned' && !searchQuery && categoryFilter === 'All'
                          ? 'No pinned tools yet'
                          : 'No matching tools found'}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                        {activeSection === 'pinned' && !searchQuery && categoryFilter === 'All'
                          ? 'Pin any frequently used link from the tool directory to keep it in your pinned list.'
                          : 'Adjust your search query or category filter to view available agent links.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setCategoryFilter('All');
                          setActiveSection('directory');
                        }}
                        className="mt-5 px-4 py-2 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Show All Tools
                      </button>
                    </div>
                  ) : layout === 'cards' ? (
                    <LayoutGroup id="tool-card-grid">
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                        {visibleTools.map((tool, index) => (
                          <ToolCard
                            key={tool.id}
                            tool={tool}
                            positionIndex={index}
                            isPinned={pinnedIds.includes(tool.id)}
                            isAdmin={isAdmin}
                            launchCount={launchCounts[tool.id] || 0}
                            isArranging={isArranging}
                            canMoveEarlier={index > 0}
                            canMoveLater={index < visibleTools.length - 1}
                            isDragging={draggedToolId === tool.id}
                            isDropTarget={
                              dragOverToolId === tool.id && draggedToolId !== tool.id
                            }
                            isJustMoved={justMovedId === tool.id}
                            onTogglePin={handleTogglePin}
                            onPreview={handleOpenEmbedded}
                            onDeleteCustom={handleDeleteCustomTool}
                            onMove={(dir) => handleMoveTool(tool.id, dir)}
                            onDragStart={(e) => handleDragStartTool(e, tool.id)}
                            onDragOver={(e) => handleDragOverTool(e, tool.id)}
                            onDrop={() => handleDropTool(tool.id)}
                            onDragEnd={handleDragEndTool}
                          />
                        ))}
                      </div>
                    </LayoutGroup>
                  ) : (
                    <ToolTable
                      tools={visibleTools}
                      pinnedIds={pinnedIds}
                      isAdmin={isAdmin}
                      launchCounts={launchCounts}
                      isArranging={isArranging}
                      draggedId={draggedToolId}
                      dragOverId={dragOverToolId}
                      justMovedId={justMovedId}
                      onTogglePin={handleTogglePin}
                      onPreview={handleOpenEmbedded}
                      onDeleteCustom={handleDeleteCustomTool}
                      onMoveTool={handleMoveTool}
                      onDragStart={handleDragStartTool}
                      onDragOver={handleDragOverTool}
                      onDrop={handleDropTool}
                      onDragEnd={handleDragEndTool}
                    />
                  )}
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {isLoginModalOpen && (
        <AdminLoginModal
          adminEmail={adminEmail}
          needsSetup={needsAdminSetup}
          backendAvailable={backendAvailable}
          onClose={() => setIsLoginModalOpen(false)}
          onAuthenticated={(token, email) => {
            setAdminToken(token);
            setAdminEmail(email);
            setNeedsAdminSetup(false);
          }}
        />
      )}

      {isAddModalOpen && isAdmin && (
        <AddToolModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddCustomTool}
        />
      )}
    </div>
    </MotionConfig>
  );
}
