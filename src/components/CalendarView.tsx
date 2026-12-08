import React, { useMemo, useState } from 'react';
import { Board, BoardFilters, TaskCard } from '../types/kanban';
import { LABEL_STYLES } from '../data/seedData';
import {
  buildDecember2026Grid,
  matchesCardFilters,
  REFERENCE_TODAY,
} from '../utils/boardLogic';

interface CalendarViewProps {
  board: Board;
  filters: BoardFilters;
  onOpenCard: (cardId: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  board,
  filters,
  onOpenCard,
}) => {
  const [scale, setScale] = useState<'month' | 'week'>('month');
  const fullGrid = useMemo(() => buildDecember2026Grid(), []);

  // Week of Dec 7, 2026 is indices 7..13 (Dec 6 .. Dec 12)
  const cells = useMemo(
    () => (scale === 'week' ? fullGrid.slice(7, 14) : fullGrid),
    [fullGrid, scale]
  );

  const cardsByDate = useMemo(() => {
    const map: Record<string, TaskCard[]> = {};
    board.lists.forEach((list) => {
      list.cardIds.forEach((cardId) => {
        const card = board.cards[cardId];
        if (!card || !card.dueDate) return;
        if (!matchesCardFilters(card, filters)) return;
        if (!map[card.dueDate]) map[card.dueDate] = [];
        map[card.dueDate].push(card);
      });
    });
    return map;
  }, [board, filters]);

  return (
    <div className="flex-1 overflow-auto tv-scrollbar p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Calendar Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-bold text-[18px] text-[#0F172A] dark:text-[#F1F5F9]">
              December 2026
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-[#818CF8] border border-indigo-200/70 dark:border-indigo-500/30 tabular-nums">
              Today · Dec 7
            </span>
          </div>

          <div
            role="group"
            aria-label="Calendar scale"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#EBEEF4] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549]"
          >
            <button
              type="button"
              onClick={() => setScale('month')}
              className={`px-3 py-1 rounded-md text-[12.5px] font-medium transition-colors ${
                scale === 'month'
                  ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setScale('week')}
              className={`px-3 py-1 rounded-md text-[12.5px] font-medium transition-colors ${
                scale === 'week'
                  ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Weekly
            </button>
          </div>
        </div>

        {/* 7-Column Grid */}
        <div className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <div className="min-w-[780px]">
              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b border-[#E2E8F0] dark:border-[#273549] bg-[#F8FAFC] dark:bg-[#161F30]/70">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2.5 px-3 text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8] border-r last:border-r-0 border-[#E2E8F0] dark:border-[#273549]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Date Cells */}
              <div className="grid grid-cols-7">
                {cells.map((cell) => {
                  const isToday = cell.dateISO === REFERENCE_TODAY;
                  const dayCards = cardsByDate[cell.dateISO] || [];

                  return (
                    <div
                      key={cell.dateISO}
                      className={`min-h-[126px] p-2.5 border-r border-b last:border-r-0 border-[#E2E8F0] dark:border-[#273549] flex flex-col gap-1.5 ${
                        isToday
                          ? 'bg-indigo-50/55 dark:bg-indigo-500/10'
                          : !cell.inCurrentMonth
                          ? 'bg-slate-50/70 dark:bg-[#0B1120]/50'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full text-[12px] font-semibold tabular-nums ${
                            isToday
                              ? 'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0B1120]'
                              : cell.inCurrentMonth
                              ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                              : 'text-[#475569]/55 dark:text-[#94A3B8]/45'
                          }`}
                        >
                          {cell.dayOfMonth}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {dayCards.map((card) => {
                          const primaryLabel = card.labels[0] || 'Planning';
                          const st = LABEL_STYLES[primaryLabel];
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => onOpenCard(card.id)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11.5px] font-medium leading-snug whitespace-normal break-words transition-all hover:shadow-xs ${st.bg} ${st.text} ${st.border}`}
                            >
                              {card.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
