import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  FolderPlus,
  Kanban,
  Plus,
  Trash2,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AutomationRule,
  Board,
  KanbanList,
  LabelId,
  Member,
  MemberRole,
  WorkspaceConfig,
} from '../types/kanban';
import { ALL_LABELS, LABEL_STYLES } from '../data/seedData';

interface QuickCreateModalProps {
  open: boolean;
  lists: KanbanList[];
  members: Member[];
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    listId: string;
    assigneeId: string;
    dueDate: string;
    labels: LabelId[];
  }) => void;
}

export const QuickCreateModal: React.FC<QuickCreateModalProps> = ({
  open,
  lists,
  members,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [listId, setListId] = useState(lists[0]?.id || '');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-12');
  const [selectedLabels, setSelectedLabels] = useState<LabelId[]>(['Planning']);

  useEffect(() => {
    if (!open) return;
    if (lists.length > 0 && !lists.some((l) => l.id === listId)) {
      setListId(lists[0].id);
    } else if (lists.length === 0 && listId !== '') {
      setListId('');
    }
    if (assigneeId && !members.some((m) => m.id === assigneeId)) {
      setAssigneeId('');
    }
  }, [open, lists, listId, members, assigneeId]);

  const toggleLabel = (lbl: LabelId) => {
    setSelectedLabels((prev) =>
      prev.includes(lbl) ? prev.filter((l) => l !== lbl) : [...prev, lbl]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      listId: listId || lists[0]?.id || '',
      assigneeId,
      dueDate,
      labels: selectedLabels,
    });
    setTitle('');
    setAssigneeId('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick create card"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                Create Task Card
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick create"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="qc-title"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Card Title
                </label>
                <input
                  id="qc-title"
                  type="text"
                  autoFocus
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task card title"
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qc-list"
                    className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    List
                  </label>
                  <select
                    id="qc-list"
                    value={listId}
                    onChange={(e) => setListId(e.target.value)}
                    className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    {lists.length === 0 ? (
                      <option value="">To Do (auto-created)</option>
                    ) : (
                      lists.map((lst) => (
                        <option key={lst.id} value={lst.id}>
                          {lst.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qc-member"
                    className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    Assignee
                  </label>
                  <select
                    id="qc-member"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="qc-due"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Due Date
                </label>
                <input
                  id="qc-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9]"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  Labels
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_LABELS.map((lbl) => {
                    const active = selectedLabels.includes(lbl);
                    const st = LABEL_STYLES[lbl];
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => toggleLabel(lbl)}
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-all ${
                          active
                            ? `${st.bg} ${st.text} ${st.border} ring-1 ring-[#4F46E5]`
                            : 'bg-slate-100 dark:bg-[#161F30] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-[#273549]'
                        }`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Card</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
  onInvite: (name: string, email: string, role: MemberRole) => void;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  open,
  onClose,
  onInvite,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('Editor');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onInvite(name.trim(), email.trim(), role);
    setName('');
    setEmail('');
    setRole('Editor');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invite collaborator"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                Invite Collaborator
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close invite modal"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="inv-name"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Full Name
                </label>
                <input
                  id="inv-name"
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="inv-email"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Work Email
                </label>
                <input
                  id="inv-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="inv-role"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Workspace Role
                </label>
                <select
                  id="inv-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as MemberRole)}
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="Editor">Editor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Send Invite</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface AutomationModalProps {
  open: boolean;
  rules: AutomationRule[];
  onClose: () => void;
  onToggleRule: (ruleId: string) => void;
}

export const AutomationModal: React.FC<AutomationModalProps> = ({
  open,
  rules,
  onClose,
  onToggleRule,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Board automation rules"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-4.5 h-4.5 text-amber-500" />
                <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                  Board Automation Rules
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close automation rules"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {rule.name}
                    </div>
                    <div className="text-[12px] text-[#475569] dark:text-[#94A3B8]">
                      {rule.trigger} → {rule.action}
                    </div>
                    <div className="text-[11px] text-[#4F46E5] dark:text-[#818CF8] font-medium tabular-nums">
                      {rule.runsCount} runs this month
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.enabled}
                    aria-label={`Toggle ${rule.name}`}
                    onClick={() => onToggleRule(rule.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      rule.enabled
                        ? 'bg-[#4F46E5]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        rule.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface CreateBoardModalProps {
  open: boolean;
  onClose: () => void;
  onCreateBoard: (payload: {
    title: string;
    visibility: Board['visibility'];
    template: 'blank' | 'kanban';
  }) => void;
}

export const CreateBoardModal: React.FC<CreateBoardModalProps> = ({
  open,
  onClose,
  onCreateBoard,
}) => {
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<Board['visibility']>('Team Visible');
  const [template, setTemplate] = useState<'blank' | 'kanban'>('kanban');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreateBoard({
      title: trimmed,
      visibility,
      template,
    });
    setTitle('');
    setVisibility('Team Visible');
    setTemplate('kanban');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new board"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Kanban className="w-4.5 h-4.5 text-[#4F46E5] dark:text-[#818CF8]" />
                <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                  Create New Board
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close create board modal"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="cb-title"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Board Title
                </label>
                <input
                  id="cb-title"
                  type="text"
                  autoFocus
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter board title"
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cb-visibility"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Visibility
                </label>
                <select
                  id="cb-visibility"
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(e.target.value as Board['visibility'])
                  }
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="Team Visible">Team Visible</option>
                  <option value="Workspace Private">Workspace Private</option>
                  <option value="Public Read-Only">Public Read-Only</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  Starting Lists
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTemplate('kanban')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      template === 'kanban'
                        ? 'bg-indigo-50/80 dark:bg-indigo-500/15 border-[#4F46E5] dark:border-[#818CF8]'
                        : 'bg-[#F4F6F9] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#273549]'
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Starter Columns
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      Backlog, In Progress, Done
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplate('blank')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      template === 'blank'
                        ? 'bg-indigo-50/80 dark:bg-indigo-500/15 border-[#4F46E5] dark:border-[#818CF8]'
                        : 'bg-[#F4F6F9] dark:bg-[#0B1120] border-[#E2E8F0] dark:border-[#273549]'
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Empty Board
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                      Build lists from scratch
                    </div>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Board</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface WorkspaceModalProps {
  open: boolean;
  editingWorkspace: WorkspaceConfig | null;
  onClose: () => void;
  onSaveWorkspace: (payload: {
    name: string;
    defaultVisibility: WorkspaceConfig['defaultVisibility'];
  }) => void;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  open,
  editingWorkspace,
  onClose,
  onSaveWorkspace,
}) => {
  const [name, setName] = useState('');
  const [visibility, setVisibility] =
    useState<WorkspaceConfig['defaultVisibility']>('Team Visible');

  useEffect(() => {
    if (!open) return;
    if (editingWorkspace) {
      setName(editingWorkspace.name);
      setVisibility(editingWorkspace.defaultVisibility);
    } else {
      setName('');
      setVisibility('Team Visible');
    }
  }, [open, editingWorkspace]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSaveWorkspace({ name: trimmed, defaultVisibility: visibility });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingWorkspace ? 'Edit workspace' : 'Create workspace'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-4.5 h-4.5 text-[#4F46E5] dark:text-[#818CF8]" />
                <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                  {editingWorkspace ? 'Edit Workspace' : 'Create Workspace'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close workspace modal"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="ws-modal-name"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Workspace Name
                </label>
                <input
                  id="ws-modal-name"
                  type="text"
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter workspace name"
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ws-modal-visibility"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Visibility
                </label>
                <select
                  id="ws-modal-visibility"
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(
                      e.target.value as WorkspaceConfig['defaultVisibility']
                    )
                  }
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  <option value="Team Visible">Team Visible</option>
                  <option value="Workspace Private">Workspace Private</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium"
                >
                  {editingWorkspace ? 'Save Workspace' : 'Create Workspace'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface DeleteWorkspaceModalProps {
  workspace: WorkspaceConfig | null;
  onClose: () => void;
  onConfirmDelete: (workspaceId: string) => void;
}

export const DeleteWorkspaceModal: React.FC<DeleteWorkspaceModalProps> = ({
  workspace,
  onClose,
  onConfirmDelete,
}) => {
  return (
    <AnimatePresence>
      {workspace && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete workspace"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl p-5 z-10 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-5 h-5" />
                <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                  Delete {workspace.name}?
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close delete workspace dialog"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              This will permanently remove <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{workspace.name}</span> and all boards inside it. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmDelete(workspace.id);
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-medium"
              >
                Delete Workspace
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface DeleteAccountModalProps {
  open: boolean;
  userEmail: string;
  isDeleting: boolean;
  needsReauth: boolean;
  usesGoogleAuth: boolean;
  errorMessage: string;
  onClose: () => void;
  onConfirmDelete: () => void;
  onReauthWithGoogle: () => void;
  onReauthWithPassword: (password: string) => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  open,
  userEmail,
  isDeleting,
  needsReauth,
  usesGoogleAuth,
  errorMessage,
  onClose,
  onConfirmDelete,
  onReauthWithGoogle,
  onReauthWithPassword,
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [reauthPassword, setReauthPassword] = useState('');

  useEffect(() => {
    if (!open) {
      setConfirmText('');
      setReauthPassword('');
    }
  }, [open]);

  const canConfirm = confirmText.trim().toUpperCase() === 'DELETE' && !isDeleting;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete entire account"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isDeleting && onClose()}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-rose-200 dark:border-rose-500/40 shadow-2xl p-5 z-10 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h2 className="font-display font-bold text-[17px] text-[#0F172A] dark:text-[#F1F5F9]">
                  Delete Entire Account
                </h2>
              </div>
              <button
                type="button"
                disabled={isDeleting}
                onClick={onClose}
                aria-label="Close delete account modal"
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              This permanently deletes <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{userEmail}</span> along with all workspaces, boards, cards, and synced data. This cannot be undone.
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[12.5px] font-medium text-rose-700 dark:text-rose-300"
              >
                {errorMessage}
              </div>
            )}

            {needsReauth ? (
              <div className="space-y-3 pt-1">
                <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                  For security, please verify your identity before deleting your account.
                </p>
                {usesGoogleAuth ? (
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={onReauthWithGoogle}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors disabled:opacity-60"
                  >
                    {isDeleting ? 'Verifying & Deleting...' : 'Verify with Google & Delete Account'}
                  </button>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (reauthPassword) onReauthWithPassword(reauthPassword);
                    }}
                    className="space-y-3"
                  >
                    <input
                      type="password"
                      required
                      value={reauthPassword}
                      onChange={(e) => setReauthPassword(e.target.value)}
                      placeholder="Enter your current password"
                      className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={onClose}
                        className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!reauthPassword || isDeleting}
                        className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold disabled:opacity-60"
                      >
                        {isDeleting ? 'Deleting...' : 'Verify & Delete'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (canConfirm) onConfirmDelete();
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="delete-account-confirm"
                    className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    Type <span className="font-bold">DELETE</span> to confirm
                  </label>
                  <input
                    id="delete-account-confirm"
                    type="text"
                    autoFocus
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                    className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!canConfirm}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold disabled:opacity-50"
                  >
                    {isDeleting ? 'Deleting...' : 'Permanently Delete Account'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
