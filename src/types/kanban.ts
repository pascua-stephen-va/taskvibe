export type ThemeMode = 'light' | 'dark' | 'auto';

export type WorkspaceSection = 'boards' | 'members' | 'settings';
export type BoardViewMode = 'board' | 'table' | 'calendar';

export type LabelId =
  | 'Design'
  | 'High Priority'
  | 'API'
  | 'Marketing'
  | 'QA'
  | 'Frontend'
  | 'Research'
  | 'Planning';

export type MemberRole = 'Owner' | 'Admin' | 'Editor';

export interface Member {
  id: string;
  name: string;
  roleTitle: string;
  email: string;
  accessRole: MemberRole;
  avatarUrl: string;
  initials: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface CardComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface CustomField {
  id: string;
  name: string;
  value: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  size: string;
  type: string;
}

export interface TaskCard {
  id: string;
  title: string;
  description: string;
  labels: LabelId[];
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  assigneeId: string;
  checklist: ChecklistItem[];
  comments: CardComment[];
  attachments: AttachmentItem[];
  customFields: CustomField[];
  archived?: boolean;
}

export interface KanbanList {
  id: string;
  title: string;
  wipLimit?: number;
  cardIds: string[];
}

export interface Board {
  id: string;
  title: string;
  starred: boolean;
  visibility: 'Team Visible' | 'Workspace Private' | 'Public Read-Only';
  lists: KanbanList[];
  cards: Record<string, TaskCard>;
}

export interface BoardFilters {
  search: string;
  label: LabelId | 'all';
  memberId: string | 'all';
  dueFilter: 'all' | 'due-soon' | 'completed' | 'upcoming';
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runsCount: number;
}

export interface IntegrationItem {
  id: string;
  provider: 'Slack' | 'Google Drive';
  target: string;
  connected: boolean;
  lastSynced: string;
}

export interface WorkspaceNotification {
  id: string;
  actorId: string;
  summary: string;
  cardId?: string;
  boardId: string;
  timestamp: string;
  read: boolean;
}

export interface WorkspaceConfig {
  id: string;
  name: string;
  slug: string;
  url: string;
  defaultVisibility: 'Team Visible' | 'Workspace Private';
  archived: boolean;
}
