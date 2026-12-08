import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AutomationRule,
  Board,
  IntegrationItem,
  Member,
  WorkspaceConfig,
  WorkspaceNotification,
} from '../types/kanban';
import { auth, db } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface FirestoreWorkspaceRecord {
  config: WorkspaceConfig;
  members: Member[];
  automations: AutomationRule[];
  integrations: IntegrationItem[];
  notifications: WorkspaceNotification[];
  ownerId: string;
  updatedAt?: unknown;
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!db) return;
  const userPath = `users/${user.uid}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'TaskVibe User',
        photoURL: user.photoURL || '',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function seedInitialWorkspaceIfEmpty(params: {
  uid: string;
  workspaces: WorkspaceConfig[];
  boards: Board[];
  members: Member[];
  automations: AutomationRule[];
  integrations: IntegrationItem[];
  notifications: WorkspaceNotification[];
  customWorkspaceName?: string;
}): Promise<string | null> {
  const firestore = db;
  if (!firestore) return null;
  const {
    uid,
    workspaces,
    boards,
    members,
    automations,
    integrations,
    notifications,
    customWorkspaceName,
  } = params;

  const wsCollectionPath = `users/${uid}/workspaces`;
  try {
    const existingSnap = await getDocs(
      query(collection(firestore, wsCollectionPath), limit(1))
    );
    if (!existingSnap.empty) {
      return existingSnap.docs[0].id;
    }

    const primaryWs = workspaces[0];
    const targetWorkspace: WorkspaceConfig = customWorkspaceName
      ? {
          ...primaryWs,
          name: customWorkspaceName,
          slug:
            customWorkspaceName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') || primaryWs.slug,
          url: `tasks.webvi.be/${
            customWorkspaceName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') || primaryWs.slug
          }`,
        }
      : primaryWs;

    const batch = writeBatch(firestore);
    const wsRef = doc(firestore, wsCollectionPath, targetWorkspace.id);
    batch.set(wsRef, {
      config: targetWorkspace,
      members,
      automations,
      integrations,
      notifications,
      ownerId: uid,
      updatedAt: serverTimestamp(),
    });

    const boardsCollectionPath = `${wsCollectionPath}/${targetWorkspace.id}/boards`;
    if (boards.length > 0) {
      boards.slice(0, 5).forEach((board) => {
        const boardRef = doc(firestore, boardsCollectionPath, board.id);
        batch.set(boardRef, {
          ...board,
          ownerId: uid,
          updatedAt: serverTimestamp(),
        });
      });
    }

    await batch.commit();
    return targetWorkspace.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, wsCollectionPath);
  }
}

export function subscribeToWorkspaces(
  uid: string,
  onData: (records: FirestoreWorkspaceRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!db) return () => {};
  const wsPath = `users/${uid}/workspaces`;
  const q = query(collection(db, wsPath), limit(20));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map(
        (d) => d.data() as FirestoreWorkspaceRecord
      );
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, wsPath);
      }
    }
  );
}

export function subscribeToBoards(
  uid: string,
  workspaceId: string,
  onData: (boards: Board[]) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!db || !workspaceId) return () => {};
  const boardsPath = `users/${uid}/workspaces/${workspaceId}/boards`;
  const q = query(collection(db, boardsPath), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const boards = snapshot.docs.map((d) => {
        const data = d.data() as Board & { ownerId?: string; updatedAt?: unknown };
        return {
          id: data.id || d.id,
          title: data.title,
          starred: Boolean(data.starred),
          visibility: data.visibility || 'Team Visible',
          lists: Array.isArray(data.lists) ? data.lists : [],
          cards: data.cards || {},
        } satisfies Board;
      });
      onData(boards);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, boardsPath);
      }
    }
  );
}

export async function saveWorkspaceDoc(
  uid: string,
  record: Omit<FirestoreWorkspaceRecord, 'ownerId' | 'updatedAt'>
): Promise<void> {
  if (!db) return;
  const docPath = `users/${uid}/workspaces/${record.config.id}`;
  try {
    await setDoc(
      doc(db, docPath),
      {
        ...record,
        ownerId: uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveBoardDoc(
  uid: string,
  workspaceId: string,
  board: Board
): Promise<void> {
  if (!db || !workspaceId) return;
  const docPath = `users/${uid}/workspaces/${workspaceId}/boards/${board.id}`;
  try {
    await setDoc(
      doc(db, docPath),
      {
        ...board,
        ownerId: uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteWorkspaceDoc(
  uid: string,
  workspaceId: string
): Promise<void> {
  if (!db || !workspaceId) return;
  const firestore = db;
  const wsPath = `users/${uid}/workspaces/${workspaceId}`;
  try {
    const boardsSnap = await getDocs(collection(firestore, `${wsPath}/boards`));
    if (!boardsSnap.empty) {
      const batch = writeBatch(firestore);
      boardsSnap.docs.forEach((bDoc) => {
        batch.delete(bDoc.ref);
      });
      await batch.commit();
    }
    const batchWs = writeBatch(firestore);
    batchWs.delete(doc(firestore, wsPath));
    await batchWs.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, wsPath);
  }
}

export async function deleteAllUserFirestoreData(uid: string): Promise<void> {
  if (!db || !uid) return;
  const firestore = db;
  const wsCollectionPath = `users/${uid}/workspaces`;
  const wsSnap = await getDocs(collection(firestore, wsCollectionPath));
  for (const wsDoc of wsSnap.docs) {
    await deleteWorkspaceDoc(uid, wsDoc.id);
  }
  try {
    const batchUser = writeBatch(firestore);
    batchUser.delete(doc(firestore, 'users', uid));
    await batchUser.commit();
  } catch {
    // Older deployed rules may disallow user root deletion; subcollections are already removed.
  }
}
