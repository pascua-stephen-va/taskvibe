import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDecember2026Grid,
  buildSortedTableRows,
  getChecklistStats,
  getDueStatus,
  getWipBadgeState,
  matchesCardFilters,
  moveCardInBoard,
} from './boardLogic';
import { INITIAL_BOARDS } from '../data/seedData';
import { BoardFilters } from '../types/kanban';

const DEFAULT_FILTERS: BoardFilters = {
  search: '',
  label: 'all',
  memberId: 'all',
  dueFilter: 'all',
};

test('seed Q4 Launch Roadmap board has exact requested column counts and WIP limit', () => {
  const board = INITIAL_BOARDS[0];
  assert.equal(board.title, 'Q4 Launch Roadmap');
  assert.equal(board.lists.length, 4);
  assert.deepEqual(
    board.lists.map((l) => [l.title, l.cardIds.length]),
    [
      ['Backlog', 4],
      ['In Progress', 3],
      ['In Review', 2],
      ['Done', 3],
    ]
  );

  const inProgress = board.lists[1];
  const wip = getWipBadgeState(inProgress);
  assert.deepEqual(wip, {
    label: '3 / 4',
    isAtLimit: false,
    isOverLimit: false,
  });
});

test('checklist percentage starts at 60% for card-5 and updates accurately', () => {
  const board = INITIAL_BOARDS[0];
  const card5 = board.cards['card-5'];
  const initialStats = getChecklistStats(card5.checklist);
  assert.equal(initialStats.completed, 3);
  assert.equal(initialStats.total, 5);
  assert.equal(initialStats.percentage, 60);

  const updatedChecklist = card5.checklist.map((item, idx) =>
    idx === 3 ? { ...item, completed: true } : item
  );
  const nextStats = getChecklistStats(updatedChecklist);
  assert.equal(nextStats.completed, 4);
  assert.equal(nextStats.percentage, 80);
});

test('moveCardInBoard moves card across columns and updates completion when moved to Done', () => {
  const board = INITIAL_BOARDS[0];
  const moved = moveCardInBoard(board, 'card-5', 'list-in-progress', 'list-done', 0);

  assert.equal(moved.lists[1].cardIds.includes('card-5'), false);
  assert.equal(moved.lists[1].cardIds.length, 2);
  assert.equal(moved.lists[3].cardIds[0], 'card-5');
  assert.equal(moved.lists[3].cardIds.length, 4);
  assert.equal(moved.cards['card-5'].completed, true);
});

test('moveCardInBoard reorders card within the same column', () => {
  const board = INITIAL_BOARDS[0];
  const reordered = moveCardInBoard(board, 'card-1', 'list-backlog', 'list-backlog', 2);
  assert.deepEqual(reordered.lists[0].cardIds, ['card-2', 'card-3', 'card-1', 'card-4']);
});

test('matchesCardFilters filters by label, member, search, and due date status', () => {
  const board = INITIAL_BOARDS[0];
  const card5 = board.cards['card-5']; // API, High Priority, marcus, 2026-12-08
  const card10 = board.cards['card-10']; // Planning, Research, priya, completed

  assert.equal(
    matchesCardFilters(card5, { ...DEFAULT_FILTERS, label: 'API' }),
    true
  );
  assert.equal(
    matchesCardFilters(card5, { ...DEFAULT_FILTERS, label: 'Design' }),
    false
  );
  assert.equal(
    matchesCardFilters(card5, { ...DEFAULT_FILTERS, memberId: 'marcus' }),
    true
  );
  assert.equal(
    matchesCardFilters(card5, { ...DEFAULT_FILTERS, dueFilter: 'due-soon' }),
    true
  );
  assert.equal(
    matchesCardFilters(card10, { ...DEFAULT_FILTERS, dueFilter: 'completed' }),
    true
  );
  assert.equal(getDueStatus('2026-12-08', false, '2026-12-07'), 'due-soon');
  assert.equal(getDueStatus('2026-12-03', true, '2026-12-07'), 'completed');
});

test('buildSortedTableRows sorts by dueDate and list stage cleanly', () => {
  const board = INITIAL_BOARDS[0];
  const byDueAsc = buildSortedTableRows(board, DEFAULT_FILTERS, 'dueDate', 'asc');
  assert.equal(byDueAsc.length, 12);
  assert.equal(byDueAsc[0].card.dueDate, '2026-12-03');
  assert.equal(byDueAsc[byDueAsc.length - 1].card.dueDate, '2026-12-23');

  const byListDesc = buildSortedTableRows(board, DEFAULT_FILTERS, 'list', 'desc');
  assert.equal(byListDesc[0].listTitle, 'Done');
  assert.equal(byListDesc[byListDesc.length - 1].listTitle, 'Backlog');
});

test('buildDecember2026Grid constructs 35-day grid starting Nov 29 with Dec 7 inside month', () => {
  const grid = buildDecember2026Grid();
  assert.equal(grid.length, 35);
  assert.equal(grid[0].dateISO, '2026-11-29');
  assert.equal(grid[0].inCurrentMonth, false);
  const dec7 = grid.find((cell) => cell.dateISO === '2026-12-07');
  assert.ok(dec7);
  assert.equal(dec7.dayOfMonth, 7);
  assert.equal(dec7.inCurrentMonth, true);
});
