import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowRightLeft,
  Bold,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  FileText,
  Italic,
  List,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  SlidersHorizontal,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  IntegrationItem,
  KanbanList,
  LabelId,
  Member,
  TaskCard,
} from '../types/kanban';
import { ALL_LABELS, LABEL_STYLES } from '../data/seedData';
import {
  formatShortDueDate,
  getChecklistStats,
  getDueStatus,
} from '../utils/boardLogic';
import { Avatar } from './Avatar';

interface CardDetailModalProps {
  card: TaskCard | null;
  listTitle: string;
  listId: string;
  lists: KanbanList[];
  members: Member[];
  membersById: Record<string, Member>;
  currentUser: Member;
  integrations: IntegrationItem[];
  onClose: () => void;
  onUpdateCard: (cardId: string, updater: (prev: TaskCard) => TaskCard) => void;
  onMoveCard: (cardId: string, sourceListId: string, targetListId: string) => void;
  onCopyCard: (cardId: string, listId: string) => void;
  onArchiveCard: (cardId: string) => void;
}

type SidebarTool =
  | null
  | 'members'
  | 'labels'
  | 'dueDate'
  | 'attachment'
  | 'customField'
  | 'move';

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  listTitle,
  listId,
  lists,
  members,
  membersById,
  currentUser,
  integrations,
  onClose,
  onUpdateCard,
  onMoveCard,
  onCopyCard,
  onArchiveCard,
}) => {
  const [titleDraft, setTitleDraft] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [newCheckItem, setNewCheckItem] = useState('');
  const [addingCheckItem, setAddingCheckItem] = useState(false);
  const [commentDraft, setCommentDraft] = useState('');
  const [activeTool, setActiveTool] = useState<SidebarTool>(null);
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [customFieldName, setCustomFieldName] = useState('');
  const [customFieldValue, setCustomFieldValue] = useState('');

  const checkInputRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (card) {
      setTitleDraft(card.title);
      setDescDraft(card.description);
      setEditingTitle(false);
      setEditingDesc(false);
      setActiveTool(null);
      setAddingCheckItem(false);
      setNewCheckItem('');
      setCommentDraft('');
    }
  }, [card?.id]);

  useEffect(() => {
    if (!card) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [card, onClose]);

  if (!card) return null;

  const checklist = getChecklistStats(card.checklist);
  const dueStatus = getDueStatus(card.dueDate, card.completed);
  const assignee = membersById[card.assigneeId];

  const saveTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== card.title) {
      onUpdateCard(card.id, (prev) => ({ ...prev, title: trimmed }));
    } else {
      setTitleDraft(card.title);
    }
    setEditingTitle(false);
  };

  const saveDescription = () => {
    onUpdateCard(card.id, (prev) => ({ ...prev, description: descDraft.trim() }));
    setEditingDesc(false);
  };

  const applyFormatSnippet = (token: string) => {
    const el = descRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = descDraft.slice(start, end) || 'text';
    const next =
      token === 'bullet'
        ? `${descDraft.slice(0, start)}\n• ${selected}${descDraft.slice(end)}`
        : `${descDraft.slice(0, start)}${token}${selected}${token}${descDraft.slice(end)}`;
    setDescDraft(next);
  };

  const handleToggleChecklistItem = (itemId: string) => {
    onUpdateCard(card.id, (prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleAddChecklistItem = () => {
    const trimmed = newCheckItem.trim();
    if (!trimmed) return;
    onUpdateCard(card.id, (prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: `chk-${Date.now()}`, text: trimmed, completed: false },
      ],
    }));
    setNewCheckItem('');
    setAddingCheckItem(false);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;
    onUpdateCard(card.id, (prev) => ({
      ...prev,
      comments: [
        {
          id: `cm-${Date.now()}`,
          authorId: currentUser.id,
          text: trimmed,
          createdAt: 'Just now',
        },
        ...prev.comments,
      ],
    }));
    setCommentDraft('');
  };

  const handleToggleLabel = (label: LabelId) => {
    onUpdateCard(card.id, (prev) => {
      const exists = prev.labels.includes(label);
      return {
        ...prev,
        labels: exists
          ? prev.labels.filter((l) => l !== label)
          : [...prev.labels, label],
      };
    });
  };

  const handleAddAttachment = () => {
    const name = newAttachmentName.trim() || `Launch_Asset_${card.attachments.length + 1}.pdf`;
    onUpdateCard(card.id, (prev) => ({
      ...prev,
      attachments: [
        ...prev.attachments,
        {
          id: `att-${Date.now()}`,
          name,
          size: '720 KB',
          type: name.split('.').pop()?.toUpperCase() || 'FILE',
        },
      ],
    }));
    setNewAttachmentName('');
    setActiveTool(null);
  };

  const handleAddCustomField = () => {
    const name = customFieldName.trim();
    const value = customFieldValue.trim();
    if (!name || !value) return;
    onUpdateCard(card.id, (prev) => ({
      ...prev,
      customFields: [
        ...prev.customFields,
        { id: `cf-${Date.now()}`, name, value },
      ],
    }));
    setCustomFieldName('');
    setCustomFieldValue('');
    setActiveTool(null);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Card details: ${card.title}`}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        {/* Dimmed Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        />

        {/* 760px Centered Overlay */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[760px] max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-2xl overflow-hidden z-10"
        >
          {/* Modal Top Header */}
          <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#E2E8F0] dark:border-[#273549] flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-[#EBEEF4] dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#273549]">
                  {listTitle}
                </span>
                {card.labels.map((lbl) => {
                  const st = LABEL_STYLES[lbl];
                  return (
                    <span
                      key={lbl}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border ${st.bg} ${st.text} ${st.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      <span>{lbl}</span>
                    </span>
                  );
                })}
              </div>

              {editingTitle ? (
                <input
                  type="text"
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={saveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTitle();
                    if (e.key === 'Escape') {
                      setTitleDraft(card.title);
                      setEditingTitle(false);
                    }
                  }}
                  aria-label="Edit card title"
                  className="w-full font-display font-bold text-[19px] px-2.5 py-1 -ml-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#4F46E5] text-[#0F172A] dark:text-[#F1F5F9] outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  title="Click to edit title"
                  className="font-display font-bold text-[19px] leading-snug text-[#0F172A] dark:text-[#F1F5F9] text-left hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-0.5 -ml-2 rounded-lg transition-colors"
                >
                  {card.title}
                </button>
              )}

              {/* Due date + Assignee quick meta row */}
              <div className="flex flex-wrap items-center gap-3 text-[12px] pt-0.5">
                {card.dueDate && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCard(card.id, (prev) => ({
                        ...prev,
                        completed: !prev.completed,
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium border tabular-nums transition-colors ${
                      dueStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                        : dueStatus === 'due-soon' || dueStatus === 'overdue'
                        ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                        : 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-[#161F30] dark:text-[#94A3B8] dark:border-[#273549]'
                    }`}
                  >
                    {dueStatus === 'completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>
                      Due {formatShortDueDate(card.dueDate)}
                      {card.completed ? ' · Completed' : ''}
                    </span>
                  </button>
                )}

                {assignee && (
                  <div className="inline-flex items-center gap-2 text-[#475569] dark:text-[#94A3B8]">
                    <Avatar member={assignee} size="xs" />
                    <span>Assigned to {assignee.name}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close card details"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Modal Body: Left Main (65%) + Right Action Sidebar (35%) */}
          <div className="flex-1 overflow-y-auto tv-scrollbar p-5 sm:p-6 flex flex-col md:flex-row gap-6">
            {/* Left Main Column (65%) */}
            <div className="md:w-[65%] space-y-6">
              {/* Description Editor */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    <FileText className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Description</span>
                  </h3>
                  {!editingDesc && (
                    <button
                      type="button"
                      onClick={() => setEditingDesc(true)}
                      className="text-[12px] font-medium text-[#4F46E5] dark:text-[#818CF8] hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {editingDesc ? (
                  <div className="rounded-xl border border-[#4F46E5] dark:border-[#818CF8] bg-[#F4F6F9] dark:bg-[#0B1120] overflow-hidden">
                    <div className="flex items-center gap-1 px-2.5 py-1.5 border-b border-[#E2E8F0] dark:border-[#273549] bg-white/60 dark:bg-[#161F30]">
                      <button
                        type="button"
                        onClick={() => applyFormatSnippet('**')}
                        aria-label="Bold text"
                        className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-[#475569] dark:text-[#94A3B8]"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyFormatSnippet('_')}
                        aria-label="Italic text"
                        className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-[#475569] dark:text-[#94A3B8]"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => applyFormatSnippet('bullet')}
                        aria-label="Bullet list"
                        className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-[#475569] dark:text-[#94A3B8]"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      ref={descRef}
                      rows={4}
                      value={descDraft}
                      onChange={(e) => setDescDraft(e.target.value)}
                      placeholder="Add a detailed description..."
                      className="w-full p-3 bg-transparent text-[13.5px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] outline-none resize-y"
                    />
                    <div className="flex items-center gap-2 px-3 pb-2.5">
                      <button
                        type="button"
                        onClick={saveDescription}
                        className="px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-medium"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDescDraft(card.description);
                          setEditingDesc(false);
                        }}
                        className="px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-slate-200/70 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingDesc(true)}
                    className="w-full text-left rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3.5 py-3 text-[13.5px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-pre-wrap"
                  >
                    {card.description || 'Add a more detailed description...'}
                  </button>
                )}
              </section>

              {/* Custom Fields & Attachments if present */}
              {(card.customFields.length > 0 || card.attachments.length > 0) && (
                <section className="space-y-3">
                  {card.customFields.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {card.customFields.map((cf) => (
                        <div
                          key={cf.id}
                          className="px-3 py-1.5 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] text-[12px]"
                        >
                          <span className="text-[#475569] dark:text-[#94A3B8]">
                            {cf.name}:{' '}
                          </span>
                          <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                            {cf.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {card.attachments.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                        Attachments
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {card.attachments.map((att) => (
                          <div
                            key={att.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Paperclip className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-[12px] font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                                  {att.name}
                                </div>
                                <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
                                  {att.type} · {att.size}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Interactive Checklist */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    <CheckSquare className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Checklist</span>
                  </h3>
                  <span className="text-[12px] font-semibold tabular-nums text-[#475569] dark:text-[#94A3B8]">
                    {checklist.percentage}%
                  </span>
                </div>

                {/* Live-Updating Progress Bar */}
                <div className="w-full h-2 rounded-full bg-[#EBEEF4] dark:bg-[#161F30] overflow-hidden">
                  <div
                    role="progressbar"
                    aria-valuenow={checklist.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{ width: `${checklist.percentage}%` }}
                    className={`h-full rounded-full transition-all duration-200 ${
                      checklist.percentage === 100
                        ? 'bg-emerald-500'
                        : 'bg-[#4F46E5] dark:bg-[#818CF8]'
                    }`}
                  />
                </div>

                <div className="space-y-1.5 pt-1">
                  {card.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-[#161F30]/60 transition-colors"
                    >
                      <label className="flex items-center gap-2.5 flex-1 cursor-pointer min-w-0">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleChecklistItem(item.id)}
                          className="w-4 h-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer"
                        />
                        <span
                          className={`text-[13px] ${
                            item.completed
                              ? 'line-through text-[#475569] dark:text-[#94A3B8]'
                              : 'text-[#0F172A] dark:text-[#F1F5F9]'
                          }`}
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        aria-label={`Remove checklist item ${item.text}`}
                        onClick={() =>
                          onUpdateCard(card.id, (prev) => ({
                            ...prev,
                            checklist: prev.checklist.filter((c) => c.id !== item.id),
                          }))
                        }
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-[#475569] hover:text-rose-600 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {addingCheckItem ? (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      ref={checkInputRef}
                      type="text"
                      autoFocus
                      value={newCheckItem}
                      onChange={(e) => setNewCheckItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddChecklistItem();
                        if (e.key === 'Escape') {
                          setAddingCheckItem(false);
                          setNewCheckItem('');
                        }
                      }}
                      placeholder="Add checklist item..."
                      className="flex-1 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-1.5 text-[13px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItem}
                      className="px-3 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-medium"
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCheckItem(true);
                      setTimeout(() => checkInputRef.current?.focus(), 20);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add an item</span>
                  </button>
                )}
              </section>

              {/* Activity & Comments */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  <MessageSquare className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                  <span>Activity</span>
                </h3>

                <form onSubmit={handlePostComment} className="flex items-start gap-2.5">
                  <Avatar member={currentUser} size="sm" className="mt-0.5" />
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={commentDraft}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      placeholder="Write a comment..."
                      aria-label="Write a comment"
                      className="flex-1 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#475569]/70 dark:placeholder-[#94A3B8]/70 outline-none focus:border-[#4F46E5]"
                    />
                    <button
                      type="submit"
                      disabled={!commentDraft.trim()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-45 text-white text-[12.5px] font-medium transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Comment</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-3 pt-1">
                  {card.comments.map((cm) => {
                    const author = membersById[cm.authorId] || currentUser;
                    return (
                      <div key={cm.id} className="flex items-start gap-2.5">
                        <Avatar member={author} size="sm" className="mt-0.5" />
                        <div className="flex-1 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3.5 py-2.5">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[12.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                              {author.name}
                            </span>
                            <span className="text-[11px] text-[#475569] dark:text-[#94A3B8] tabular-nums">
                              {cm.createdAt}
                            </span>
                          </div>
                          <p className="text-[13px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                            {cm.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {card.comments.length === 0 && (
                    <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                      No comments yet. Start the thread above.
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* Right Action Sidebar (35%) */}
            <aside className="md:w-[35%] space-y-5">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Add to card
                </div>
                <div className="space-y-1.5">
                  {/* Members */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'members' ? null : 'members')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Members</span>
                  </button>
                  {activeTool === 'members' && (
                    <div className="p-2 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-1">
                      {members.length === 0 ? (
                        <div className="px-2 py-2 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                          No collaborators invited yet. Invite team members to assign cards.
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCard(card.id, (prev) => ({
                                ...prev,
                                assigneeId: '',
                              }));
                              setActiveTool(null);
                            }}
                            className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[12.5px] hover:bg-white dark:hover:bg-[#161F30] text-[#475569] dark:text-[#94A3B8]"
                          >
                            <span>Unassigned</span>
                            {!card.assigneeId && (
                              <Check className="w-3.5 h-3.5 text-[#4F46E5]" />
                            )}
                          </button>
                          {members.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                onUpdateCard(card.id, (prev) => ({
                                  ...prev,
                                  assigneeId: m.id,
                                }));
                                setActiveTool(null);
                              }}
                              className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[12.5px] hover:bg-white dark:hover:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9]"
                            >
                              <span className="flex items-center gap-2">
                                <Avatar member={m} size="xs" />
                                <span>{m.name}</span>
                              </span>
                              {card.assigneeId === m.id && (
                                <Check className="w-3.5 h-3.5 text-[#4F46E5]" />
                              )}
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  )}

                  {/* Labels */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'labels' ? null : 'labels')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <Tag className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Labels</span>
                  </button>
                  {activeTool === 'labels' && (
                    <div className="p-2 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-1">
                      {ALL_LABELS.map((lbl) => {
                        const selected = card.labels.includes(lbl);
                        const st = LABEL_STYLES[lbl];
                        return (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => handleToggleLabel(lbl)}
                            className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[12.5px] hover:bg-white dark:hover:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9]"
                          >
                            <span className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${st.dot}`} />
                              <span>{lbl}</span>
                            </span>
                            {selected && <Check className="w-3.5 h-3.5 text-[#4F46E5]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Checklist */}
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCheckItem(true);
                      setTimeout(() => checkInputRef.current?.focus(), 30);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <CheckSquare className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Checklist</span>
                  </button>

                  {/* Due Date */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'dueDate' ? null : 'dueDate')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Due Date</span>
                  </button>
                  {activeTool === 'dueDate' && (
                    <div className="p-2.5 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-2">
                      <input
                        type="date"
                        value={card.dueDate}
                        onChange={(e) =>
                          onUpdateCard(card.id, (prev) => ({
                            ...prev,
                            dueDate: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-1.5 text-[12.5px] text-[#0F172A] dark:text-[#F1F5F9]"
                      />
                    </div>
                  )}

                  {/* Attachment */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'attachment' ? null : 'attachment')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <Paperclip className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Attachment</span>
                  </button>
                  {activeTool === 'attachment' && (
                    <div className="p-2.5 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-2">
                      <input
                        type="text"
                        value={newAttachmentName}
                        onChange={(e) => setNewAttachmentName(e.target.value)}
                        placeholder="Filename (e.g. Spec_v2.pdf)"
                        className="w-full rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-[#F1F5F9]"
                      />
                      <button
                        type="button"
                        onClick={handleAddAttachment}
                        className="w-full py-1.5 rounded-lg bg-[#4F46E5] text-white text-[12px] font-medium"
                      >
                        Attach File
                      </button>
                    </div>
                  )}

                  {/* Custom Fields */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'customField' ? null : 'customField')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Custom Fields</span>
                  </button>
                  {activeTool === 'customField' && (
                    <div className="p-2.5 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-2">
                      <input
                        type="text"
                        value={customFieldName}
                        onChange={(e) => setCustomFieldName(e.target.value)}
                        placeholder="Field (e.g. Sprint)"
                        className="w-full rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-[#F1F5F9]"
                      />
                      <input
                        type="text"
                        value={customFieldValue}
                        onChange={(e) => setCustomFieldValue(e.target.value)}
                        placeholder="Value (e.g. Week 49)"
                        className="w-full rounded-lg bg-white dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-1.5 text-[12px] text-[#0F172A] dark:text-[#F1F5F9]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomField}
                        className="w-full py-1.5 rounded-lg bg-[#4F46E5] text-white text-[12px] font-medium"
                      >
                        Add Field
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Actions
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTool(activeTool === 'move' ? null : 'move')
                    }
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <ArrowRightLeft className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Move</span>
                  </button>
                  {activeTool === 'move' && (
                    <div className="p-2 rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] space-y-1">
                      {lists.map((lst) => (
                        <button
                          key={lst.id}
                          type="button"
                          onClick={() => {
                            onMoveCard(card.id, listId, lst.id);
                            setActiveTool(null);
                          }}
                          className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between text-[12.5px] hover:bg-white dark:hover:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9]"
                        >
                          <span>{lst.title}</span>
                          {lst.id === listId && (
                            <Check className="w-3.5 h-3.5 text-[#4F46E5]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onCopyCard(card.id, listId)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-[#EBEEF4] dark:bg-[#161F30] hover:bg-slate-200/80 dark:hover:bg-slate-800 text-[#0F172A] dark:text-[#F1F5F9] transition-colors"
                  >
                    <Copy className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                    <span>Copy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onArchiveCard(card.id);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    <span>Archive</span>
                  </button>
                </div>
              </div>

              {/* Integrations Section */}
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-[#273549]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Integrations
                </div>
                <div className="space-y-2">
                  {integrations.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549]"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          {item.provider}
                        </div>
                        <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                          {item.target}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium shrink-0 ${
                          item.connected
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {item.connected ? 'Synced' : 'Off'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
