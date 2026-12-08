import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Member,
  ThemeMode,
  WorkspaceConfig,
  WorkspaceNotification,
} from '../types/kanban';
import { Avatar } from './Avatar';

interface TopNavProps {
  workspaces: WorkspaceConfig[];
  activeWorkspaceId: string;
  workspaceFilterId: string | 'all';
  onSelectWorkspaceFilter: (id: string | 'all') => void;
  onGoHome: () => void;
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onOpenCommandPalette: () => void;
  onOpenQuickCreate: () => void;
  onToggleMobileSidebar: () => void;
  notifications: WorkspaceNotification[];
  membersById: Record<string, Member>;
  currentUser: Member;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: WorkspaceNotification) => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
  hasActiveBoard?: boolean;
}

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'Auto', icon: Monitor },
];

export const TopNav: React.FC<TopNavProps> = ({
  workspaces,
  activeWorkspaceId,
  workspaceFilterId,
  onSelectWorkspaceFilter,
  onGoHome,
  themeMode,
  onChangeTheme,
  onOpenCommandPalette,
  onOpenQuickCreate,
  onToggleMobileSidebar,
  notifications,
  membersById,
  currentUser,
  onMarkAllRead,
  onSelectNotification,
  onOpenSettings,
  onSignOut,
  hasActiveBoard = false,
}) => {
  const [wsOpen, setWsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const wsRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];
  const switcherLabel =
    workspaceFilterId === 'all'
      ? 'All Workspaces'
      : workspaces.find((w) => w.id === workspaceFilterId)?.name ||
        activeWorkspace?.name ||
        'Workspace';
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) {
        setWsOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="h-14 shrink-0 bg-white dark:bg-[#111827] border-b border-[#E2E8F0] dark:border-[#273549] px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-3 z-30">
      {/* Left: Brand + Workspace Switcher */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Toggle navigation sidebar"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        {/* TaskVibe Brand Lockup (returns to Boards & Workspaces Home) */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label="TaskVibe Home"
          className="flex items-center gap-1.5 sm:gap-2 shrink-0 rounded-lg px-1 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#4F46E5] dark:bg-[#6366F1] flex items-center justify-center shadow-sm shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="4.5" height="16" rx="1.4" fill="currentColor" />
              <rect x="9.75" y="4" width="4.5" height="11" rx="1.4" fill="currentColor" fillOpacity="0.88" />
              <rect x="16.5" y="4" width="4.5" height="14" rx="1.4" fill="currentColor" fillOpacity="0.72" />
            </svg>
          </div>
          <span className="font-display font-bold text-[15px] sm:text-[17px] tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
            TaskVibe
          </span>
        </button>

        <span
          aria-hidden="true"
          className="hidden sm:inline-block h-5 w-px bg-[#E2E8F0] dark:bg-[#273549]"
        />

        {/* Workspace Switcher Dropdown */}
        <div className="relative hidden sm:block" ref={wsRef}>
          <button
            type="button"
            onClick={() => setWsOpen((v) => !v)}
            aria-expanded={wsOpen}
            aria-label="Switch workspace"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium bg-[#EBEEF4]/70 dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#EBEEF4] dark:hover:bg-[#273549] transition-colors whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-[#4F46E5] dark:bg-[#818CF8] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[155px]">{switcherLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8]" />
          </button>

          {wsOpen && (
            <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-lg py-1.5 z-50">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                Workspaces
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectWorkspaceFilter('all');
                  setWsOpen(false);
                }}
                className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    All Workspaces
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                    Show all workspaces on home
                  </div>
                </div>
                {workspaceFilterId === 'all' && (
                  <Check className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                )}
              </button>
              {workspaces.map((ws) => {
                const isSelected = workspaceFilterId === ws.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      onSelectWorkspaceFilter(ws.id);
                      setWsOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {ws.name}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                        {ws.url}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center: Global Search Trigger */}
      <div className="flex-1 max-w-md hidden md:flex justify-center">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Search cards, labels, or members"
          className="w-full max-w-[380px] h-9 px-3 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-between gap-2 text-[13px] text-[#475569] dark:text-[#94A3B8] transition-colors"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Search cards, labels, or members...</span>
          </span>
          <kbd className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-white dark:bg-[#161F30] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#273549] shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Quick Create, Notifications, Animated Theme Switcher, Profile */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Mobile Search Icon */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Open command search"
          className="md:hidden inline-flex items-center justify-center w-7.5 h-7.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Quick-Create Primary "+" Button */}
        <button
          type="button"
          onClick={onOpenQuickCreate}
          aria-label={hasActiveBoard ? 'Quick create card' : 'Create new board'}
          title={hasActiveBoard ? 'Quick create card' : 'Create new board'}
          className="inline-flex items-center justify-center gap-1.5 h-7.5 sm:h-8 px-2 sm:px-3 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#6366F1] dark:hover:bg-[#818CF8] text-white text-[13px] font-medium transition-colors shadow-xs whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xl:inline">
            {hasActiveBoard ? 'New Card' : 'New Board'}
          </span>
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#111827]"
              />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-1.5 w-80 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl z-50 overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] dark:border-[#273549] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[12px] font-medium text-[#4F46E5] dark:text-[#818CF8] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#273549]">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                    You&apos;re all caught up — no notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const actor = membersById[n.actorId];
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onSelectNotification(n);
                          setNotifOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                          !n.read ? 'bg-indigo-50/40 dark:bg-indigo-500/5' : ''
                        }`}
                      >
                        {actor && <Avatar member={actor} size="xs" className="mt-0.5" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] leading-snug text-[#0F172A] dark:text-[#F1F5F9]">
                            {actor?.name ? <span className="font-semibold">{actor.name} </span> : null}
                            <span className="text-[#475569] dark:text-[#94A3B8]">
                              {n.summary}
                            </span>
                          </p>
                          <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                            {n.timestamp}
                          </p>
                        </div>
                        {!n.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] dark:bg-[#818CF8] mt-1.5 shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Animated Light / Dark / Auto Theme Switcher */}
        <div
          role="group"
          aria-label="Theme mode"
          className="inline-flex items-center p-0.5 rounded-lg bg-[#EBEEF4] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549]"
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                aria-pressed={isActive}
                aria-label={`${opt.label} theme`}
                className={`relative inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap z-10 ${
                  isActive
                    ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="theme-switcher-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white dark:bg-[#111827] shadow-xs border border-[#E2E8F0]/70 dark:border-[#273549] -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* User Profile Avatar */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="User account menu"
            aria-expanded={profileOpen}
            className="inline-flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <Avatar
              member={currentUser}
              size="sm"
              className="ring-2 ring-white dark:ring-[#111827] hover:ring-indigo-300 dark:hover:ring-indigo-500/60 transition-shadow"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl py-2 z-50">
              <div className="px-3.5 py-2 border-b border-[#E2E8F0] dark:border-[#273549]">
                <div className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {currentUser.name}
                </div>
                <div className="text-[11.5px] text-[#475569] dark:text-[#94A3B8] truncate">
                  {currentUser.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenSettings();
                  setProfileOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-[13px] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
              >
                Workspace Settings
              </button>
              <div className="my-1 border-t border-[#E2E8F0] dark:border-[#273549]" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut();
                }}
                className="w-full px-3.5 py-2 text-left text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
