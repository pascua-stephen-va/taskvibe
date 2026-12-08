import {
  AutomationRule,
  Board,
  IntegrationItem,
  LabelId,
  Member,
  WorkspaceConfig,
  WorkspaceNotification,
} from '../types/kanban';

export const ALL_LABELS: LabelId[] = [
  'Design',
  'High Priority',
  'API',
  'Marketing',
  'QA',
  'Frontend',
  'Research',
  'Planning',
];

export const LABEL_STYLES: Record<
  LabelId,
  { bg: string; text: string; dot: string; border: string }
> = {
  Design: {
    bg: 'bg-violet-50 dark:bg-violet-500/15',
    text: 'text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-500',
    border: 'border-violet-200/80 dark:border-violet-500/30',
  },
  'High Priority': {
    bg: 'bg-rose-50 dark:bg-rose-500/15',
    text: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
    border: 'border-rose-200/80 dark:border-rose-500/30',
  },
  API: {
    bg: 'bg-sky-50 dark:bg-sky-500/15',
    text: 'text-sky-700 dark:text-sky-300',
    dot: 'bg-sky-500',
    border: 'border-sky-200/80 dark:border-sky-500/30',
  },
  Marketing: {
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
    border: 'border-amber-200/80 dark:border-amber-500/30',
  },
  QA: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200/80 dark:border-emerald-500/30',
  },
  Frontend: {
    bg: 'bg-indigo-50 dark:bg-indigo-500/15',
    text: 'text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-500',
    border: 'border-indigo-200/80 dark:border-indigo-500/30',
  },
  Research: {
    bg: 'bg-teal-50 dark:bg-teal-500/15',
    text: 'text-teal-700 dark:text-teal-300',
    dot: 'bg-teal-500',
    border: 'border-teal-200/80 dark:border-teal-500/30',
  },
  Planning: {
    bg: 'bg-slate-100 dark:bg-slate-700/40',
    text: 'text-slate-700 dark:text-slate-300',
    dot: 'bg-slate-500',
    border: 'border-slate-200/80 dark:border-slate-600/50',
  },
};

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'priya',
    name: 'Priya Nair',
    roleTitle: 'Engineering Lead',
    email: 'priya.nair@webvi.be',
    accessRole: 'Owner',
    avatarUrl: './src/assets/images/avatar_priya_nair_1796673578910.jpg',
    initials: 'PN',
  },
  {
    id: 'elena',
    name: 'Elena Rostova',
    roleTitle: 'Principal Product Designer',
    email: 'elena.rostova@webvi.be',
    accessRole: 'Admin',
    avatarUrl: './src/assets/images/avatar_elena_rostova_1796673579235.jpg',
    initials: 'ER',
  },
  {
    id: 'marcus',
    name: 'Marcus Chen',
    roleTitle: 'Staff Backend Engineer',
    email: 'marcus.chen@webvi.be',
    accessRole: 'Editor',
    avatarUrl: './src/assets/images/avatar_marcus_chen_1796673579101.jpg',
    initials: 'MC',
  },
  {
    id: 'lucas',
    name: 'Lucas Meyer',
    roleTitle: 'Product Marketing Lead',
    email: 'lucas.meyer@webvi.be',
    accessRole: 'Editor',
    avatarUrl: './src/assets/images/avatar_lucas_meyer_1796673579774.jpg',
    initials: 'LM',
  },
];

export const INITIAL_WORKSPACES: WorkspaceConfig[] = [
  {
    id: 'ws-launch-q4',
    name: 'Product Launch Q4',
    slug: 'product-launch-q4',
    url: 'tasks.webvi.be/product-launch-q4',
    defaultVisibility: 'Team Visible',
    archived: false,
  },
  {
    id: 'ws-platform-core',
    name: 'WebVibe Core Platform',
    slug: 'webvibe-core',
    url: 'tasks.webvi.be/webvibe-core',
    defaultVisibility: 'Team Visible',
    archived: false,
  },
];

