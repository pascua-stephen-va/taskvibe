import React from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  MessageSquare,
  Paperclip,
} from 'lucide-react';
import { Member, TaskCard } from '../types/kanban';
import { LABEL_STYLES } from '../data/seedData';
import {
  formatShortDueDate,
  getChecklistStats,
  getDueStatus,
} from '../utils/boardLogic';
import { Avatar } from './Avatar';

interface KanbanCardProps {
  card: TaskCard;
  assignee?: Member;
  isDragging?: boolean;
  onClick: () => void;
  onPointerDown?: (e: React.PointerEvent<HTMLElement>) => void;
}

export const KanbanCardContent: React.FC<{
  card: TaskCard;
  assignee?: Member;
}> = ({ card, assignee }) => {
  const checklist = getChecklistStats(card.checklist);
  const dueStatus = getDueStatus(card.dueDate, card.completed);

  const dueBadgeClasses =
    dueStatus === 'completed'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
      : dueStatus === 'due-soon' || dueStatus === 'overdue'
      ? 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
      : 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-[#161F30] dark:text-[#94A3B8] dark:border-[#273549]';

  return (
    <>
      {/* Color-coded pill labels */}
      {card.labels.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          {card.labels.map((label) => {
            const st = LABEL_STYLES[label];
            return (
              <span
                key={label}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${st.bg} ${st.text} ${st.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                <span>{label}</span>
              </span>
            );
          })}
        </div>
      )}

      {/* Bold Card Title */}
      <h4 className="font-semibold text-[13.5px] leading-snug text-[#0F172A] dark:text-[#F1F5F9] mb-3">
        {card.title}
      </h4>

      {/* Metadata & Assignee Footer */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] tabular-nums">
          {card.dueDate && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium border ${dueBadgeClasses}`}
            >
              {dueStatus === 'completed' ? (
                <CheckCircle2 className="w-3 h-3 shrink-0" />
              ) : (
                <Clock className="w-3 h-3 shrink-0" />
              )}
              <span>{formatShortDueDate(card.dueDate)}</span>
            </span>
          )}

          {checklist.total > 0 && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                checklist.completed === checklist.total
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5 shrink-0" />
              <span>
                {checklist.completed}/{checklist.total}
              </span>
            </span>
          )}

          {card.comments.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>{card.comments.length}</span>
            </span>
          )}

          {card.attachments.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[#475569] dark:text-[#94A3B8]">
              <Paperclip className="w-3.5 h-3.5 shrink-0" />
              <span>{card.attachments.length}</span>
            </span>
          )}
        </div>

        {assignee && <Avatar member={assignee} size="xs" />}
      </div>
    </>
  );
};

export const KanbanCard: React.FC<KanbanCardProps> = ({
  card,
  assignee,
  isDragging = false,
  onClick,
  onPointerDown,
}) => {
  return (
    <article
      onPointerDown={onPointerDown}
      className={`group rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-500/60 hover:shadow-sm transition-all select-none cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-35' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`Open card ${card.title}`}
        className="w-full p-3.5 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 cursor-pointer"
      >
        <KanbanCardContent card={card} assignee={assignee} />
      </button>
    </article>
  );
};
