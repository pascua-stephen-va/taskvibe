import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Kanban,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Board, BoardViewMode, Member, ThemeMode } from '../types/kanban';
import { LABEL_STYLES } from '../data/seedData';
import { Avatar } from './Avatar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  boards: Board[];
  membersById: Record<string, Member>;
  onSelectCard: (boardId: string, cardId: string) => void;
  onSwitchView: (view: BoardViewMode) => void;
  onChangeTheme: (mode: ThemeMode) => void;
  onOpenQuickCreate: () => void;
  onOpenCreateBoard: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  boards,
  membersById,
  onSelectCard,
  onSwitchView,
  onChangeTheme,
  onOpenQuickCreate,
  onOpenCreateBoard,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const cardResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: {
      type: 'card';
      id: string;
      boardId: string;
      boardTitle: string;
      listTitle: string;
      title: string;
      labels: Board['cards'][string]['labels'];
      assignee?: Member;
    }[] = [];

    boards.forEach((board) => {
      board.lists.forEach((lst) => {
        lst.cardIds.forEach((cardId) => {
          const card = board.cards[cardId];
          if (!card || card.archived) return;
          const assignee = membersById[card.assigneeId];
          const matches =
            !q ||
            card.title.toLowerCase().includes(q) ||
            card.labels.some((l) => l.toLowerCase().includes(q)) ||
            (assignee && assignee.name.toLowerCase().includes(q)) ||
            lst.title.toLowerCase().includes(q);
          if (matches) {
            list.push({
              type: 'card',
              id: card.id,
              boardId: board.id,
              boardTitle: board.title,
              listTitle: lst.title,
              title: card.title,
              labels: card.labels,
              assignee,
            });
          }
        });
      });
    });

    return list.slice(0, 8);
  }, [boards, membersById, query]);

  const quickActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hasBoards = boards.length > 0;
    const actions = [
      {
        id: 'act-create-board',
        label: 'Create new board',
        hint: 'Add a board to your workspace',
        icon: LayoutGrid,
        run: () => onOpenCreateBoard(),
      },
      ...(hasBoards
        ? [
            {
              id: 'act-create',
              label: 'Create new card',
              hint: 'Add task to active board',
              icon: Plus,
              run: () => onOpenQuickCreate(),
            },
          ]
        : []),
      {
        id: 'act-board',
        label: 'Switch to Board View',
        hint: 'Kanban columns',
        icon: Kanban,
        run: () => onSwitchView('board'),
      },
      {
        id: 'act-table',
        label: 'Switch to Table View',
        hint: 'Sortable grid',
        icon: Table2,
        run: () => onSwitchView('table'),
      },
      {
        id: 'act-calendar',
        label: 'Switch to Calendar View',
        hint: 'December 2026 schedule',
        icon: Calendar,
        run: () => onSwitchView('calendar'),
      },
      {
        id: 'act-dark',
        label: 'Switch to Dark Mode',
        hint: 'Deep slate-navy theme',
        icon: Moon,
        run: () => onChangeTheme('dark'),
      },
      {
        id: 'act-light',
        label: 'Switch to Light Mode',
        hint: 'Clean daylight canvas',
        icon: Sun,
        run: () => onChangeTheme('light'),
      },
    ];
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [
    boards.length,
    query,
    onOpenCreateBoard,
    onOpenQuickCreate,
    onSwitchView,
    onChangeTheme,
  ]);

  const totalItems = cardResults.length + quickActions.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (totalItems > 0 ? (prev + 1) % totalItems : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        totalItems > 0 ? (prev - 1 + totalItems) % totalItems : 0
      );
      return;
    }
    if (e.key === 'Enter' && totalItems > 0) {
      e.preventDefault();
      if (activeIndex < cardResults.length) {
        const chosen = cardResults[activeIndex];
        onSelectCard(chosen.boardId, chosen.id);
        onClose();
      } else {
        const action = quickActions[activeIndex - cardResults.length];
        if (action) {
          action.run();
          onClose();
        }
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={handleKeyDown}
            className="relative w-full max-w-xl rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl overflow-hidden z-10"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0] dark:border-[#273549]">
              <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search cards, labels, members, or commands..."
                className="flex-1 bg-transparent text-[14px] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#475569]/70 dark:placeholder-[#94A3B8]/70 outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="p-1 rounded-md text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3 tv-scrollbar">
              {cardResults.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Cards
                  </div>
                  <div className="space-y-0.5">
                    {cardResults.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSelectCard(item.boardId, item.id);
                            onClose();
                          }}
                          className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors ${
                            isActive
                              ? 'bg-indigo-50 dark:bg-indigo-500/15'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                              {item.title}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                              <span>{item.boardTitle}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.listTitle}</span>
                              {item.labels[0] && (
                                <span
                                  className={`px-1.5 py-0.2 rounded-full text-[10.5px] font-medium ${LABEL_STYLES[item.labels[0]].bg} ${LABEL_STYLES[item.labels[0]].text}`}
                                >
                                  {item.labels[0]}
                                </span>
                              )}
                            </div>
                          </div>
                          {item.assignee && <Avatar member={item.assignee} size="xs" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {quickActions.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Quick Actions
                  </div>
                  <div className="space-y-0.5">
                    {quickActions.map((act, idx) => {
                      const globalIdx = cardResults.length + idx;
                      const isActive = globalIdx === activeIndex;
                      const Icon = act.icon;
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => {
                            act.run();
                            onClose();
                          }}
                          className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors ${
                            isActive
                              ? 'bg-indigo-50 dark:bg-indigo-500/15'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8]" />
                            <span className="text-[13px] font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              {act.label}
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                            <span>{act.hint}</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {totalItems === 0 && (
                <div className="py-8 text-center text-[13px] text-[#475569] dark:text-[#94A3B8]">
                  No cards or actions matched “{query}”
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