export const INITIAL_BOARDS: Board[] = [
  {
    id: 'q4-launch-roadmap',
    title: 'Q4 Launch Roadmap',
    starred: true,
    visibility: 'Team Visible',
    lists: [
      {
        id: 'list-backlog',
        title: 'Backlog',
        cardIds: ['card-1', 'card-2', 'card-3', 'card-4'],
      },
      {
        id: 'list-in-progress',
        title: 'In Progress',
        wipLimit: 4,
        cardIds: ['card-5', 'card-6', 'card-7'],
      },
      {
        id: 'list-in-review',
        title: 'In Review',
        cardIds: ['card-8', 'card-9'],
      },
      {
        id: 'list-done',
        title: 'Done',
        cardIds: ['card-10', 'card-11', 'card-12'],
      },
    ],
    cards: {
      'card-1': {
        id: 'card-1',
        title: 'Enterprise SSO & SAML Onboarding Flow',
        description:
          'Define IdP metadata upload UX, domain verification states, and fallback magic-link recovery for enterprise launch partners.',
        labels: ['Planning', 'API'],
        dueDate: '2026-12-18',
        completed: false,
        assigneeId: 'priya',
        checklist: [
          { id: 'c1-1', text: 'Document Okta & Azure AD callback URLs', completed: true },
          { id: 'c1-2', text: 'Design domain claim verification banner', completed: true },
          { id: 'c1-3', text: 'Wire SAML assertion signature validation', completed: false },
          { id: 'c1-4', text: 'Add audit log event for SSO changes', completed: false },
        ],
        comments: [
          {
            id: 'cm-1',
            authorId: 'marcus',
            text: 'Metadata parser tests are green in staging. Ready for UX review once domain claim screen is finalized.',
            createdAt: 'Dec 5 at 2:15 PM',
          },
        ],
        attachments: [
          { id: 'att-1', name: 'SAML_Architecture_Spec.pdf', size: '1.4 MB', type: 'PDF' },
        ],
        customFields: [
          { id: 'cf-1', name: 'Release Track', value: 'Enterprise Tier' },
          { id: 'cf-2', name: 'Story Points', value: '5 pts' },
        ],
      },
      'card-2': {
        id: 'card-2',
        title: 'Customer Case Study & Launch Video Script',
        description:
          'Draft 90-second launch walkthrough highlighting real-time Kanban collaboration, keyboard command palette, and Slack sync.',
        labels: ['Marketing', 'Research'],
        dueDate: '2026-12-21',
        completed: false,
        assigneeId: 'lucas',
        checklist: [
          { id: 'c2-1', text: 'Interview two beta design partners', completed: true },
          { id: 'c2-2', text: 'Outline storyboard timestamps', completed: false },
          { id: 'c2-3', text: 'Record voiceover scratch track', completed: false },
        ],
        comments: [],
        attachments: [
          { id: 'att-2', name: 'Q4_Messaging_Brief.docx', size: '640 KB', type: 'DOC' },
          { id: 'att-3', name: 'Customer_Quotes.csv', size: '128 KB', type: 'CSV' },
        ],
        customFields: [{ id: 'cf-3', name: 'Channel', value: 'Launch Keynote' }],
      },
      'card-3': {
        id: 'card-3',
        title: 'Accessibility Audit for Keyboard Navigation',
        description:
          'Verify focus trapping inside modals, ARIA announcements for column drag-and-drop moves, and WCAG AA contrast in Dark Mode.',
        labels: ['QA', 'Frontend'],
        dueDate: '2026-12-16',
        completed: false,
        assigneeId: 'elena',
        checklist: [
          { id: 'c3-1', text: 'Check focus-visible rings on all header controls', completed: true },
          { id: 'c3-2', text: 'Verify Command Palette arrow-key traversal', completed: false },
          { id: 'c3-3', text: 'Run contrast check on Dark Mode badges', completed: false },
        ],
        comments: [
          {
            id: 'cm-2',
            authorId: 'elena',
            text: 'Updated slate-muted ink in dark mode to #94A3B8 so contrast clears 5.2:1 everywhere.',
            createdAt: 'Dec 6 at 11:10 AM',
          },
        ],
        attachments: [],
        customFields: [{ id: 'cf-4', name: 'Compliance', value: 'WCAG 2.1 AA' }],
      },
      'card-4': {
        id: 'card-4',
        title: 'Pricing Tier Comparison Matrix & FAQ',
        description:
          'Finalize Pro vs Enterprise seat quotas, unlimited automation runs copy, and annual billing toggle copy for tasks.webvi.be/pricing.',
        labels: ['Marketing', 'Planning'],
        dueDate: '2026-12-23',
        completed: false,
        assigneeId: 'lucas',
        checklist: [
          { id: 'c4-1', text: 'Confirm annual discount rate with finance', completed: true },
          { id: 'c4-2', text: 'Draft FAQ on workspace guest seats', completed: false },
        ],
        comments: [],
        attachments: [],
        customFields: [{ id: 'cf-5', name: 'Owner Team', value: 'Growth' }],
      },
      'card-5': {
        id: 'card-5',
        title: 'API Rate Limiting & Webhook Retry Queue',
        description:
          'Implement token-bucket rate limiting on public GraphQL & REST endpoints with exponential backoff delivery for Slack and Drive webhooks.',
        labels: ['API', 'High Priority'],
        dueDate: '2026-12-08',
        completed: false,
        assigneeId: 'marcus',
        checklist: [
          { id: 'c5-1', text: 'Configure Redis sliding window buckets', completed: true },
          { id: 'c5-2', text: 'Emit X-RateLimit-Remaining headers', completed: true },
          { id: 'c5-3', text: 'Add dead-letter queue retry worker', completed: true },
          { id: 'c5-4', text: 'Load test 10k req/min burst traffic', completed: false },
          { id: 'c5-5', text: 'Publish updated API changelog docs', completed: false },
        ],
        comments: [
          {
            id: 'cm-3',
            authorId: 'priya',
            text: 'Burst tests look solid up to 8.5k req/min. Let us tune the retry jitter before running the final 10k sweep.',
            createdAt: 'Dec 7 at 9:40 AM',
          },
          {
            id: 'cm-4',
            authorId: 'marcus',
            text: 'Good catch — pushed exponential backoff with full jitter to staging branch.',
            createdAt: 'Dec 7 at 10:25 AM',
          },
        ],
        attachments: [
          { id: 'att-4', name: 'RateLimit_Benchmark_Dec7.json', size: '412 KB', type: 'JSON' },
          { id: 'att-5', name: 'Webhook_Retry_Sequence.png', size: '890 KB', type: 'PNG' },
        ],
        customFields: [
          { id: 'cf-6', name: 'Service', value: 'Edge Gateway' },
          { id: 'cf-7', name: 'Priority', value: 'P0 Blocker' },
        ],
      },
      'card-6': {
        id: 'card-6',
        title: 'Interactive Kanban Drag Physics & Drop Zones',
        description:
          'Polish card elevation, 2-degree drag tilt, dashed target slot indicators, and smooth cross-column state reconciliation.',
        labels: ['Frontend', 'Design'],
        dueDate: '2026-12-09',
        completed: false,
        assigneeId: 'elena',
        checklist: [
          { id: 'c6-1', text: 'Add 2-degree tilt on active drag preview', completed: true },
          { id: 'c6-2', text: 'Render dashed drop-zone slot in target column', completed: true },
          { id: 'c6-3', text: 'Auto-update WIP limit counter on drop', completed: true },
          { id: 'c6-4', text: 'Test mobile touch card move drawer', completed: false },
        ],
        comments: [
          {
            id: 'cm-5',
            authorId: 'elena',
            text: 'Motion curves feel snappy at 160ms. Testing the WIP warning state when dragging a 4th card into In Progress.',
            createdAt: 'Dec 6 at 4:50 PM',
          },
        ],
        attachments: [
          { id: 'att-6', name: 'Drag_Motion_Curves.fig', size: '3.2 MB', type: 'FIG' },
        ],
        customFields: [{ id: 'cf-8', name: 'Component', value: 'BoardCanvas' }],
      },
      'card-7': {
        id: 'card-7',
        title: 'Launch Day Press Kit & Partner Assets',
        description:
          'Coordinate Google Drive launch folder permissions, brand wordmarks, product screenshots, and partner co-marketing social templates.',
        labels: ['Marketing', 'High Priority'],
        dueDate: '2026-12-10',
        completed: false,
        assigneeId: 'lucas',
        checklist: [
          { id: 'c7-1', text: 'Export light & dark mode 4K board captures', completed: true },
          { id: 'c7-2', text: 'Approve press release quote with Priya', completed: true },
          { id: 'c7-3', text: 'Sync asset folder to #product-launch Slack', completed: false },
        ],
        comments: [
          {
            id: 'cm-6',
            authorId: 'lucas',
            text: 'Uploaded updated WebVibe W/V vector lockups into Q4 Launch Assets Drive folder.',
            createdAt: 'Dec 6 at 6:05 PM',
          },
        ],
        attachments: [
          { id: 'att-7', name: 'TaskVibe_Press_Kit_v3.zip', size: '18.4 MB', type: 'ZIP' },
        ],
        customFields: [{ id: 'cf-9', name: 'Partner Tier', value: 'Featured' }],
      },
      'card-8': {
        id: 'card-8',
        title: 'Real-Time Slack & Drive Integration Sync',
        description:
          'Validate bidirectional card link previews in Slack #product-launch and Google Drive attachment metadata indexing.',
        labels: ['API', 'QA'],
        dueDate: '2026-12-08',
        completed: false,
        assigneeId: 'priya',
        checklist: [
          { id: 'c8-1', text: 'Verify Slack unfurl card status badge', completed: true },
          { id: 'c8-2', text: 'Test Drive OAuth token refresh flow', completed: true },
          { id: 'c8-3', text: 'Confirm webhook latency under 250ms', completed: true },
          { id: 'c8-4', text: 'Sign off QA regression checklist', completed: false },
        ],
        comments: [
          {
            id: 'cm-7',
            authorId: 'priya',
            text: 'Staging integration tests passed 42/42 cases. Pending final sign-off from Elena on unfurl card spacing.',
            createdAt: 'Dec 7 at 8:30 AM',
          },
        ],
        attachments: [
          { id: 'att-8', name: 'Integration_Test_Report.pdf', size: '940 KB', type: 'PDF' },
        ],
        customFields: [{ id: 'cf-10', name: 'Environment', value: 'Staging-US-East' }],
      },
      'card-9': {
        id: 'card-9',
        title: 'Dark Mode Color Tokens & Theme Switcher',
        description:
          'Verify Light / Dark / Auto theme persistence, system preference listener, and animated pill indicator across header and modals.',
        labels: ['Design', 'Frontend'],
        dueDate: '2026-12-11',
        completed: false,
        assigneeId: 'elena',
        checklist: [
          { id: 'c9-1', text: 'Audit #0B1120 canvas and #161F30 column contrast', completed: true },
          { id: 'c9-2', text: 'Implement Framer Motion layoutId pill indicator', completed: true },
          { id: 'c9-3', text: 'Test Auto mode OS theme change listener', completed: true },
          { id: 'c9-4', text: 'Verify zero FOUC on hard reload', completed: false },
        ],
        comments: [
          {
            id: 'cm-8',
            authorId: 'elena',
            text: 'All surface tokens aligned to the design spec. Ready for final cross-browser check.',
            createdAt: 'Dec 6 at 3:18 PM',
          },
        ],
        attachments: [],
        customFields: [{ id: 'cf-11', name: 'Theme Spec', value: 'v2.4 Tokens' }],
      },
      'card-10': {
        id: 'card-10',
        title: 'Q4 Launch Milestone Timeline & Owner Sign-Off',
        description:
          'Locked launch dates, feature freeze windows, and stakeholder sign-offs across Engineering, Design, and Marketing.',
        labels: ['Planning', 'Research'],
        dueDate: '2026-12-03',
        completed: true,
        assigneeId: 'priya',
        checklist: [
          { id: 'c10-1', text: 'Confirm Dec 15 code freeze window', completed: true },
          { id: 'c10-2', text: 'Assign on-call rotation for launch week', completed: true },
          { id: 'c10-3', text: 'Publish roadmap summary to workspace', completed: true },
        ],
        comments: [
          {
            id: 'cm-9',
            authorId: 'priya',
            text: 'All leads signed off during Thursday sync. Locked for Q4 execution.',
            createdAt: 'Dec 3 at 5:00 PM',
          },
        ],
        attachments: [
          { id: 'att-9', name: 'Q4_Master_Schedule.xlsx', size: '510 KB', type: 'XLSX' },
        ],
        customFields: [{ id: 'cf-12', name: 'Status', value: 'Approved' }],
      },
      'card-11': {
        id: 'card-11',
        title: 'Plus Jakarta Sans & Inter Typography System',
        description:
          'Configured type hierarchy, tabular numeral rules across counts and tables, and crisp hairline border scale.',
        labels: ['Design'],
        dueDate: '2026-12-04',
        completed: true,
        assigneeId: 'elena',
        checklist: [
          { id: 'c11-1', text: 'Load Plus Jakarta Sans 500/600/700', completed: true },
          { id: 'c11-2', text: 'Apply tabular-nums to WIP and checklist counters', completed: true },
        ],
        comments: [],
        attachments: [
          { id: 'att-10', name: 'Typography_Scale_Guide.pdf', size: '1.1 MB', type: 'PDF' },
        ],
        customFields: [{ id: 'cf-13', name: 'Design Token', value: 'TypeScale-01' }],
      },
      'card-12': {
        id: 'card-12',
        title: 'Zero-Downtime PostgreSQL Schema Migration',
        description:
          'Completed indexed column migrations for board activity streams, checklist progress queries, and workspace slug lookups.',
        labels: ['API', 'QA'],
        dueDate: '2026-12-05',
        completed: true,
        assigneeId: 'marcus',
        checklist: [
          { id: 'c12-1', text: 'Run expand-and-contract migration on prod replica', completed: true },
          { id: 'c12-2', text: 'Verify p99 query latency below 8ms', completed: true },
          { id: 'c12-3', text: 'Archive legacy index snapshot', completed: true },
        ],
        comments: [
          {
            id: 'cm-10',
            authorId: 'marcus',
            text: 'Zero dropped connections during rollout; p99 query time dropped from 24ms to 5.4ms.',
            createdAt: 'Dec 5 at 11:45 AM',
          },
        ],
        attachments: [],
        customFields: [{ id: 'cf-14', name: 'DB Cluster', value: 'Primary-01' }],
      },
    },
  },
  {
    id: 'design-system-v2',
    title: 'Design System v2',
    starred: true,
    visibility: 'Team Visible',
    lists: [
      { id: 'ds-backlog', title: 'Backlog', cardIds: ['ds-1'] },
      { id: 'ds-progress', title: 'In Progress', wipLimit: 3, cardIds: ['ds-2'] },
      { id: 'ds-done', title: 'Done', cardIds: ['ds-3'] },
    ],
    cards: {
      'ds-1': {
        id: 'ds-1',
        title: 'Tokenize Semantic Elevation & Focus Rings',
        description:
          'Standardize shadow tokens and keyboard focus-visible rings across light and dark slate surfaces.',
        labels: ['Design', 'Frontend'],
        dueDate: '2026-12-15',
        completed: false,
        assigneeId: 'elena',
        checklist: [
          { id: 'ds1-1', text: 'Map elevation-1 and elevation-2 tokens', completed: true },
          { id: 'ds1-2', text: 'Publish Figma variables package', completed: false },
        ],
        comments: [],
        attachments: [],
        customFields: [],
      },
      'ds-2': {
        id: 'ds-2',
        title: 'Accessible Select & Combobox Primitives',
        description:
          'Build keyboard-first filter dropdowns with escape dismissal and typeahead support.',
        labels: ['Frontend', 'QA'],
        dueDate: '2026-12-09',
        completed: false,
        assigneeId: 'priya',
        checklist: [
          { id: 'ds2-1', text: 'Implement aria-activedescendant tracking', completed: true },
          { id: 'ds2-2', text: 'Add automated screen-reader test suite', completed: false },
        ],
        comments: [],
        attachments: [],
        customFields: [],
      },
      'ds-3': {
        id: 'ds-3',
        title: 'Pill Tag & Status Badge Contrast Audit',
        description: 'Ensured every category pill meets WCAG AA across #FFFFFF and #111827 surfaces.',
        labels: ['Design', 'QA'],
        dueDate: '2026-12-04',
        completed: true,
        assigneeId: 'elena',
        checklist: [{ id: 'ds3-1', text: 'Verify all 8 label palettes', completed: true }],
        comments: [],
        attachments: [],
        customFields: [],
      },
    },
  },
  {
    id: 'api-gateway',
    title: 'API Gateway',
    starred: true,
    visibility: 'Team Visible',
    lists: [
      { id: 'api-backlog', title: 'Backlog', cardIds: ['gw-1'] },
      { id: 'api-progress', title: 'In Progress', wipLimit: 3, cardIds: ['gw-2'] },
      { id: 'api-done', title: 'Done', cardIds: ['gw-3'] },
    ],
    cards: {
      'gw-1': {
        id: 'gw-1',
        title: 'Scoped Personal Access Tokens (PAT v2)',
        description: 'Support fine-grained read/write board scopes and automatic expiry notifications.',
        labels: ['API', 'Planning'],
        dueDate: '2026-12-19',
        completed: false,
        assigneeId: 'marcus',
        checklist: [
          { id: 'gw1-1', text: 'Define board:read and card:write scopes', completed: true },
          { id: 'gw1-2', text: 'Add token revocation endpoint', completed: false },
        ],
        comments: [],
        attachments: [],
        customFields: [],
      },
      'gw-2': {
        id: 'gw-2',
        title: 'Edge JWT Signature Verification Cache',
        description: 'Cache JWKS keys at the edge with 15-minute background rotation.',
        labels: ['API', 'High Priority'],
        dueDate: '2026-12-08',
        completed: false,
        assigneeId: 'marcus',
        checklist: [
          { id: 'gw2-1', text: 'Benchmark cold-start key fetch', completed: true },
          { id: 'gw2-2', text: 'Deploy Canary to eu-central-1', completed: false },
        ],
        comments: [],
        attachments: [],
        customFields: [],
      },
      'gw-3': {
        id: 'gw-3',
        title: 'OpenAPI 3.1 Schema Generation Pipeline',
        description: 'Automated CI check publishing typed SDK definitions on every merge to main.',
        labels: ['API', 'QA'],
        dueDate: '2026-12-02',
        completed: true,
        assigneeId: 'priya',
        checklist: [{ id: 'gw3-1', text: 'Verify TypeScript client output', completed: true }],
        comments: [],
        attachments: [],
        customFields: [],
      },
    },
  },
];

