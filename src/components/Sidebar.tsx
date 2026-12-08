import React from 'react';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Kanban,
  LayoutGrid,
  Plus,
  Settings,
  Star,
  Table2,
  Users,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Board, BoardViewMode, WorkspaceSection } from '../types/kanban';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  onGoHome: () => void;
  activeView: BoardViewMode;
  onSelectView: (view: BoardViewMode) => void;
  boards: Board[];
  starredItems: { workspaceId: string; board: Board }[];
  activeBoardId: string;
  onSelectBoard: (boardId: string, workspaceId?: string) => void;
  onOpenCreateBoard: () => void;
  tutorialOpen: boolean;
  onOpenTutorial: () => void;
  workspaceDomain: string;
}

const NAV_ITEMS: {
  id: WorkspaceSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'boards', label: 'Boards', icon: LayoutGrid },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const VIEW_ITEMS: {
  id: BoardViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'board', label: 'Board View', icon: Kanban },
  { id: 'table', label: 'Table View', icon: Table2 },
  { id: 'calendar', label: 'Calendar View', icon: Calendar },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeSection,
  onSelectSection,
  onGoHome,
  activeView,
  onSelectView,
  boards,
  starredItems,
  activeBoardId,
  onSelectBoard,
  onOpenCreateBoard,
  tutorialOpen,
  onOpenTutorial,
  workspaceDomain,
}) => {

  const renderContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex flex-col h-full justify-between py-3 px-2.5 select-none">
        <div className="space-y-5 overflow-y-auto tv-scrollbar">
          {/* Header / Collapse control */}
          <div className="flex items-center justify-between px-1.5">
            {!isCompact && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                Workspace
              </span>
            )}
            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation drawer"
                className="ml-auto inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className={`${
                  isCompact ? 'mx-auto' : 'ml-auto'
                } inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors`}
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Workspace Nav */}
          <nav aria-label="Workspace navigation" className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'boards') {
                      onGoHome();
                    } else {
                      onSelectSection(item.id);
                    }
                    if (isMobileDrawer) onCloseMobile();
                  }}
                  title={isCompact ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#818CF8]/15 dark:text-[#818CF8]'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  } ${isCompact ? 'justify-center' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCompact && <span>{item.label}</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onSelectSection('boards');
                onOpenTutorial();
                if (isMobileDrawer) onCloseMobile();
              }}
              title={isCompact ? 'Board Tutorial' : undefined}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                tutorialOpen && activeSection === 'boards'
                  ? 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-[#818CF8]'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              } ${isCompact ? 'justify-center' : ''}`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              {!isCompact && <span>Board Tutorial</span>}
            </button>
          </nav>

          {/* Starred Boards */}
          {!isCompact && starredItems.length > 0 && (
            <div className="space-y-1.5">
              <div className="px-2.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Starred Boards
                </span>
              </div>
              <div className="space-y-0.5">
                {starredItems.map(({ workspaceId, board }) => {
                  const isActiveBoard =
                    activeSection === 'boards' && board.id === activeBoardId;
                  return (
                    <button
                      key={`starred-${workspaceId}-${board.id}`}
                      type="button"
                      onClick={() => {
                        onSelectBoard(board.id, workspaceId);
                        onSelectSection('boards');
                        if (isMobileDrawer) onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors text-left ${
                        isActiveBoard
                          ? 'bg-white dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] font-semibold shadow-2xs border border-[#E2E8F0] dark:border-[#273549]'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      <span className="truncate">{board.title}</span>
                      <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400 text-amber-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Workspace Boards */}
          {!isCompact && (
            <div className="space-y-1.5">
              <div className="px-2.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Your Boards
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onOpenCreateBoard();
                    if (isMobileDrawer) onCloseMobile();
                  }}
                  aria-label="Create new board"
                  title="Create new board"
                  className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-0.5">
                {boards.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCreateBoard();
                      if (isMobileDrawer) onCloseMobile();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg border border-dashed border-[#CBD5E1] dark:border-[#273549] text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#4F46E5]/50 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span>Create first board</span>
                  </button>
                ) : (
                  boards.map((board) => {
                    const isActiveBoard =
                      activeSection === 'boards' && board.id === activeBoardId;
                    return (
                      <button
                        key={board.id}
                        type="button"
                        onClick={() => {
                          onSelectBoard(board.id);
                          onSelectSection('boards');
                          if (isMobileDrawer) onCloseMobile();
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors text-left ${
                          isActiveBoard
                            ? 'bg-white dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] font-semibold shadow-2xs border border-[#E2E8F0] dark:border-[#273549]'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                        }`}
                      >
                        <span className="truncate">{board.title}</span>
                        {board.starred && (
                          <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Views Switcher (shown when a board is open) */}
          {Boolean(activeBoardId) && (
            <div className="space-y-1.5">
              {!isCompact && (
                <div className="px-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Views
                  </span>
                </div>
              )}
              <div className="space-y-0.5">
                {VIEW_ITEMS.map((view) => {
                  const Icon = view.icon;
                  const isActive =
                    activeSection === 'boards' &&
                    Boolean(activeBoardId) &&
                    activeView === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => {
                        onSelectSection('boards');
                        onSelectView(view.id);
                        if (isMobileDrawer) onCloseMobile();
                      }}
                      title={isCompact ? view.label : undefined}
                      className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap z-10 ${
                        isActive
                          ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      } ${isCompact ? 'justify-center' : ''}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={
                            isMobileDrawer
                              ? 'sidebar-view-pill-mobile'
                              : 'sidebar-view-pill-desktop'
                          }
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] shadow-2xs -z-10"
                        />
                      )}
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#4F46E5] dark:text-[#818CF8]' : ''
                        }`}
                      />
                      {!isCompact && <span>{view.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Workspace Badge */}
        {!isCompact ? (
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#273549] px-1.5">
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549]">
              <span className="text-[12px] font-medium text-[#475569] dark:text-[#94A3B8] truncate">
                {workspaceDomain}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-[#818CF8] shrink-0">
                Pro
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#273549] flex justify-center">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-[#818CF8]">
              Pro
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#FFFFFF] dark:bg-[#111827] border-r border-[#E2E8F0] dark:border-[#273549] transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-[#FFFFFF] dark:bg-[#111827] border-r border-[#E2E8F0] dark:border-[#273549] z-10 shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
