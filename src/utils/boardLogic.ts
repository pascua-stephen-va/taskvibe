import {
  Board,
  BoardFilters,
  ChecklistItem,
  KanbanList,
  TaskCard,
} from '../types/kanban';

export const REFERENCE_TODAY = '2026-12-07';

export function getChecklistStats(checklist: ChecklistItem[]): {
  completed: number;
  total: number;
  percentage: number;
} {
  const total = checklist.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }
  const completed = checklist.filter((item) => item.completed).length;
  const percentage = Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

export type DueStatus = 'completed' | 'due-soon' | 'overdue' | 'upcoming';

export function getDueStatus(
  dueDate: string,
  completed: boolean,
  todayISO: string = REFERENCE_TODAY
): DueStatus {
  if (completed) return 'completed';
  if (!dueDate) return 'upcoming';

  const dueMs = Date.parse(`${dueDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayISO}T00:00:00Z`);
  const diffDays = Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays <= 3) return 'due-soon';
  return 'upcoming';
}

export function formatShortDueDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function matchesCardFilters(
  card: TaskCard,
  filters: BoardFilters,
  todayISO: string = REFERENCE_TODAY
): boolean {
  if (card.archived) return false;

  const query = filters.search.trim().toLowerCase();
  if (query) {
    const matchesTitle = card.title.toLowerCase().includes(query);
    const matchesLabel = card.labels.some((l) => l.toLowerCase().includes(query));
    const matchesDescription = card.description.toLowerCase().includes(query);
    if (!matchesTitle && !matchesLabel && !matchesDescription) {
      return false;
    }
  }

  if (filters.label !== 'all' && !card.labels.includes(filters.label)) {
    return false;
  }

  if (filters.memberId !== 'all' && card.assigneeId !== filters.memberId) {
    return false;
  }

  if (filters.dueFilter !== 'all') {
    const status = getDueStatus(card.dueDate, card.completed, todayISO);
    if (filters.dueFilter === 'completed' && status !== 'completed') return false;
    if (filters.dueFilter === 'due-soon' && status !== 'due-soon' && status !== 'overdue') {
      return false;
    }
    if (filters.dueFilter === 'upcoming' && status !== 'upcoming') return false;
  }

  return true;
}

export function moveCardInBoard(
  board: Board,
  cardId: string,
  sourceListId: string,
  targetListId: string,
  targetIndex?: number
): Board {
  const sourceList = board.lists.find((l) => l.id === sourceListId);
  const targetList = board.lists.find((l) => l.id === targetListId);
  if (!sourceList || !targetList) return board;
  if (!sourceList.cardIds.includes(cardId)) return board;

  const isMovingToDone = targetList.title.toLowerCase() === 'done';
  const existingCard = board.cards[cardId];

  const updatedLists = board.lists.map((list) => {
    if (sourceListId === targetListId && list.id === sourceListId) {
      const remaining = list.cardIds.filter((id) => id !== cardId);
      const safeIndex =
        typeof targetIndex === 'number'
          ? Math.max(0, Math.min(targetIndex, remaining.length))
          : remaining.length;
      const nextIds = [...remaining];
      nextIds.splice(safeIndex, 0, cardId);
      return { ...list, cardIds: nextIds };
    }

    if (list.id === sourceListId) {
      return {
        ...list,
        cardIds: list.cardIds.filter((id) => id !== cardId),
      };
    }

    if (list.id === targetListId) {
      const cleanIds = list.cardIds.filter((id) => id !== cardId);
      const safeIndex =
        typeof targetIndex === 'number'
          ? Math.max(0, Math.min(targetIndex, cleanIds.length))
          : cleanIds.length;
      const nextIds = [...cleanIds];
      nextIds.splice(safeIndex, 0, cardId);
      return { ...list, cardIds: nextIds };
    }

    return list;
  });

  const updatedCards = existingCard
    ? {
        ...board.cards,
        [cardId]: {
          ...existingCard,
          completed: isMovingToDone ? true : sourceList.title.toLowerCase() === 'done' ? false : existingCard.completed,
        },
      }
    : board.cards;

  return {
    ...board,
    lists: updatedLists,
    cards: updatedCards,
  };
}

export interface TableRowEntry {
  card: TaskCard;
  listId: string;
  listTitle: string;
  listOrder: number;
}

export type TableSortField = 'list' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export function buildSortedTableRows(
  board: Board,
  filters: BoardFilters,
  sortField: TableSortField | null,
  sortDirection: SortDirection,
  todayISO: string = REFERENCE_TODAY
): TableRowEntry[] {
  const rows: TableRowEntry[] = [];

  board.lists.forEach((list, listOrder) => {
    list.cardIds.forEach((cardId) => {
      const card = board.cards[cardId];
      if (!card) return;
      if (!matchesCardFilters(card, filters, todayISO)) return;
      rows.push({
        card,
        listId: list.id,
        listTitle: list.title,
        listOrder,
      });
    });
  });

  if (!sortField) return rows;

  const multiplier = sortDirection === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (sortField === 'list') {
      if (a.listOrder !== b.listOrder) {
        return (a.listOrder - b.listOrder) * multiplier;
      }
      return a.card.title.localeCompare(b.card.title) * multiplier;
    }

    // sortField === 'dueDate'
    const aDate = a.card.dueDate || '9999-12-31';
    const bDate = b.card.dueDate || '9999-12-31';
    if (aDate !== bDate) {
      return aDate.localeCompare(bDate) * multiplier;
    }
    return a.card.title.localeCompare(b.card.title) * multiplier;
  });
}

export function getWipBadgeState(list: KanbanList): {
  label: string;
  isAtLimit: boolean;
  isOverLimit: boolean;
} | null {
  if (!list.wipLimit) return null;
  const count = list.cardIds.length;
  return {
    label: `${count} / ${list.wipLimit}`,
    isAtLimit: count === list.wipLimit,
    isOverLimit: count > list.wipLimit,
  };
}

export interface CalendarCell {
  dateISO: string;
  dayOfMonth: number;
  inCurrentMonth: boolean;
}

export function buildDecember2026Grid(): CalendarCell[] {
  // December 1, 2026 is a Tuesday (day index 2 in Sun-Sat)
  // Build 5 weeks = 35 cells (Nov 29 .. Jan 2)
  const cells: CalendarCell[] = [];
  const start = new Date(Date.UTC(2026, 10, 29)); // Nov 29, 2026 (Sunday)

  for (let i = 0; i < 35; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth();
    const day = d.getUTCDate();
    const dateISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({
      dateISO,
      dayOfMonth: day,
      inCurrentMonth: year === 2026 && month === 11,
    });
  }
  return cells;
}
