import React from 'react';
import { Mail, Shield, Trash2, UserPlus, Users } from 'lucide-react';
import { Board, Member, MemberRole } from '../types/kanban';
import { Avatar } from './Avatar';

interface MembersViewProps {
  members: Member[];
  activeBoard: Board | null;
  onUpdateMemberRole: (memberId: string, role: MemberRole) => void;
  onRemoveMember?: (memberId: string) => void;
  onOpenInvite: () => void;
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  activeBoard,
  onUpdateMemberRole,
  onRemoveMember,
  onOpenInvite,
}) => {
  const getAssignedCount = (memberId: string) =>
    activeBoard
      ? Object.values(activeBoard.cards).filter(
          (c) => !c.archived && c.assigneeId === memberId
        ).length
      : 0;

  return (
    <div className="flex-1 overflow-y-auto tv-scrollbar p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-[22px] text-[#0F172A] dark:text-[#F1F5F9]">
              Workspace Members
            </h1>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] mt-1">
              {activeBoard
                ? `Collaborators and active workload on ${activeBoard.title}.`
                : 'Manage collaborators and workspace permissions.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenInvite}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Member</span>
          </button>
        </div>

        {members.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-8 text-center space-y-3">
            <div className="mx-auto w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 flex items-center justify-center text-[#4F46E5] dark:text-[#818CF8]">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="font-display font-semibold text-[16px] text-[#0F172A] dark:text-[#F1F5F9]">
              No collaborators invited yet
            </h2>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
              Boards start clean without pre-assigned users. Invite team members when you are ready to collaborate.
            </p>
            <div>
              <button
                type="button"
                onClick={onOpenInvite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Invite Member</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {members.map((member) => {
              const assignedCards = getAssignedCount(member.id);
              return (
                <div
                  key={member.id}
                  className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Avatar member={member} size="lg" />
                    <div className="min-w-0 space-y-1">
                      <h2 className="font-display font-semibold text-[15px] text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {member.name}
                      </h2>
                      <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8] truncate">
                        {member.roleTitle}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </p>
                      <div className="pt-1.5 text-[12px] font-medium text-[#4F46E5] dark:text-[#818CF8] tabular-nums">
                        {activeBoard
                          ? `${assignedCards} active cards on ${activeBoard.title}`
                          : 'No active boards selected'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-slate-100 dark:bg-[#161F30] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#273549]">
                      <Shield className="w-3 h-3 text-[#4F46E5] dark:text-[#818CF8]" />
                      <span>{member.accessRole}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Permission role for ${member.name}`}
                        value={member.accessRole}
                        onChange={(e) =>
                          onUpdateMemberRole(member.id, e.target.value as MemberRole)
                        }
                        className="rounded-lg bg-[#F4F6F9] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#273549] px-2 py-1 text-[12px] text-[#0F172A] dark:text-[#F1F5F9]"
                      >
                        <option value="Owner">Owner</option>
                        <option value="Admin">Admin</option>
                        <option value="Editor">Editor</option>
                      </select>
                      {onRemoveMember && (
                        <button
                          type="button"
                          onClick={() => onRemoveMember(member.id)}
                          aria-label={`Remove ${member.name}`}
                          title={`Remove ${member.name}`}
                          className="p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
