import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoreHorizontal, Plus, X } from 'lucide-react';
import { Board, BoardFilters, Member, TaskCard } from '../types/kanban';
import { getWipBadgeState, matchesCardFilters } from '../utils/boardLogic';
import { KanbanCard, KanbanCardContent } from './KanbanCard';

interface KanbanBoardViewProps {
  board: Board;
  filters: BoardFilters;
  membersById: Record<string, Member>;
  onOpenCard: (cardId: string) => void;
  onAddCard: (listId: string, title: string) => void;
  onAddList: (title: string) => void;
  onMoveCard: (
    cardId: string,
    sourceListId: string,
    targetListId: string,
    targetIndex?: number
  ) => void;
  onUpdateWipLimit: (listId: string, wipLimit: number | undefined) => void;
}

interface DragState {
  cardId: string;
  sourceListId: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  isActive: boolean;
  targetListId: string;
  targetIndex: number;
}

export const KanbanBoardView: React.FC<KanbanBoardViewProps> = ({
  board,
  filters,
  membersById,
  onOpenCard,
  onAddCard,
  onAddList,
  onMoveCard,
  onUpdateWipLimit,
}) => {
  const [addingListId, setAddingListId] = useState<string | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [addingNewList, setAddingNewList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [menuListId, setMenuListId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const listRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const suppressClickRef = useRef(false);

  const computeDropTarget = useCallback(
    (clientX: number, clientY: number, fallbackListId: string) => {
      let matchedListId = fallbackListId;
      for (const list of board.lists) {
        const el = listRefs.current[list.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left - 12 &&
          clientX <= rect.right + 12 &&
          clientY >= rect.top - 40 &&
          clientY <= rect.bottom + 80
        ) {
          matchedListId = list.id;
          break;
        }
      }

      const targetList = board.lists.find((l) => l.id === matchedListId);
      if (!targetList) return { listId: fallbackListId, index: 0 };

      const visibleCardIds = targetList.cardIds.filter((id) => {
        const card = board.cards[id];
        return card && matchesCardFilters(card, filters);
      });

      let targetIndex = visibleCardIds.length;
      for (let i = 0; i < visibleCardIds.length; i++) {
        const cardEl = cardRefs.current[visibleCardIds[i]];
        if (!cardEl) continue;
        const rect = cardEl.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (clientY < midY) {
          targetIndex = i;
          break;
        }
      }

      return { listId: matchedListId, index: targetIndex };
    },
    [board.lists, board.cards, filters]
  );

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const movedEnough = dragState.isActive || Math.hypot(dx, dy) >= 6;

      if (!movedEnough) return;
      suppressClickRef.current = true;

      const dropTarget = computeDropTarget(
        e.clientX,
        e.clientY,
        dragState.sourceListId
      );

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              isActive: true,
              currentX: e.clientX,
              currentY: e.clientY,
              targetListId: dropTarget.listId,
              targetIndex: dropTarget.index,
            }
          : null
      );
    };

    const handlePointerUp = () => {
      if (dragState.isActive) {
        onMoveCard(
          dragState.cardId,
          dragState.sourceListId,
          dragState.targetListId,
          dragState.targetIndex
        );
      }
      setDragState(null);
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, computeDropTarget, onMoveCard]);

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    cardId: string,
    listId: string
  ) => {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const list = board.lists.find((l) => l.id === listId);
    const currentIndex = list ? list.cardIds.indexOf(cardId) : 0;

    setDragState({
      cardId,
      sourceListId: listId,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      isActive: false,
      targetListId: listId,
      targetIndex: Math.max(0, currentIndex),
    });
  };

  const handleSubmitCard = (listId: string) => {
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    onAddCard(listId, trimmed);
    setNewCardTitle('');
    setAddingListId(null);
  };

  const handleSubmitList = () => {
    const trimmed = newListTitle.trim();
    if (!trimmed) return;
    onAddList(trimmed);
    setNewListTitle('');
    setAddingNewList(false);
  };

  const draggedCard: TaskCard | undefined =
    dragState && dragState.isActive ? board.cards[dragState.cardId] : undefined;

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden tv-scrollbar p-4 sm:p-6">
      <div className="inline-flex items-start gap-4 h-full min-h-[520px]">
        {board.lists.map((list) => {
          const visibleCards = list.cardIds
            .map((id) => board.cards[id])
            .filter((card): card is TaskCard => Boolean(card && matchesCardFilters(card, filters)));

          const wip = getWipBadgeState(list);
          const isDropColumn =
            dragState?.isActive && dragState.targetListId === list.id;

          return (
            <section
              key={list.id}
              ref={(el) => {
                listRefs.current[list.id] = el as HTMLDivElement | null;
              }}
              aria-label={`${list.title} column`}
              className="w-[288px] shrink-0 max-h-full flex flex-col rounded-2xl bg-[#EBEEF4] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] p-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between gap-2 px-1 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="font-display font-semibold text-[14px] text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    {list.title}
                  </h3>
                  <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11.5px] font-semibold tabular-nums bg-white/80 dark:bg-[#111827] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#273549]">
                    {visibleCards.length}
                  </span>

                  {wip && (
                    <span
                      title="Work-in-progress limit"
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums border ${
                        wip.isOverLimit
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
                          : wip.isAtLimit
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                          : 'bg-indigo-50 text-[#4F46E5] border-indigo-200/80 dark:bg-indigo-500/15 dark:text-[#818CF8] dark:border-indigo-500/30'
                      }`}
                    >
                      {wip.label}
                    </span>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    aria-label={`${list.title} options`}
                    onClick={() =>
                      setMenuListId(menuListId === list.id ? null : list.id)
                    }
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-white/70 dark:hover:bg-[#111827] transition-colors"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {menuListId === list.id && (
                    <div className="absolute right-0 mt-1 w-48 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl py-1.5 z-30">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingListId(list.id);
                          setMenuListId(null);
                        }}
                        className="w-full px-3 py-1.5 text-left text-[12.5px] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      >
                        Add a card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateWipLimit(
                            list.id,
                            list.wipLimit ? undefined : 4
                          );
                          setMenuListId(null);
                        }}
                        className="w-full px-3 py-1.5 text-left text-[12.5px] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      >
                        {list.wipLimit ? 'Remove WIP limit' : 'Set WIP limit (4)'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Scrollable Cards Stack */}
              <div className="flex-1 overflow-y-auto tv-scrollbar space-y-2.5 pr-0.5">
                {visibleCards.map((card, index) => {
                  const isBeingDragged =
                    dragState?.isActive && dragState.cardId === card.id;
                  const showPlaceholderBefore =
                    isDropColumn && dragState.targetIndex === index;

                  return (
                    <React.Fragment key={card.id}>
                      {showPlaceholderBefore && (
                        <div className="h-24 rounded-xl border-2 border-dashed border-[#4F46E5] dark:border-[#818CF8] bg-indigo-50/50 dark:bg-indigo-500/10 transition-all" />
                      )}
                      <div
                        ref={(el) => {
                          cardRefs.current[card.id] = el;
                        }}
                      >
                        <KanbanCard
                          card={card}
                          assignee={membersById[card.assigneeId]}
                          isDragging={isBeingDragged}
                          onPointerDown={(e) =>
                            handleCardPointerDown(e, card.id, list.id)
                          }
                          onClick={() => {
                            if (suppressClickRef.current) return;
                            onOpenCard(card.id);
                          }}
                        />
                      </div>
                    </React.Fragment>
                  );
                })}

                {isDropColumn &&
                  dragState.targetIndex >= visibleCards.length && (
                    <div className="h-24 rounded-xl border-2 border-dashed border-[#4F46E5] dark:border-[#818CF8] bg-indigo-50/50 dark:bg-indigo-500/10 transition-all" />
                  )}

                {visibleCards.length === 0 && !isDropColumn && (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#273549] py-6 px-3 text-center text-[12px] text-[#475569] dark:text-[#94A3B8]">
                    No cards in {list.title}
                  </div>
                )}
              </div>

              {/* Inline "+ Add a card" */}
              <div className="pt-2.5 mt-1">
                {addingListId === list.id ? (
                  <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-2.5 space-y-2 shadow-xs">
                    <textarea
                      rows={2}
                      autoFocus
                      value={newCardTitle}
                      onChange={(e) => setNewCardTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitCard(list.id);
                        }
                        if (e.key === 'Escape') {
                          setAddingListId(null);
                          setNewCardTitle('');
                        }
                      }}
                      placeholder="Enter a title for this card..."
                      aria-label={`New card title in ${list.title}`}
                      className="w-full resize-none rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#475569]/70 dark:placeholder-[#94A3B8]/70 outline-none focus:border-[#4F46E5]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSubmitCard(list.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-medium transition-colors"
                      >
                        Add card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingListId(null);
                          setNewCardTitle('');
                        }}
                        aria-label="Cancel adding card"
                        className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingListId(list.id);
                      setNewCardTitle('');
                    }}
                    className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-white/75 dark:hover:bg-[#111827] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add a card</span>
                  </button>
                )}
              </div>
            </section>
          );
        })}

        {/* "+ Add another list" Ghost Button */}
        <div className="w-[288px] shrink-0">
          {addingNewList ? (
            <div className="rounded-2xl bg-[#EBEEF4] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] p-3 space-y-2.5">
              <input
                type="text"
                autoFocus
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmitList();
                  if (e.key === 'Escape') {
                    setAddingNewList(false);
                    setNewListTitle('');
                  }
                }}
                placeholder="Enter list title..."
                aria-label="New list title"
                className="w-full rounded-lg bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSubmitList}
                  className="px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-medium transition-colors"
                >
                  Add list
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingNewList(false);
                    setNewListTitle('');
                  }}
                  aria-label="Cancel adding list"
                  className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-white/60 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingNewList(true)}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#273549] bg-white/50 dark:bg-[#161F30]/50 hover:bg-white dark:hover:bg-[#161F30] text-[13.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add another list</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating 2-degree Tilted Drag Preview */}
      {dragState?.isActive && draggedCard && (
        <div
          style={{
            position: 'fixed',
            left: dragState.currentX - dragState.offsetX,
            top: dragState.currentY - dragState.offsetY,
            width: dragState.width,
            pointerEvents: 'none',
            zIndex: 60,
          }}
          className="rounded-xl bg-white dark:bg-[#111827] border border-[#4F46E5] dark:border-[#818CF8] p-3.5 rotate-2 scale-[1.02] shadow-[0_20px_40px_-12px_rgba(15,23,42,0.28)]"
        >
          <KanbanCardContent
            card={draggedCard}
            assignee={membersById[draggedCard.assigneeId]}
          />
        </div>
      )}
    </div>
  );
};
