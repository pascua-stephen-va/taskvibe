import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import {
  auth,
  isFirebaseConfigured,
  testFirestoreConnection,
} from './lib/firebase';
import {
  ensureUserProfile,
  saveBoardDoc,
  saveWorkspaceDoc,
  seedInitialWorkspaceIfEmpty,
  subscribeToBoards,
  subscribeToWorkspaces,
} from './lib/firestoreSync';
import {
  AutomationRule,
  Board,
  BoardFilters,
  BoardViewMode,
  IntegrationItem,
  LabelId,
  Member,
  MemberRole,
  TaskCard,
  ThemeMode,
  WorkspaceConfig,
  WorkspaceNotification,
  WorkspaceSection,
} from './types/kanban';
import {
  INITIAL_AUTOMATIONS,
  INITIAL_INTEGRATIONS,
  INITIAL_MEMBERS,
  INITIAL_WORKSPACES,
} from './data/seedData';
import {
  applyThemeToDocument,
  getSavedThemeMode,
  saveThemeMode,
} from './utils/theme';
import { moveCardInBoard } from './utils/boardLogic';
import { TopNav } from './components/TopNav';
import { Sidebar } from './components/Sidebar';
import { BoardSubHeader } from './components/BoardSubHeader';
import { KanbanBoardView } from './components/KanbanBoardView';
import { TableView } from './components/TableView';
import { CalendarView } from './components/CalendarView';
import { MembersView } from './components/MembersView';
import { WorkspaceSettingsView } from './components/WorkspaceSettingsView';
import { CardDetailModal } from './components/CardDetailModal';
import { CommandPalette } from './components/CommandPalette';
import {
  AutomationModal,
  CreateBoardModal,
  InviteMemberModal,
  QuickCreateModal,
} from './components/ActionModals';
import { Footer } from './components/Footer';
import { LoginPage } from './components/LoginPage';
import { EmptyBoardsState, TutorialPhase } from './components/TutorialPhase';

const AUTH_STORAGE_KEY = 'taskvibe-auth-user';
const TUTORIAL_DISMISSED_KEY = 'taskvibe-tutorial-dismissed';

interface AuthUser {
  uid?: string;
  email: string;
  name?: string;
  photoURL?: string;
}

function isAutostartMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

function getInitialAuthUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    if (isAutostartMode()) {
      return { email: 'priya.nair@webvi.be', name: 'Priya Nair' };
    }
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && typeof parsed.email === 'string' && parsed.email.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const autostart = isAutostartMode();
  const [authUser, setAuthUser] = useState<AuthUser | null>(() =>
    autostart ? getInitialAuthUser() : isFirebaseConfigured ? null : getInitialAuthUser()
  );
  const [authReady, setAuthReady] = useState<boolean>(
    autostart || !isFirebaseConfigured
  );
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    getSavedThemeMode()
  );
  const dirtyBoardIdsRef = useRef<Set<string>>(new Set());
  const dirtyWorkspaceRef = useRef<boolean>(false);
  const pendingWorkspaceNameRef = useRef<string | undefined>(undefined);
  const seededUidRef = useRef<string | null>(null);
  const [workspaces, setWorkspaces] =
    useState<WorkspaceConfig[]>(INITIAL_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(
    INITIAL_WORKSPACES[0].id
  );
  const [boards, setBoards] = useState<Board[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string>('');
  const [activeSection, setActiveSection] =
    useState<WorkspaceSection>('boards');
  const [activeView, setActiveView] = useState<BoardViewMode>('board');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [automations, setAutomations] =
    useState<AutomationRule[]>(INITIAL_AUTOMATIONS);
  const [integrations, setIntegrations] =
    useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>([]);

  const [filters, setFilters] = useState<BoardFilters>({
    search: '',
    label: 'all',
    memberId: 'all',
    dueFilter: 'all',
  });

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [automationOpen, setAutomationOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(TUTORIAL_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  // Sync theme mode with DOM, localStorage, and OS prefers-color-scheme
  useEffect(() => {
    applyThemeToDocument(themeMode);
    saveThemeMode(themeMode);

    if (
      themeMode !== 'auto' ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => applyThemeToDocument('auto');
    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, [themeMode]);

  // Test Firestore connectivity once on boot when configured
  useEffect(() => {
    if (!isFirebaseConfigured || autostart) return;
    testFirestoreConnection();
  }, [autostart]);

  // Subscribe to Firebase Auth state changes when configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || autostart) return;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUid(fbUser.uid);
        setAuthUser({
          uid: fbUser.uid,
          email: fbUser.email || '',
          name: fbUser.displayName || undefined,
          photoURL: fbUser.photoURL || undefined,
        });
        if (seededUidRef.current !== fbUser.uid) {
          seededUidRef.current = fbUser.uid;
          try {
            await ensureUserProfile(fbUser);
            const seededWsId = await seedInitialWorkspaceIfEmpty({
              uid: fbUser.uid,
              workspaces: INITIAL_WORKSPACES,
              boards: [],
              members: INITIAL_MEMBERS,
              automations: INITIAL_AUTOMATIONS,
              integrations: INITIAL_INTEGRATIONS,
              notifications: [],
              customWorkspaceName: pendingWorkspaceNameRef.current,
            });
            pendingWorkspaceNameRef.current = undefined;
            if (seededWsId) {
              setActiveWorkspaceId(seededWsId);
            }
          } catch (err) {
            console.error('Failed to initialize Firebase workspace:', err);
          }
        }
      } else {
        seededUidRef.current = null;
        setFirebaseUid(null);
        setAuthUser(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to Cloud Firestore workspaces when authenticated
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady || !firebaseUid) return;
    const unsubscribe = subscribeToWorkspaces(firebaseUid, (records) => {
      if (records.length === 0) return;
      setWorkspaces(records.map((r) => r.config));
      const activeRecord =
        records.find((r) => r.config.id === activeWorkspaceId) || records[0];
      if (activeRecord) {
        if (Array.isArray(activeRecord.members) && activeRecord.members.length > 0) {
          setMembers(activeRecord.members);
        }
        if (Array.isArray(activeRecord.automations)) {
          setAutomations(activeRecord.automations);
        }
        if (Array.isArray(activeRecord.integrations)) {
          setIntegrations(activeRecord.integrations);
        }
        if (Array.isArray(activeRecord.notifications)) {
          setNotifications(activeRecord.notifications);
        }
      }
    });
    return () => unsubscribe();
  }, [authReady, firebaseUid, activeWorkspaceId]);

  // Subscribe to Cloud Firestore boards for the active workspace
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady || !firebaseUid || !activeWorkspaceId) {
      return;
    }
    const unsubscribe = subscribeToBoards(
      firebaseUid,
      activeWorkspaceId,
      (remoteBoards) => {
        setBoards(remoteBoards);
      }
    );
    return () => unsubscribe();
  }, [authReady, firebaseUid, activeWorkspaceId]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    if (!authUser) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [authUser]);

  const membersById = useMemo(() => {
    const map: Record<string, Member> = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) || boards[0] || null,
    [boards, activeBoardId]
  );

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  const updateActiveBoard = useCallback(
    (updater: (prev: Board) => Board) => {
      if (!activeBoard) return;
      dirtyBoardIdsRef.current.add(activeBoard.id);
      setBoards((prevBoards) =>
        prevBoards.map((b) => (b.id === activeBoard.id ? updater(b) : b))
      );
    },
    [activeBoard]
  );

  // Flush local board mutations to Firestore (never triggered by incoming onSnapshot)
  useEffect(() => {
    if (
      !isFirebaseConfigured ||
      !firebaseUid ||
      !activeWorkspaceId ||
      dirtyBoardIdsRef.current.size === 0
    ) {
      return;
    }
    const idsToSave = Array.from(dirtyBoardIdsRef.current);
    dirtyBoardIdsRef.current.clear();

    const timer = window.setTimeout(() => {
      idsToSave.forEach((boardId) => {
        const board = boards.find((b) => b.id === boardId);
        if (board) {
          saveBoardDoc(firebaseUid, activeWorkspaceId, board).catch((err) =>
            console.error('Failed to sync board:', err)
          );
        }
      });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [boards, firebaseUid, activeWorkspaceId]);

  // Flush workspace-level mutations (settings, members, automations, integrations, notifications)
  useEffect(() => {
    if (
      !isFirebaseConfigured ||
      !firebaseUid ||
      !dirtyWorkspaceRef.current
    ) {
      return;
    }
    dirtyWorkspaceRef.current = false;

    const timer = window.setTimeout(() => {
      saveWorkspaceDoc(firebaseUid, {
        config: activeWorkspace,
        members,
        automations,
        integrations,
        notifications,
      }).catch((err) => console.error('Failed to sync workspace:', err));
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    activeWorkspace,
    members,
    automations,
    integrations,
    notifications,
    firebaseUid,
  ]);

  const handleMoveCard = useCallback(
    (
      cardId: string,
      sourceListId: string,
      targetListId: string,
      targetIndex?: number
    ) => {
      updateActiveBoard((prev) =>
        moveCardInBoard(prev, cardId, sourceListId, targetListId, targetIndex)
      );
    },
    [updateActiveBoard]
  );

  const handleAddCard = useCallback(
    (
      listId: string,
      title: string,
      options?: {
        assigneeId?: string;
        dueDate?: string;
        labels?: LabelId[];
      }
    ) => {
      if (!activeBoard) return;
      const id = `card-${Date.now()}`;

      updateActiveBoard((prev) => {
        const resolvedList =
          prev.lists.find((l) => l.id === listId) || prev.lists[0];
        const fallbackListId = resolvedList?.id || `list-${Date.now()}`;
        const isDoneList = resolvedList?.title.toLowerCase() === 'done';

        const newCard: TaskCard = {
          id,
          title,
          description: '',
          labels:
            options?.labels && options.labels.length > 0
              ? options.labels
              : ['Planning'],
          dueDate: options?.dueDate ?? '2026-12-14',
          completed: Boolean(isDoneList),
          assigneeId: options?.assigneeId || members[0]?.id || 'priya',
          checklist: [],
          comments: [],
          attachments: [],
          customFields: [],
        };

        const nextLists = resolvedList
          ? prev.lists.map((lst) =>
              lst.id === resolvedList.id
                ? { ...lst, cardIds: [...lst.cardIds, id] }
                : lst
            )
          : [{ id: fallbackListId, title: 'To Do', cardIds: [id] }];

        return {
          ...prev,
          cards: { ...prev.cards, [id]: newCard },
          lists: nextLists,
        };
      });
    },
    [activeBoard, members, updateActiveBoard]
  );

  const handleAddList = useCallback(
    (title: string) => {
      const id = `list-${Date.now()}`;
      updateActiveBoard((prev) => ({
        ...prev,
        lists: [...prev.lists, { id, title, cardIds: [] }],
      }));
    },
    [updateActiveBoard]
  );

  const handleCreateBoard = useCallback(
    (payload: {
      title: string;
      visibility: Board['visibility'];
      template: 'blank' | 'kanban';
    }) => {
      const now = Date.now();
      const boardId = `board-${now}`;
      const newBoard: Board = {
        id: boardId,
        title: payload.title,
        starred: false,
        visibility: payload.visibility,
        lists:
          payload.template === 'kanban'
            ? [
                { id: `list-${now}-1`, title: 'Backlog', cardIds: [] },
                {
                  id: `list-${now}-2`,
                  title: 'In Progress',
                  wipLimit: 4,
                  cardIds: [],
                },
                { id: `list-${now}-3`, title: 'Done', cardIds: [] },
              ]
            : [],
        cards: {},
      };
      dirtyBoardIdsRef.current.add(boardId);
      setBoards((prev) => [...prev, newBoard]);
      setActiveBoardId(boardId);
      setActiveSection('boards');
      setActiveView('board');
      setSelectedCardId(null);
    },
    []
  );

  const handleAddStarterLists = useCallback(() => {
    const now = Date.now();
    updateActiveBoard((prev) => {
      if (prev.lists.length > 0) return prev;
      return {
        ...prev,
        lists: [
          { id: `list-${now}-1`, title: 'Backlog', cardIds: [] },
          {
            id: `list-${now}-2`,
            title: 'In Progress',
            wipLimit: 4,
            cardIds: [],
          },
          { id: `list-${now}-3`, title: 'Done', cardIds: [] },
        ],
      };
    });
  }, [updateActiveBoard]);

  const handleUpdateCard = useCallback(
    (cardId: string, updater: (prev: TaskCard) => TaskCard) => {
      updateActiveBoard((prev) => {
        const existing = prev.cards[cardId];
        if (!existing) return prev;
        return {
          ...prev,
          cards: { ...prev.cards, [cardId]: updater(existing) },
        };
      });
    },
    [updateActiveBoard]
  );

  const handleCopyCard = useCallback(
    (cardId: string, listId: string) => {
      updateActiveBoard((prev) => {
        const original = prev.cards[cardId];
        if (!original) return prev;
        const copyId = `card-${Date.now()}`;
        const copyCard: TaskCard = {
          ...original,
          id: copyId,
          title: `${original.title} (Copy)`,
          checklist: original.checklist.map((item, idx) => ({
            ...item,
            id: `${copyId}-chk-${idx}`,
          })),
          comments: [],
        };
        return {
          ...prev,
          cards: { ...prev.cards, [copyId]: copyCard },
          lists: prev.lists.map((lst) =>
            lst.id === listId
              ? { ...lst, cardIds: [...lst.cardIds, copyId] }
              : lst
          ),
        };
      });
    },
    [updateActiveBoard]
  );

  const handleArchiveCard = useCallback(
    (cardId: string) => {
      updateActiveBoard((prev) => {
        const existing = prev.cards[cardId];
        if (!existing) return prev;
        return {
          ...prev,
          cards: {
            ...prev.cards,
            [cardId]: { ...existing, archived: true },
          },
          lists: prev.lists.map((lst) => ({
            ...lst,
            cardIds: lst.cardIds.filter((id) => id !== cardId),
          })),
        };
      });
    },
    [updateActiveBoard]
  );

  const handleInviteMember = useCallback(
    (name: string, email: string, accessRole: MemberRole) => {
      const parts = name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();
      const newMember: Member = {
        id: `member-${Date.now()}`,
        name,
        roleTitle: 'Product Collaborator',
        email,
        accessRole,
        avatarUrl: '',
        initials,
      };
      dirtyWorkspaceRef.current = true;
      setMembers((prev) => [...prev, newMember]);
    },
    []
  );

  const handleUpdateMemberRole = useCallback(
    (memberId: string, accessRole: MemberRole) => {
      dirtyWorkspaceRef.current = true;
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, accessRole } : m))
      );
    },
    []
  );

  const selectedCardInfo = useMemo(() => {
    if (!selectedCardId || !activeBoard) return null;
    const card = activeBoard.cards[selectedCardId];
    if (!card || card.archived) return null;
    const list = activeBoard.lists.find((l) => l.cardIds.includes(selectedCardId));
    return {
      card,
      listId: list?.id || activeBoard.lists[0]?.id || '',
      listTitle: list?.title || 'Backlog',
    };
  }, [selectedCardId, activeBoard]);

  const activeUserMember = useMemo(() => {
    if (!authUser) return members[0];
    const matched = members.find(
      (m) => m.email.toLowerCase() === authUser.email.toLowerCase()
    );
    if (matched) return matched;
    const rawName =
      authUser.name ||
      authUser.email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const parts = rawName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : rawName.slice(0, 2).toUpperCase();
    return {
      ...members[0],
      name: rawName,
      email: authUser.email,
      avatarUrl: authUser.photoURL || '',
      initials,
    };
  }, [authUser, members]);

  const handleLoginSuccess = useCallback(
    (user: { email: string; name?: string; workspaceName?: string }) => {
      if (isFirebaseConfigured) {
        if (user.workspaceName) {
          pendingWorkspaceNameRef.current = user.workspaceName;
        }
        return;
      }

      const nextUser: AuthUser = { email: user.email, name: user.name };
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
      } catch {
        // Ignore storage restrictions
      }
      if (user.workspaceName) {
        const slug =
          user.workspaceName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'workspace';
        const newWs: WorkspaceConfig = {
          id: `ws-${Date.now()}`,
          name: user.workspaceName,
          slug,
          url: `tasks.webvi.be/${slug}`,
          defaultVisibility: 'Team Visible',
          archived: false,
        };
        setWorkspaces((prev) => [newWs, ...prev]);
        setActiveWorkspaceId(newWs.id);
      }
      setBoards([]);
      setActiveBoardId('');
      setSelectedCardId(null);
      setTutorialOpen(true);
      setAuthUser(nextUser);
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    setSelectedCardId(null);
    setCommandOpen(false);
    setQuickCreateOpen(false);
    setCreateBoardOpen(false);
    setInviteOpen(false);
    setAutomationOpen(false);

    if (isFirebaseConfigured && auth) {
      try {
        await firebaseSignOut(auth);
      } catch (err) {
        console.error('Sign out failed:', err);
      }
      return;
    }

    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setAuthUser(null);
  }, []);

  const handleDismissTutorial = useCallback(() => {
    setTutorialOpen(false);
    try {
      window.localStorage.setItem(TUTORIAL_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleOpenTutorial = useCallback(() => {
    setTutorialOpen(true);
    try {
      window.localStorage.removeItem(TUTORIAL_DISMISSED_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9] dark:bg-[#0B1120] text-[#475569] dark:text-[#94A3B8]">
        <div className="w-7 h-7 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" aria-label="Loading workspace" />
      </div>
    );
  }

  if (!authUser) {
    return (
      <LoginPage
        themeMode={themeMode}
        onChangeTheme={setThemeMode}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F4F6F9] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* Persistent 56px Top Navigation Bar */}
      <TopNav
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={setActiveWorkspaceId}
        themeMode={themeMode}
        onChangeTheme={setThemeMode}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenQuickCreate={() => {
          if (!activeBoard) {
            setCreateBoardOpen(true);
          } else {
            setQuickCreateOpen(true);
          }
        }}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        notifications={notifications}
        membersById={membersById}
        currentUser={activeUserMember}
        onMarkAllRead={() => {
          dirtyWorkspaceRef.current = true;
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }}
        onSelectNotification={(notif) => {
          dirtyWorkspaceRef.current = true;
          setNotifications((prev) =>
            prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
          );
          setActiveBoardId(notif.boardId);
          setActiveSection('boards');
          if (notif.cardId) {
            setSelectedCardId(notif.cardId);
          }
        }}
        onOpenSettings={() => setActiveSection('settings')}
        onSignOut={handleSignOut}
        hasBoards={boards.length > 0}
      />

      {/* Main App Body: Sidebar + Content Viewport */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          activeView={activeView}
          onSelectView={setActiveView}
          boards={boards}
          activeBoardId={activeBoard?.id || ''}
          onSelectBoard={(id) => {
            setActiveBoardId(id);
            setSelectedCardId(null);
          }}
          onOpenCreateBoard={() => setCreateBoardOpen(true)}
          tutorialOpen={tutorialOpen}
          onOpenTutorial={handleOpenTutorial}
          workspaceDomain="tasks.webvi.be"
        />

        <main className="flex-1 min-w-0 flex flex-col overflow-y-auto lg:overflow-hidden bg-[#F4F6F9] dark:bg-[#0B1120]">
          {activeSection === 'boards' && (
            <>
              <TutorialPhase
                open={tutorialOpen}
                boards={boards}
                activeBoard={activeBoard}
                onDismiss={handleDismissTutorial}
                onComplete={handleDismissTutorial}
                onOpenCreateBoard={() => setCreateBoardOpen(true)}
                onAddStarterLists={handleAddStarterLists}
                onOpenQuickCreate={() => setQuickCreateOpen(true)}
                onSwitchView={(view) => {
                  setActiveSection('boards');
                  setActiveView(view);
                }}
                onOpenCommandPalette={() => setCommandOpen(true)}
              />

              {!activeBoard ? (
                <EmptyBoardsState
                  workspaceName={activeWorkspace.name}
                  tutorialOpen={tutorialOpen}
                  onOpenCreateBoard={() => setCreateBoardOpen(true)}
                  onOpenTutorial={handleOpenTutorial}
                />
              ) : (
                <>
                  <BoardSubHeader
                    board={activeBoard}
                    members={members}
                    filters={filters}
                    onUpdateFilters={setFilters}
                    onRenameBoard={(title) =>
                      updateActiveBoard((prev) => ({ ...prev, title }))
                    }
                    onToggleStar={() =>
                      updateActiveBoard((prev) => ({
                        ...prev,
                        starred: !prev.starred,
                      }))
                    }
                    onOpenInvite={() => setInviteOpen(true)}
                    onOpenAutomation={() => setAutomationOpen(true)}
                  />

                  {activeView === 'board' && (
                    <KanbanBoardView
                      board={activeBoard}
                      filters={filters}
                      membersById={membersById}
                      onOpenCard={(id) => setSelectedCardId(id)}
                      onAddCard={(listId, title) => handleAddCard(listId, title)}
                      onAddList={handleAddList}
                      onMoveCard={handleMoveCard}
                      onUpdateWipLimit={(listId, wipLimit) =>
                        updateActiveBoard((prev) => ({
                          ...prev,
                          lists: prev.lists.map((l) =>
                            l.id === listId ? { ...l, wipLimit } : l
                          ),
                        }))
                      }
                    />
                  )}

                  {activeView === 'table' && (
                    <TableView
                      board={activeBoard}
                      filters={filters}
                      membersById={membersById}
                      onOpenCard={(id) => setSelectedCardId(id)}
                      onResetFilters={() =>
                        setFilters({
                          search: '',
                          label: 'all',
                          memberId: 'all',
                          dueFilter: 'all',
                        })
                      }
                    />
                  )}

                  {activeView === 'calendar' && (
                    <CalendarView
                      board={activeBoard}
                      filters={filters}
                      onOpenCard={(id) => setSelectedCardId(id)}
                    />
                  )}
                </>
              )}
            </>
          )}

          {activeSection === 'members' && (
            <MembersView
              members={members}
              activeBoard={activeBoard}
              onUpdateMemberRole={handleUpdateMemberRole}
              onOpenInvite={() => setInviteOpen(true)}
            />
          )}

          {activeSection === 'settings' && (
            <WorkspaceSettingsView
              workspace={activeWorkspace}
              members={members}
              integrations={integrations}
              onUpdateWorkspace={(updated) => {
                dirtyWorkspaceRef.current = true;
                setWorkspaces((prev) =>
                  prev.map((w) => (w.id === updated.id ? updated : w))
                );
              }}
              onUpdateMemberRole={handleUpdateMemberRole}
              onOpenInvite={() => setInviteOpen(true)}
              onToggleIntegration={(id) => {
                dirtyWorkspaceRef.current = true;
                setIntegrations((prev) =>
                  prev.map((item) =>
                    item.id === id
                      ? { ...item, connected: !item.connected }
                      : item
                  )
                );
              }}
              onArchiveWorkspace={() => {
                dirtyWorkspaceRef.current = true;
                setWorkspaces((prev) =>
                  prev.map((w) =>
                    w.id === activeWorkspace.id ? { ...w, archived: true } : w
                  )
                );
              }}
            />
          )}
        </main>
      </div>

      {/* Minimal Footer */}
      <Footer workspaceDomain="tasks.webvi.be" />

      {/* Card Detail Modal */}
      {selectedCardInfo && activeBoard && (
        <CardDetailModal
          card={selectedCardInfo.card}
          listId={selectedCardInfo.listId}
          listTitle={selectedCardInfo.listTitle}
          lists={activeBoard.lists}
          members={members}
          membersById={membersById}
          currentUser={members[0]}
          integrations={integrations}
          onClose={() => setSelectedCardId(null)}
          onUpdateCard={handleUpdateCard}
          onMoveCard={(cardId, src, tgt) => handleMoveCard(cardId, src, tgt)}
          onCopyCard={handleCopyCard}
          onArchiveCard={handleArchiveCard}
        />
      )}

      {/* Command Palette Overlay */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        boards={boards}
        membersById={membersById}
        onSelectCard={(boardId, cardId) => {
          setActiveBoardId(boardId);
          setActiveSection('boards');
          setSelectedCardId(cardId);
        }}
        onSwitchView={(view) => {
          setActiveSection('boards');
          setActiveView(view);
        }}
        onChangeTheme={setThemeMode}
        onOpenQuickCreate={() => {
          if (!activeBoard) {
            setCreateBoardOpen(true);
          } else {
            setQuickCreateOpen(true);
          }
        }}
        onOpenCreateBoard={() => setCreateBoardOpen(true)}
      />

      {/* Quick Create Modal */}
      <QuickCreateModal
        open={quickCreateOpen}
        lists={activeBoard?.lists || []}
        members={members}
        onClose={() => setQuickCreateOpen(false)}
        onCreate={({ title, listId, assigneeId, dueDate, labels }) => {
          setActiveSection('boards');
          handleAddCard(listId, title, { assigneeId, dueDate, labels });
        }}
      />

      {/* Create Board Modal */}
      <CreateBoardModal
        open={createBoardOpen}
        onClose={() => setCreateBoardOpen(false)}
        onCreateBoard={handleCreateBoard}
      />

      {/* Invite Member Modal */}
      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInviteMember}
      />

      {/* Automation Rules Modal */}
      <AutomationModal
        open={automationOpen}
        rules={automations}
        onClose={() => setAutomationOpen(false)}
        onToggleRule={(ruleId) => {
          dirtyWorkspaceRef.current = true;
          setAutomations((prev) =>
            prev.map((r) =>
              r.id === ruleId ? { ...r, enabled: !r.enabled } : r
            )
          );
        }}
      />
    </div>
  );
}
