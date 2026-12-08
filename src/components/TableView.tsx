import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  CheckSquare,
  Clock,
} from 'lucide-react';
import { Board, BoardFilters, Member } from '../types/kanban';
import { LABEL_STYLES } from '../data/seedData';
import {
  buildSortedTableRows,
  formatShortDueDate,
  getChecklistStats,
  getDueStatus,
  SortDirection,
  TableSortField,
} from '../utils/boardLogic';
import { Avatar } from './Avatar';

interface TableViewProps {
  board: Board;
  filters: BoardFilters;
  membersById: Record<string, Member>;
  onOpenCard: (cardId: string) => void;
  onResetFilters: () => void;
}

export const TableView: React.FC<TableViewProps> = ({
  board,
  filters,
  membersById,
  onOpenCard,
  onResetFilters,
}) => {
  const [sortField, setSortField] = useState<TableSortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const rows = useMemo(
    () => buildSortedTableRows(board, filters, sortField, sortDirection),
    [board, filters, sortField, sortDirection]
  );

  const handleSort = (field: TableSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: TableSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
    );
  };

  return (
    <div className="flex-1 overflow-auto tv-scrollbar p-4 sm:p-6">
      <div className="max-w-6xl mx-auto rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] overflow-hidden shadow-2xs">
        {rows.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              No cards match the active filters
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#273549] bg-[#F8FAFC] dark:bg-[#161F30]/70 text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                  <th className="py-3 px-4 min-w-[260px]">Card Title</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('list')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                    >
                      <span>List</span>
                      {renderSortIcon('list')}
                    </button>
                  </th>
                  <th className="py-3 px-4 min-w-[170px]">Labels</th>
                  <th className="py-3 px-4 min-w-[160px]">Member</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('dueDate')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                    >
                      <span>Due Date</span>
                      {renderSortIcon('dueDate')}
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Checklist
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#273549] text-[13px]">
                {rows.map(({ card, listTitle }) => {
                  const member = membersById[card.assigneeId];
                  const checklist = getChecklistStats(card.checklist);
                  const dueStatus = getDueStatus(card.dueDate, card.completed);

                  const dueClasses =
                    dueStatus === 'completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                      : dueStatus === 'due-soon' || dueStatus === 'overdue'
                      ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                      : 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-[#161F30] dark:text-[#94A3B8] dark:border-[#273549]';

                  return (
                    <tr
                      key={card.id}
                      onClick={() => onOpenCard(card.id)}
                      className="hover:bg-slate-50/90 dark:hover:bg-[#161F30]/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenCard(card.id);
                          }}
                          className="text-left font-medium hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors"
                        >
                          {card.title}
                        </button>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#273549]">
                          {listTitle}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {card.labels.map((lbl) => {
                            const st = LABEL_STYLES[lbl];
                            return (
                              <span
                                key={lbl}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${st.bg} ${st.text} ${st.border}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                <span>{lbl}</span>
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {member && (
                          <div className="flex items-center gap-2">
                            <Avatar member={member} size="xs" />
                            <span className="text-[#0F172A] dark:text-[#F1F5F9]">
                              {member.name}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap tabular-nums">
                        {card.dueDate ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] font-medium border ${dueClasses}`}
                          >
                            {dueStatus === 'completed' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            <span>{formatShortDueDate(card.dueDate)}</span>
                          </span>
                        ) : (
                          <span className="text-[#475569] dark:text-[#94A3B8]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                        {checklist.total > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>
                              {checklist.completed}/{checklist.total}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#475569] dark:text-[#94A3B8]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
