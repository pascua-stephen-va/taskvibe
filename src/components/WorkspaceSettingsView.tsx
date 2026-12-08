import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  FolderOpen,
  Hash,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  IntegrationItem,
  Member,
  MemberRole,
  WorkspaceConfig,
} from '../types/kanban';
import { Avatar } from './Avatar';

interface WorkspaceSettingsViewProps {
  workspace: WorkspaceConfig;
  members: Member[];
  integrations: IntegrationItem[];
  onUpdateWorkspace: (updated: WorkspaceConfig) => void;
  onUpdateMemberRole: (memberId: string, role: MemberRole) => void;
  onRemoveMember?: (memberId: string) => void;
  onOpenInvite: () => void;
  onToggleIntegration: (id: string) => void;
  onArchiveWorkspace: () => void;
  onOpenDeleteAccount: () => void;
}

export const WorkspaceSettingsView: React.FC<WorkspaceSettingsViewProps> = ({
  workspace,
  members,
  integrations,
  onUpdateWorkspace,
  onUpdateMemberRole,
  onRemoveMember,
  onOpenInvite,
  onToggleIntegration,
  onArchiveWorkspace,
  onOpenDeleteAccount,
}) => {
  const [nameDraft, setNameDraft] = useState(workspace.name);
  const [urlDraft, setUrlDraft] = useState(workspace.url);
  const [visibilityDraft, setVisibilityDraft] = useState(
    workspace.defaultVisibility
  );
  const [savedToast, setSavedToast] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  useEffect(() => {
    setNameDraft(workspace.name);
    setUrlDraft(workspace.url);
    setVisibilityDraft(workspace.defaultVisibility);
  }, [workspace]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameDraft.trim() || workspace.name;
    const trimmedUrl = urlDraft.trim() || workspace.url;
    onUpdateWorkspace({
      ...workspace,
      name: trimmedName,
      url: trimmedUrl,
      defaultVisibility: visibilityDraft,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const roleBadgeClass = (role: MemberRole) => {
    if (role === 'Owner') {
      return 'bg-indigo-50 text-[#4F46E5] border-indigo-200 dark:bg-indigo-500/15 dark:text-[#818CF8] dark:border-indigo-500/30';
    }
    if (role === 'Admin') {
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
    }
    return 'bg-slate-100 text-[#475569] border-[#E2E8F0] dark:bg-[#161F30] dark:text-[#94A3B8] dark:border-[#273549]';
  };

  return (
    <div className="flex-1 overflow-y-auto tv-scrollbar p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-6 pb-8">
        <div>
          <h1 className="font-display font-bold text-[22px] text-[#0F172A] dark:text-[#F1F5F9]">
            Workspace Settings
          </h1>
          <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] mt-1">
            Manage identity, team permissions, connected integrations, and workspace lifecycle.
          </p>
        </div>

        {/* General & Identity Card */}
        <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-5 sm:p-6">
          <h2 className="font-display font-semibold text-[16px] text-[#0F172A] dark:text-[#F1F5F9] mb-4">
            General &amp; Identity
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="ws-name"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Workspace Name
                </label>
                <input
                  id="ws-name"
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ws-url"
                  className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Workspace URL
                </label>
                <input
                  id="ws-url"
                  type="text"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
                />
              </div>
            </div>

            <div className="space-y-1.5 max-w-xs">
              <label
                htmlFor="ws-visibility"
                className="block text-[12.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
              >
                Default Visibility
              </label>
              <select
                id="ws-visibility"
                value={visibilityDraft}
                onChange={(e) =>
                  setVisibilityDraft(
                    e.target.value as WorkspaceConfig['defaultVisibility']
                  )
                }
                className="w-full rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-3 py-2 text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#4F46E5]"
              >
                <option value="Team Visible">Team Visible</option>
                <option value="Workspace Private">Workspace Private</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors"
              >
                Save Changes
              </button>
              {savedToast && (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600 dark:text-emerald-400">
                  <Check className="w-4 h-4" />
                  <span>Settings saved</span>
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Members & Roles */}
        <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-semibold text-[16px] text-[#0F172A] dark:text-[#F1F5F9]">
                Members &amp; Roles
              </h2>
              <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                <span className="tabular-nums">{members.length}</span> active members in {workspace.name}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenInvite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-medium transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Invite Member</span>
            </button>
          </div>

          {members.length === 0 ? (
            <div className="rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-4 py-4 text-[13px] text-[#475569] dark:text-[#94A3B8]">
              No collaborators invited yet. Use <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">Invite Member</span> to add people to {workspace.name}.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#273549]">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar member={m} size="md" />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {m.name}
                      </div>
                      <div className="text-[12px] text-[#475569] dark:text-[#94A3B8] truncate">
                        {m.roleTitle} · {m.email}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border ${roleBadgeClass(
                        m.accessRole
                      )}`}
                    >
                      <Shield className="w-3 h-3" />
                      <span>{m.accessRole}</span>
                    </span>

                    <select
                      aria-label={`Change role for ${m.name}`}
                      value={m.accessRole}
                      onChange={(e) =>
                        onUpdateMemberRole(m.id, e.target.value as MemberRole)
                      }
                      className="rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-2.5 py-1 text-[12px] text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                      <option value="Owner">Owner</option>
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                    </select>

                    {onRemoveMember && (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(m.id)}
                        aria-label={`Remove ${m.name}`}
                        title={`Remove ${m.name}`}
                        className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Connected Integrations */}
        <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-5 sm:p-6">
          <h2 className="font-display font-semibold text-[16px] text-[#0F172A] dark:text-[#F1F5F9] mb-4">
            Connected Integrations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {integrations.map((intItem) => (
              <div
                key={intItem.id}
                className="rounded-xl bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {intItem.provider === 'Slack' ? (
                      <Hash className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8]" />
                    ) : (
                      <FolderOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span className="font-semibold text-[13.5px] text-[#0F172A] dark:text-[#F1F5F9]">
                      {intItem.provider}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#475569] dark:text-[#94A3B8]">
                    {intItem.connected
                      ? `${intItem.target} · Last synced ${intItem.lastSynced}`
                      : 'Not connected'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleIntegration(intItem.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors shrink-0 ${
                    intItem.connected
                      ? 'bg-white dark:bg-[#161F30] border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] hover:border-rose-300'
                      : 'bg-[#4F46E5] border-[#4F46E5] text-white'
                  }`}
                >
                  <span>{intItem.connected ? 'Disconnect' : 'Connect'}</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="rounded-2xl bg-rose-50/50 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/30 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-display font-semibold text-[15px]">
                <AlertTriangle className="w-4 h-4" />
                <span>Danger Zone</span>
              </div>
              <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
                Archiving this workspace locks all boards to read-only until restored by an Owner.
              </p>
            </div>

            {workspace.archived ? (
              <span className="px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[12.5px] font-semibold">
                Workspace Archived
              </span>
            ) : confirmArchive ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onArchiveWorkspace();
                    setConfirmArchive(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-medium transition-colors"
                >
                  Confirm Archive
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmArchive(false)}
                  className="px-3 py-2 rounded-lg text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#111827]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmArchive(true)}
                className="px-4 py-2 rounded-lg bg-white dark:bg-[#111827] border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/15 text-[13px] font-medium transition-colors"
              >
                Archive Workspace
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-rose-200/80 dark:border-rose-500/25 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-display font-semibold text-[14.5px] text-rose-700 dark:text-rose-300">
                Delete Entire Account
              </div>
              <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
                Permanently remove your account, all workspaces, boards, and synced data.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenDeleteAccount}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Entire Account</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