export const INITIAL_AUTOMATIONS: AutomationRule[] = [
  {
    id: 'auto-1',
    name: 'Auto-complete when moved to Done',
    trigger: 'When a card is moved to Done',
    action: 'Mark due date complete & notify #product-launch',
    enabled: true,
    runsCount: 18,
  },
  {
    id: 'auto-2',
    name: 'Escalate High Priority due soon',
    trigger: '48 hours before due date on High Priority cards',
    action: 'Post reminder in Slack #product-launch',
    enabled: true,
    runsCount: 7,
  },
  {
    id: 'auto-3',
    name: 'WIP Guardrail Alert',
    trigger: 'When In Progress exceeds 4 cards',
    action: 'Notify Engineering Lead (Priya Nair)',
    enabled: false,
    runsCount: 2,
  },
];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'int-slack',
    provider: 'Slack',
    target: '#product-launch',
    connected: true,
    lastSynced: '2 mins ago',
  },
  {
    id: 'int-drive',
    provider: 'Google Drive',
    target: 'Q4 Launch Assets',
    connected: true,
    lastSynced: '14 mins ago',
  },
];

export const INITIAL_NOTIFICATIONS: WorkspaceNotification[] = [
  {
    id: 'notif-1',
    actorId: 'marcus',
    summary: 'commented on "API Rate Limiting & Webhook Retry Queue"',
    cardId: 'card-5',
    boardId: 'q4-launch-roadmap',
    timestamp: '10:25 AM',
    read: false,
  },
  {
    id: 'notif-2',
    actorId: 'elena',
    summary: 'updated checklist on "Dark Mode Color Tokens & Theme Switcher"',
    cardId: 'card-9',
    boardId: 'q4-launch-roadmap',
    timestamp: 'Yesterday',
    read: false,
  },
  {
    id: 'notif-3',
    actorId: 'lucas',
    summary: 'attached TaskVibe_Press_Kit_v3.zip to "Launch Day Press Kit"',
    cardId: 'card-7',
    boardId: 'q4-launch-roadmap',
    timestamp: 'Dec 6',
    read: true,
  },
];
