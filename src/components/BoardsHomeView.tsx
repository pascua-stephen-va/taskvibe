import React from 'react';
import { FolderPlus, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { Board, Member, WorkspaceConfig } from '../types/kanban';
import { Avatar } from './Avatar';

interface BoardsHomeViewProps {
  workspaces: WorkspaceConfig[];
  workspaceFilterId: string | 'all';
  boardsByWorkspace: Record<string, Board[]>;
  membersById: Record<string, Member>;
  membersCount: number;
  onOpenBoard: (workspaceId: string, boardId: string) => void;
  onToggleStarBoard: (workspaceId: string, boardId: string) => void;
  onOpenCreateBoard: (workspaceId: string) => void;
  onOpenCreateWorkspace: () => void;
  onOpenEditWorkspace: (workspace: WorkspaceConfig) => void;
  onRequestDeleteWorkspace: (workspace: WorkspaceConfig) => void;
}

const WORKSPACE_BADGE_COLORS = [
  'bg-[#4F46E5] dark:bg-[#818CF8] text-white dark:text-[#0F172A]',
  'bg-[#0D9488] text-white',
  'bg-[#7C3AED] text-white',
  'bg-[#0284C7] text-white',
];

const BOARD_DOT_COLORS = [
  'bg-[#4F46E5] dark:bg-[#818CF8]',
  'bg-[#0D9488]',
  'bg-[#7C3AED]',
  'bg-[#0284C7]',
];

function getActiveCardCount(board: Board): number {
  return Object.values(board.cards).filter((c) => !c.archived).length;
}

function getAssignedBoardMembers(
  board: Board,
  membersById: Record<string, Member>
): Member[] {
  const seen = new Set<string>();
  const assigned: Member[] = [];
  Object.values(board.cards).forEach((card) => {
    if (card.archived || !card.assigneeId || seen.has(card.assigneeId)) return;
    const member = membersById[card.assigneeId];
    if (member) {
      seen.add(card.assigneeId);
      assigned.push(member);
    }
  });
  return assigned.slice(0, 4);
}

export const BoardsHomeView: React.FC<BoardsHomeViewProps> = ({
  workspaces,
  workspaceFilterId,
  boardsByWorkspace,
  membersById,
  membersCount,
  onOpenBoard,
  onToggleStarBoard,
  onOpenCreateBoard,
  onOpenCreateWorkspace,
  onOpenEditWorkspace,
  onRequestDeleteWorkspace,
}) => {
  const activeWorkspaces = workspaces.filter((w) => !w.archived);
  const visibleWorkspaces =
    workspaceFilterId === 'all'
      ? activeWorkspaces
      : activeWorkspaces.filter((w) => w.id === workspaceFilterId);

  const starredEntries = activeWorkspaces.flatMap((ws) =>
    (boardsByWorkspace[ws.id] || [])
      .filter((b) => b.starred)
      .map((board) => ({ workspace: ws, board }))
  );

  return (
    <div className="flex-1 overflow-y-auto tv-scrollbar">
      <div className="p-4 sm:p-6 max-w-6xl w-full mx-auto flex flex-col gap-6 pb-10">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-display font-bold text-[22px] leading-tight tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Boards &amp; Workspaces
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94A3B8]">
              Organize team boards, switch workspaces, or create a new workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateWorkspace}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#6366F1] text-white dark:text-[#0F172A] text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" />
            <span>New Workspace</span>
          </button>
        </div>

        {/* Starred Boards Section */}
        <section aria-label="Starred boards" className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Star className="w-4.5 h-4.5 fill-amber-500 text-amber-500 shrink-0" />
            <h2 className="font-display font-bold text-[18px] tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Starred Boards
            </h2>
          </div>

          {starredEntries.length === 0 ? (
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] px-4 py-4 text-[13px] text-[#475569] dark:text-[#94A3B8]">
              No starred boards yet. Star any board to keep quick access here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {starredEntries.map(({ workspace, board }, idx) => {
                const cardCount = getActiveCardCount(board);
                const assignedMembers = getAssignedBoardMembers(board, membersById);
                const dotColor = BOARD_DOT_COLORS[idx % BOARD_DOT_COLORS.length];

                return (
                  <article
                    key={`starred-${workspace.id}-${board.id}`}
                    className="h-full p-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xs hover:border-[#4F46E5] dark:hover:border-[#818CF8] transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenBoard(workspace.id, board.id)}
                        className="flex items-center gap-2 text-left min-w-0 flex-1 group"
                      >
                        <span
                          className={`w-3 h-3 rounded-xs shrink-0 ${dotColor}`}
                          aria-hidden="true"
                        />
                        <h3 className="font-display font-semibold text-[15px] text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors truncate">
                          {board.title}
                        </h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStarBoard(workspace.id, board.id)}
                        aria-label={`Unstar board ${board.title}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                      >
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenBoard(workspace.id, board.id)}
                      className="flex items-center justify-between gap-2 text-left w-full"
                    >
                      <span className="text-[13px] text-[#475569] dark:text-[#94A3B8] tabular-nums truncate">
                        {cardCount} {cardCount === 1 ? 'card' : 'cards'} • {workspace.name}
                      </span>
                      {assignedMembers.length > 0 && (
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {assignedMembers.map((member) => (
                            <Avatar
                              key={member.id}
                              member={member}
                              size="xs"
                              className="ring-2 ring-white dark:ring-[#111827]"
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Workspace Blocks */}
        {visibleWorkspaces.length === 0 ? (
          <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-8 text-center space-y-3">
            <h2 className="font-display font-semibold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
              No active workspaces
            </h2>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
              Create a new workspace to organize your boards and workflows.
            </p>
            <button
              type="button"
              onClick={onOpenCreateWorkspace}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Workspace</span>
            </button>
          </section>
        ) : (
          <div className="flex flex-col gap-5">
            {visibleWorkspaces.map((ws, wsIdx) => {
              const wsBoards = boardsByWorkspace[ws.id] || [];
              const badgeColor =
                WORKSPACE_BADGE_COLORS[wsIdx % WORKSPACE_BADGE_COLORS.length];
              const wsInitial = ws.name.trim().charAt(0).toUpperCase() || 'W';

              return (
                <section
                  key={ws.id}
                  aria-label={`Workspace ${ws.name}`}
                  className="p-5 sm:p-6 rounded-2xl bg-[#EBEEF4]/60 dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] flex flex-col gap-5"
                >
                  {/* Workspace Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-[15px] shrink-0 ${badgeColor}`}
                        aria-hidden="true"
                      >
                        {wsInitial}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display font-bold text-[18px] tracking-tight text-[#0F172A] dark:text-[#F1F5F9] truncate">
                            {ws.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#273549] text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] whitespace-nowrap">
                            {ws.defaultVisibility}
                          </span>
                        </div>
                        <span className="text-[13px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
                          {wsBoards.length} {wsBoards.length === 1 ? 'board' : 'boards'} •{' '}
                          {membersCount} {membersCount === 1 ? 'member' : 'members'}
                        </span>
                      </div>
                    </div>

                    {/* Workspace Management Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditWorkspace(ws)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#EBEEF4] dark:hover:bg-[#273549] text-[12px] font-medium transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit Workspace</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteWorkspace(ws)}
                        aria-label={`Delete workspace ${ws.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2] hover:opacity-90 text-[12px] font-medium transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Workspace Boards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
                    {wsBoards.map((board) => {
                      const cardCount = getActiveCardCount(board);
                      return (
                        <article
                          key={board.id}
                          className="h-full p-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] hover:border-[#4F46E5] dark:hover:border-[#818CF8] transition-colors flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenBoard(ws.id, board.id)}
                              className="text-left flex-1 min-w-0 font-display font-semibold text-[14px] text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#4F46E5] dark:hover:text-[#818CF8] transition-colors truncate"
                            >
                              {board.title}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleStarBoard(ws.id, board.id)}
                              aria-label={
                                board.starred
                                  ? `Unstar board ${board.title}`
                                  : `Star board ${board.title}`
                              }
                              className="inline-flex items-center justify-center w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  board.starred
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-[#64748B] dark:text-[#94A3B8]'
                                }`}
                              />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenBoard(ws.id, board.id)}
                            className="text-left text-[12px] font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums"
                          >
                            {cardCount} {cardCount === 1 ? 'card' : 'cards'}
                          </button>
                        </article>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => onOpenCreateBoard(ws.id)}
                      className="h-full min-h-24 p-4 rounded-xl border-2 border-dashed border-[#CBD5E1] dark:border-[#273549] hover:border-[#4F46E5] dark:hover:border-[#818CF8] text-[#475569] dark:text-[#94A3B8] hover:text-[#4F46E5] dark:hover:text-[#818CF8] flex items-center justify-center gap-1.5 text-[12.5px] font-medium transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create new board</span>
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
