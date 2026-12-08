import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Columns3,
  Kanban,
  LayoutGrid,
  Plus,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { Board, BoardViewMode } from '../types/kanban';

interface TutorialPhaseProps {
  open: boolean;
  boards: Board[];
  activeBoard: Board | null;
  onDismiss: () => void;
  onComplete: () => void;
  onOpenCreateBoard: () => void;
  onAddStarterLists: () => void;
  onOpenQuickCreate: () => void;
  onSwitchView: (view: BoardViewMode) => void;
  onOpenCommandPalette: () => void;
}

interface TutorialStepDef {
  id: number;
  shortLabel: string;
  title: string;
  description: string;
  tip: string;
  completed: boolean;
}

export const TutorialPhase: React.FC<TutorialPhaseProps> = ({
  open,
  boards,
  activeBoard,
  onDismiss,
  onComplete,
  onOpenCreateBoard,
  onAddStarterLists,
  onOpenQuickCreate,
  onSwitchView,
  onOpenCommandPalette,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  const hasBoard = boards.length > 0;
  const hasLists = Boolean(activeBoard && activeBoard.lists.length > 0);
  const hasCards = Boolean(
    activeBoard &&
      Object.values(activeBoard.cards).some((card) => !card.archived)
  );

  // Auto-advance naturally as user performs actions during the tutorial
  useEffect(() => {
    if (!open) return;
    if (!hasBoard && stepIndex > 0) {
      return;
    }
    if (hasBoard && stepIndex === 0) {
      setStepIndex(hasLists ? (hasCards ? 3 : 2) : 1);
    } else if (hasLists && stepIndex === 1) {
      setStepIndex(hasCards ? 3 : 2);
    } else if (hasCards && stepIndex === 2) {
      setStepIndex(3);
    }
  }, [open, hasBoard, hasLists, hasCards, stepIndex]);

  if (!open) return null;

  const steps: TutorialStepDef[] = [
    {
      id: 1,
      shortLabel: 'Create Board',
      title: '01. Create your first board',
      description:
        'Boards hold all lists and task cards for a project, sprint, or product launch. Start from scratch or pick Starter Columns (Backlog, In Progress, Done).',
      tip: 'Use "Create a Board" here or the + icon beside Boards in the left sidebar.',
      completed: hasBoard,
    },
    {
      id: 2,
      shortLabel: 'Add Lists',
      title: '02. Organize workflow stages with lists',
      description:
        'Lists represent each stage of work from left to right. You can add custom columns or set Work-in-Progress (WIP) limits from any list menu.',
      tip: 'Click "+ Add another list" on the board canvas or load starter columns in one click.',
      completed: hasLists,
    },
    {
      id: 3,
      shortLabel: 'Add & Move Cards',
      title: '03. Create task cards and drag across columns',
      description:
        'Add cards inside any list or with the top bar New Card button. Click a card to edit checklists, labels, and due dates, or drag cards between lists.',
      tip: 'Moving a card into Done automatically marks the task complete.',
      completed: hasCards,
    },
    {
      id: 4,
      shortLabel: 'Views & Search',
      title: '04. Switch views and jump anywhere with ⌘K',
      description:
        'Inspect the same board as Kanban columns, a sortable Table grid, or a December 2026 Calendar. Press ⌘K (or Ctrl+K) anytime to search cards or run commands.',
      tip: 'You can reopen this tutorial anytime from Board Tutorial in the sidebar.',
      completed: false,
    },
  ];

  const currentStep = steps[stepIndex] || steps[0];
  const completedCount = [hasBoard, hasLists, hasCards].filter(Boolean).length;

  return (
    <section
      aria-label="Workspace onboarding tutorial"
      data-testid="tutorial-phase"
      className="mx-4 sm:mx-6 mt-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-4 sm:p-5 shrink-0"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#E2E8F0] dark:border-[#273549]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#4F46E5] dark:text-[#818CF8] tabular-nums">
            <span className="whitespace-nowrap">Workspace Tutorial</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Step {stepIndex + 1} of {steps.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{completedCount}/3 setup tasks done</span>
          </div>
          <h2 className="font-display font-bold text-[17px] sm:text-[18px] text-[#0F172A] dark:text-[#F1F5F9]">
            {currentStep.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close tutorial"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <X className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Skip tutorial</span>
        </button>
      </div>

      {/* Interactive Step Selector Strip */}
      <div
        role="tablist"
        aria-label="Tutorial steps"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 py-3.5"
      >
        {steps.map((step, idx) => {
          const isCurrent = idx === stepIndex;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setStepIndex(idx)}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                isCurrent
                  ? 'bg-indigo-50/80 dark:bg-indigo-500/15 border-[#4F46E5] dark:border-[#818CF8] text-[#0F172A] dark:text-[#F1F5F9]'
                  : 'bg-[#F4F6F9] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#273549] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <span className="truncate tabular-nums">
                {step.id}. {step.shortLabel}
              </span>
              {step.completed && (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-label={`${step.shortLabel} completed`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Current Step Body + Live Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[13.5px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
            {currentStep.description}
          </p>
          <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
            {currentStep.tip}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Context-specific live interactive button */}
          {stepIndex === 0 && (
            <button
              type="button"
              onClick={onOpenCreateBoard}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{hasBoard ? 'Create Another Board' : 'Create a Board'}</span>
            </button>
          )}

          {stepIndex === 1 && (
            <>
              {!hasBoard ? (
                <button
                  type="button"
                  onClick={onOpenCreateBoard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Board First</span>
                </button>
              ) : (
                !hasLists && (
                  <button
                    type="button"
                    onClick={onAddStarterLists}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <Columns3 className="w-4 h-4" />
                    <span>Add Starter Columns</span>
                  </button>
                )
              )}
            </>
          )}

          {stepIndex === 2 && (
            <button
              type="button"
              onClick={hasBoard ? onOpenQuickCreate : onOpenCreateBoard}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{hasBoard ? 'Add a Task Card' : 'Create Board First'}</span>
            </button>
          )}

          {stepIndex === 3 && (
            <>
              <button
                type="button"
                onClick={() => onSwitchView('table')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] text-[12.5px] font-medium hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Try Table View</span>
              </button>
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] text-[12.5px] font-medium hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Open ⌘K Search</span>
              </button>
            </>
          )}

          {/* Step Navigation */}
          <div className="flex items-center gap-1.5 ml-1">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#273549] text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            {stepIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(steps.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#273549] text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onComplete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finish Tutorial</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface EmptyBoardsStateProps {
  workspaceName: string;
  tutorialOpen: boolean;
  onOpenCreateBoard: () => void;
  onOpenTutorial: () => void;
}

export const EmptyBoardsState: React.FC<EmptyBoardsStateProps> = ({
  workspaceName,
  tutorialOpen,
  onOpenCreateBoard,
  onOpenTutorial,
}) => {
  return (
    <div
      data-testid="empty-boards-state"
      className="flex-1 overflow-y-auto tv-scrollbar p-4 sm:p-6 flex items-center justify-center"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-6 sm:p-8 text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 flex items-center justify-center text-[#4F46E5] dark:text-[#818CF8]">
          <Kanban className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display font-bold text-[22px] text-[#0F172A] dark:text-[#F1F5F9]">
            No boards in {workspaceName} yet
          </h1>
          <p className="text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
            Your workspace starts completely clean. Create your first board to
            add lists, track task cards, and switch across Board, Table, and
            Calendar views.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenCreateBoard}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create your first board</span>
          </button>

          {!tutorialOpen && (
            <button
              type="button"
              onClick={onOpenTutorial}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] text-[13.5px] font-medium hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8]" />
              <span>Start Tutorial</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
