import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChevronDown,
  Filter,
  Globe,
  Star,
  Tag,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { Board, BoardFilters, LabelId, Member } from '../types/kanban';
import { ALL_LABELS, LABEL_STYLES } from '../data/seedData';
import { Avatar } from './Avatar';

interface BoardSubHeaderProps {
  board: Board;
  members: Member[];
  filters: BoardFilters;
  onBackToHome?: () => void;
  onUpdateFilters: (next: BoardFilters) => void;
  onRenameBoard: (newTitle: string) => void;
  onToggleStar: () => void;
  onOpenInvite: () => void;
  onOpenAutomation: () => void;
}

export const BoardSubHeader: React.FC<BoardSubHeaderProps> = ({
  board,
  members,
  filters,
  onBackToHome,
  onUpdateFilters,
  onRenameBoard,
  onToggleStar,
  onOpenInvite,
  onOpenAutomation,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(board.title);
  const [openFilter, setOpenFilter] = useState<'label' | 'member' | 'due' | null>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftTitle(board.title);
  }, [board.title]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target as Node)) {
        setOpenFilter(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== board.title) {
      onRenameBoard(trimmed);
    } else {
      setDraftTitle(board.title);
    }
    setEditingTitle(false);
  };

  const hasActiveFilters =
    filters.label !== 'all' ||
    filters.memberId !== 'all' ||
    filters.dueFilter !== 'all' ||
    filters.search.trim().length > 0;

  return (
    <div className="shrink-0 bg-white/85 dark:bg-[#111827]/85 backdrop-blur-xs border-b border-[#E2E8F0] dark:border-[#273549] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 z-20">
      {/* Left Cluster: Back to Home, Editable Board Title, Star, Visibility, Collaborators, Invite */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            aria-label="Back to Boards Home"
            title="Back to Boards Home"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[12px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Boards</span>
          </button>
        )}
        {editingTitle ? (
          <input
            type="text"
            value={draftTitle}
            autoFocus
            aria-label="Edit board title"
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') {
                setDraftTitle(board.title);
                setEditingTitle(false);
              }
            }}
            className="font-display font-bold text-[18px] px-2 py-0.5 rounded-lg bg-white dark:bg-[#0B1120] border border-[#4F46E5] dark:border-[#818CF8] text-[#0F172A] dark:text-[#F1F5F9] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            title="Click to rename board"
            className="font-display font-bold text-[18px] tracking-tight text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-slate-800 px-1.5 py-0.5 -ml-1.5 rounded-lg transition-colors text-left truncate max-w-[260px]"
          >
            {board.title}
          </button>
        )}

        <button
          type="button"
          onClick={onToggleStar}
          aria-label={board.starred ? 'Unstar board' : 'Star board'}
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Star
            className={`w-4 h-4 ${
              board.starred
                ? 'fill-amber-400 text-amber-400'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          />
        </button>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-slate-100 dark:bg-[#161F30] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#273549] whitespace-nowrap">
          <Globe className="w-3 h-3" />
          <span>{board.visibility}</span>
        </span>

        <span
          aria-hidden="true"
          className="hidden md:inline-block h-5 w-px bg-[#E2E8F0] dark:bg-[#273549]"
        />

        {/* Stacked Collaborator Avatars (only when real members exist) */}
        {members.length > 0 && (
          <div className="flex items-center -space-x-2">
            {members.slice(0, 4).map((member) => (
              <Avatar
                key={member.id}
                member={member}
                size="sm"
                className="ring-2 ring-white dark:ring-[#111827]"
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenInvite}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-[#818CF8] border border-indigo-200/70 dark:border-indigo-500/30 transition-colors whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite</span>
        </button>
      </div>

      {/* Right Cluster: Interactive Filter Dropdowns + Automation Button */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" ref={filterBarRef}>
        {/* Label Filter Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenFilter(openFilter === 'label' ? null : 'label')}
            aria-expanded={openFilter === 'label'}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium border transition-colors whitespace-nowrap ${
              filters.label !== 'all'
                ? 'bg-indigo-50 border-indigo-200 text-[#4F46E5] dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-[#818CF8]'
                : 'bg-white dark:bg-[#161F30] border-[#E2E8F0] dark:border-[#273549] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{filters.label === 'all' ? 'Label' : filters.label}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {openFilter === 'label' && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl py-1.5 z-40">
              <button
                type="button"
                onClick={() => {
                  onUpdateFilters({ ...filters, label: 'all' });
                  setOpenFilter(null);
                }}
                className="w-full px-3 py-1.5 text-left text-[12.5px] flex items-center justify-between text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <span>All Labels</span>
                {filters.label === 'all' && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
              </button>
              {ALL_LABELS.map((lbl: LabelId) => {
                const st = LABEL_STYLES[lbl];
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => {
                      onUpdateFilters({ ...filters, label: lbl });
                      setOpenFilter(null);
                    }}
                    className="w-full px-3 py-1.5 text-left text-[12.5px] flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    <span className="flex items-center gap-2 text-[#0F172A] dark:text-[#F1F5F9]">
                      <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                      <span>{lbl}</span>
                    </span>
                    {filters.label === lbl && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Member Filter Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenFilter(openFilter === 'member' ? null : 'member')}
            aria-expanded={openFilter === 'member'}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium border transition-colors whitespace-nowrap ${
              filters.memberId !== 'all'
                ? 'bg-indigo-50 border-indigo-200 text-[#4F46E5] dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-[#818CF8]'
                : 'bg-white dark:bg-[#161F30] border-[#E2E8F0] dark:border-[#273549] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>
              {filters.memberId === 'all'
                ? 'Member'
                : members.find((m) => m.id === filters.memberId)?.name.split(' ')[0] || 'Member'}
            </span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {openFilter === 'member' && (
            <div className="absolute right-0 mt-1.5 w-52 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl py-1.5 z-40">
              <button
                type="button"
                onClick={() => {
                  onUpdateFilters({ ...filters, memberId: 'all' });
                  setOpenFilter(null);
                }}
                className="w-full px-3 py-1.5 text-left text-[12.5px] flex items-center justify-between text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <span>All Members</span>
                {filters.memberId === 'all' && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
              </button>
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onUpdateFilters({ ...filters, memberId: m.id });
                    setOpenFilter(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[12.5px] flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <span className="flex items-center gap-2 text-[#0F172A] dark:text-[#F1F5F9]">
                    <Avatar member={m} size="xs" />
                    <span>{m.name}</span>
                  </span>
                  {filters.memberId === m.id && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Due Date Filter Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenFilter(openFilter === 'due' ? null : 'due')}
            aria-expanded={openFilter === 'due'}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium border transition-colors whitespace-nowrap ${
              filters.dueFilter !== 'all'
                ? 'bg-indigo-50 border-indigo-200 text-[#4F46E5] dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-[#818CF8]'
                : 'bg-white dark:bg-[#161F30] border-[#E2E8F0] dark:border-[#273549] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>
              {filters.dueFilter === 'all'
                ? 'Due Date'
                : filters.dueFilter === 'due-soon'
                ? 'Due Soon'
                : filters.dueFilter === 'completed'
                ? 'Completed'
                : 'Upcoming'}
            </span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {openFilter === 'due' && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl py-1.5 z-40">
              {[
                { id: 'all', label: 'All Dates' },
                { id: 'due-soon', label: 'Due Soon' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'completed', label: 'Completed' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onUpdateFilters({
                      ...filters,
                      dueFilter: opt.id as BoardFilters['dueFilter'],
                    });
                    setOpenFilter(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[12.5px] flex items-center justify-between text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <span>{opt.label}</span>
                  {filters.dueFilter === opt.id && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() =>
              onUpdateFilters({
                search: '',
                label: 'all',
                memberId: 'all',
                dueFilter: 'all',
              })
            }
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <Filter className="w-3 h-3" />
            <X className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}

        {/* Automation Lightning Button */}
        <button
          type="button"
          onClick={onOpenAutomation}
          className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[12px] sm:text-[12.5px] font-medium bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors whitespace-nowrap"
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>Automation</span>
        </button>
      </div>
    </div>
  );
};
