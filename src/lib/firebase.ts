import { initializeApp } from 'firebase/app';
import { getAuth, signOut, type User } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDocFromServer,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { getMessaging, getToken, onMessage, isSupported, Messaging } from 'firebase/messaging';
import firebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_EMAIL = 'ogemezur61@gmail.com';

const app = initializeApp(firebaseConfig);

function createFirestoreDb() {
  const localCache = (() => {
    try {
      if (typeof window !== 'undefined' && !('indexedDB' in window)) {
        return memoryLocalCache();
      }
      return persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      });
    } catch (err) {
      console.warn('Persistent Firestore cache unavailable, falling back to memory cache:', err);
      return memoryLocalCache();
    }
  })();

  return initializeFirestore(
    app,
    {
      localCache,
      experimentalAutoDetectLongPolling: true,
    },
    firebaseConfig.firestoreDatabaseId
  );
}

export const db = createFirestoreDb();

export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error) {
      const msg = error.message;
      if (msg.includes('the client is offline') || msg.includes('Could not reach Cloud Firestore')) {
        console.warn('Firestore operating in offline cache mode until connection recovers.');
      }
    }
  }
}
testConnection();

export type AnnouncementPriority = 'normal' | 'strict';

export interface AnnouncementLink {
  label?: string;
  url: string;
}

export const MAX_ANNOUNCEMENT_LINKS = 25;

export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject dangerous schemes
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString().slice(0, 300);
  } catch {
    return null;
  }
}

export function extractUrlsFromText(raw: string): string[] {
  if (!raw || !raw.trim()) return [];
  const tokens = raw
    .split(/[\s,;\n\r]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const result: string[] = [];
  const seen = new Set<string>();
  for (const token of tokens) {
    const cleaned = token.replace(/^[(\["'<]+|[)\]"'>.,;:!?]+$/g, '');
    const normalized = normalizeSafeUrl(cleaned);
    if (normalized && !seen.has(normalized) && result.length < MAX_ANNOUNCEMENT_LINKS) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

export function buildNotificationTargetUrl(options?: {
  targetSection?: string;
  targetUrl?: string;
}): string {
  const section = options?.targetSection?.trim();
  if (section) {
    return `/?openSection=${encodeURIComponent(section)}`;
  }
  const url = options?.targetUrl?.trim();
  if (url) {
    return normalizeSafeUrl(url) || '/';
  }
  return '/';
}

export function sanitizeAnnouncementLinks(
  rawLinks?: AnnouncementLink[],
  fallbackUrl?: string
): AnnouncementLink[] {
  const result: AnnouncementLink[] = [];
  const seen = new Set<string>();

  const pushLink = (urlRaw: string, labelRaw?: string) => {
    const safeUrl = normalizeSafeUrl(urlRaw);
    if (!safeUrl || seen.has(safeUrl) || result.length >= MAX_ANNOUNCEMENT_LINKS) {
      return;
    }
    seen.add(safeUrl);
    const cleanLabel = labelRaw?.trim().slice(0, 80);
    result.push(cleanLabel ? { label: cleanLabel, url: safeUrl } : { url: safeUrl });
  };

  if (Array.isArray(rawLinks)) {
    for (const item of rawLinks) {
      if (item && typeof item.url === 'string') {
        pushLink(item.url, typeof item.label === 'string' ? item.label : undefined);
      }
    }
  }

  if (result.length === 0 && typeof fallbackUrl === 'string' && fallbackUrl.trim()) {
    pushLink(fallbackUrl);
  }

  return result;
}

export function getAnnouncementLinks(item: {
  targetUrl?: string;
  links?: AnnouncementLink[];
}): AnnouncementLink[] {
  return sanitizeAnnouncementLinks(item.links, item.targetUrl);
}

export interface LiveAnnouncement {
  id: string;
  title: string;
  body: string;
  tag: string;
  priority: AnnouncementPriority;
  targetUrl?: string;
  links?: AnnouncementLink[];
  targetSection?: string;
  targetSectionLabel?: string;
  notifyVersion?: number;
  authorId: string;
  createdAt: Timestamp | null;
  createdAtMs?: number;
  updatedAt?: Timestamp | null;
  updatedAtMs?: number;
}

export function subscribeToAnnouncements(
  onData: (items: LiveAnnouncement[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'announcements';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: LiveAnnouncement[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rawPriority = data.priority === 'strict' || data.tag === 'إشعار صارم' ? 'strict' : 'normal';
        const rawLinks = Array.isArray(data.links)
          ? (data.links as AnnouncementLink[])
          : undefined;
        const targetUrl = data.targetUrl ? String(data.targetUrl) : undefined;
        const links = sanitizeAnnouncementLinks(rawLinks, targetUrl);
        const updatedTs = (data.updatedAt as Timestamp) || null;
        return {
          id: d.id,
          title: String(data.title || ''),
          body: String(data.body || ''),
          tag: String(data.tag || 'تنبيه'),
          priority: rawPriority,
          targetUrl: targetUrl || links[0]?.url,
          links: links.length > 0 ? links : undefined,
          targetSection: data.targetSection ? String(data.targetSection).slice(0, 80) : undefined,
          targetSectionLabel: data.targetSectionLabel
            ? String(data.targetSectionLabel).slice(0, 80)
            : undefined,
          notifyVersion:
            typeof data.notifyVersion === 'number' && data.notifyVersion >= 1
              ? Math.floor(data.notifyVersion)
              : 1,
          authorId: String(data.authorId || ''),
          createdAt: (data.createdAt as Timestamp) || null,
          updatedAt: updatedTs,
          updatedAtMs: updatedTs?.toMillis?.() ?? undefined,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function publishAnnouncement(payload: {
  title: string;
  body: string;
  tag: string;
  priority?: AnnouncementPriority;
  targetUrl?: string;
  links?: AnnouncementLink[];
  targetSection?: string;
  targetSectionLabel?: string;
}) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول بحساب المشرف أولاً.');
  }

  const title = payload.title.trim().slice(0, 140);
  const body = payload.body.trim().slice(0, 500);
  const tag = payload.tag.trim().slice(0, 40) || 'هام';
  const priority: AnnouncementPriority = payload.priority === 'strict' ? 'strict' : 'normal';
  const sanitizedLinks = sanitizeAnnouncementLinks(payload.links, payload.targetUrl);
  const targetUrl = sanitizedLinks[0]?.url;
  const targetSection = payload.targetSection?.trim().slice(0, 80);
  const targetSectionLabel = payload.targetSectionLabel?.trim().slice(0, 80);

  if (title.length < 2 || body.length < 2) {
    throw new Error('يرجى إدخال عنوان ومحتوى صالحين للإشعار.');
  }

  const announcementId = `ann_${Date.now()}`;
  const path = `announcements/${announcementId}`;

  const docData: Record<string, unknown> = {
    title,
    body,
    tag,
    priority,
    notifyVersion: 1,
    authorId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (targetUrl) {
    docData.targetUrl = targetUrl;
  }
  if (sanitizedLinks.length > 0) {
    docData.links = sanitizedLinks.map((l) =>
      l.label ? { label: l.label, url: l.url } : { url: l.url }
    );
  }
  if (targetSection) {
    docData.targetSection = targetSection;
    if (targetSectionLabel) {
      docData.targetSectionLabel = targetSectionLabel;
    }
  }

  try {
    await setDoc(doc(db, 'announcements', announcementId), docData);
    return announcementId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAnnouncement(
  announcementId: string,
  payload: {
    title: string;
    body: string;
    tag: string;
    priority?: AnnouncementPriority;
    targetUrl?: string;
    links?: AnnouncementLink[];
    targetSection?: string;
    targetSectionLabel?: string;
    currentNotifyVersion?: number;
    reNotify?: boolean;
  }
) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول بحساب المشرف أولاً.');
  }

  const cleanId = announcementId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const title = payload.title.trim().slice(0, 140);
  const body = payload.body.trim().slice(0, 500);
  const tag = payload.tag.trim().slice(0, 40) || 'هام';
  const priority: AnnouncementPriority = payload.priority === 'strict' ? 'strict' : 'normal';
  const sanitizedLinks = sanitizeAnnouncementLinks(payload.links, payload.targetUrl);
  const targetUrl = sanitizedLinks[0]?.url;
  const targetSection = payload.targetSection?.trim().slice(0, 80);
  const targetSectionLabel = payload.targetSectionLabel?.trim().slice(0, 80);
  const baseVersion = Math.max(1, Math.floor(payload.currentNotifyVersion || 1));
  const nextVersion = payload.reNotify ? Math.min(1000000, baseVersion + 1) : baseVersion;

  if (title.length < 2 || body.length < 2) {
    throw new Error('يرجى إدخال عنوان ومحتوى صالحين للإشعار.');
  }

  const path = `announcements/${cleanId}`;
  const updateData: Record<string, unknown> = {
    title,
    body,
    tag,
    priority,
    notifyVersion: nextVersion,
    updatedAt: serverTimestamp(),
    targetUrl: targetUrl ? targetUrl : deleteField(),
    links:
      sanitizedLinks.length > 0
        ? sanitizedLinks.map((l) => (l.label ? { label: l.label, url: l.url } : { url: l.url }))
        : deleteField(),
    targetSection: targetSection ? targetSection : deleteField(),
    targetSectionLabel: targetSection && targetSectionLabel ? targetSectionLabel : deleteField(),
  };

  try {
    await updateDoc(doc(db, 'announcements', cleanId), updateData);
    return { id: cleanId, notifyVersion: nextVersion };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeAnnouncement(announcementId: string) {
  const path = `announcements/${announcementId}`;
  try {
    await deleteDoc(doc(db, 'announcements', announcementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePushSubscription(params: {
  userId: string;
  fcmToken: string;
  notificationsEnabled: boolean;
}) {
  const path = `push_subscriptions/${params.userId}`;
  try {
    await setDoc(
      doc(db, 'push_subscriptions', params.userId),
      {
        userId: params.userId,
        fcmToken: params.fcmToken.slice(0, 512),
        platform: (navigator.userAgent || 'web').slice(0, 64),
        notificationsEnabled: params.notificationsEnabled,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function checkIsAdminEmailString(email: string, extraAdminEmails: string[] = []): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === ADMIN_EMAIL.toLowerCase()) return true;
  return extraAdminEmails.some((item) => item.trim().toLowerCase() === normalized);
}

export async function signOutUser() {
  return signOut(auth);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.email || user.emailVerified !== true) return false;
  const emailLower = user.email.toLowerCase();
  if (emailLower === ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admin_emails', emailLower));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface AdminEmailItem {
  email: string;
  addedBy: string;
  createdAt: Timestamp | null;
}

export function subscribeToAdminEmails(
  onData: (items: AdminEmailItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'admin_emails';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AdminEmailItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          email: String(data.email || d.id),
          addedBy: String(data.addedBy || ''),
          createdAt: (data.createdAt as Timestamp) || null,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function addAdminEmail(emailInput: string) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول بحساب المشرف أولاً.');
  }

  const normalized = emailInput.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(normalized) || normalized.length > 120) {
    throw new Error('يرجى إدخال بريد إلكتروني صحيح.');
  }

  const path = `admin_emails/${normalized}`;
  try {
    await setDoc(doc(db, 'admin_emails', normalized), {
      email: normalized,
      addedBy: user.uid,
      createdAt: serverTimestamp(),
    });
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const path = `admin_emails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'admin_emails', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface RegisteredStudentItem {
  id: string;
  studentKey: string;
  displayName: string;
  levelBadge: string;
  avatarData?: string;
  isOnline: boolean;
  lastActiveAt: Timestamp | null;
  lastActiveAtMs?: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const VALID_AVATAR_REGEX = /^(preset:[a-z0-9-]+|data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+)$/;

export function sanitizeAvatarData(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 16000) return undefined;
  if (!VALID_AVATAR_REGEX.test(trimmed)) return undefined;
  return trimmed;
}

export function deriveStudentKey(identifier: string): string {
  const normalized = identifier.trim().toLowerCase() || 'guest';
  let h1 = 2166136261;
  let h2 = 3735928559;
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 16777619);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 2654435761);
  }
  const part1 = (h1 >>> 0).toString(36);
  const part2 = (h2 >>> 0).toString(36);
  return `stu_${part1}_${part2}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function subscribeToRegisteredStudents(
  onData: (items: RegisteredStudentItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'registered_students';
  const q = query(collection(db, path), orderBy('lastActiveAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: RegisteredStudentItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const lastTs = (data.lastActiveAt as Timestamp) || null;
        return {
          id: d.id,
          studentKey: String(data.studentKey || d.id),
          displayName: String(data.displayName || 'طالب مسجل'),
          levelBadge: String(data.levelBadge || 'متعلم ONEFD'),
          avatarData: sanitizeAvatarData(
            typeof data.avatarData === 'string' ? data.avatarData : undefined
          ),
          isOnline: Boolean(data.isOnline),
          lastActiveAt: lastTs,
          lastActiveAtMs: lastTs?.toMillis?.() ?? Date.now(),
          createdAt: (data.createdAt as Timestamp) || null,
          updatedAt: (data.updatedAt as Timestamp) || null,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function upsertRegisteredStudent(params: {
  studentKey: string;
  displayName: string;
  levelBadge?: string;
  avatarData?: string;
  isOnline: boolean;
}) {
  const cleanKey = params.studentKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const cleanName = params.displayName.trim().slice(0, 80);
  const cleanLevel = (params.levelBadge || 'متعلم ONEFD').trim().slice(0, 40) || 'متعلم ONEFD';
  const cleanAvatar = sanitizeAvatarData(params.avatarData);

  if (cleanKey.length < 4) {
    throw new Error('معرّف الطالب غير صالح.');
  }
  if (cleanName.length < 2) {
    throw new Error('يرجى إدخال اسم الطالب (حرفان على الأقل).');
  }

  const docRef = doc(db, 'registered_students', cleanKey);
  const path = `registered_students/${cleanKey}`;

  const getServerOrCachedSnap = async () => {
    return await getDoc(docRef);
  };

  const withAvatar = (obj: Record<string, unknown>) => {
    if (cleanAvatar) obj.avatarData = cleanAvatar;
    return obj;
  };

  try {
    const snap = await getServerOrCachedSnap();
    if (!snap.exists()) {
      try {
        await setDoc(
          docRef,
          withAvatar({
            studentKey: cleanKey,
            displayName: cleanName,
            levelBadge: cleanLevel,
            isOnline: params.isOnline,
            lastActiveAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      } catch (writeErr) {
        const msg = writeErr instanceof Error ? writeErr.message : String(writeErr);
        if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
          const retrySnap = await getServerOrCachedSnap();
          if (retrySnap.exists()) {
            const existingData = retrySnap.data();
            if (existingData?.createdAt && existingData?.studentKey === cleanKey) {
              await updateDoc(
                docRef,
                withAvatar({
                  displayName: cleanName,
                  levelBadge: cleanLevel,
                  isOnline: params.isOnline,
                  lastActiveAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                })
              );
            } else {
              await setDoc(
                docRef,
                withAvatar({
                  studentKey: cleanKey,
                  displayName: cleanName,
                  levelBadge: cleanLevel,
                  isOnline: params.isOnline,
                  lastActiveAt: serverTimestamp(),
                  createdAt: existingData?.createdAt || serverTimestamp(),
                  updatedAt: serverTimestamp(),
                })
              );
            }
            return cleanKey;
          }
        }
        throw writeErr;
      }
    } else {
      const existingData = snap.data();
      if (existingData?.createdAt && existingData?.studentKey === cleanKey) {
        await updateDoc(
          docRef,
          withAvatar({
            displayName: cleanName,
            levelBadge: cleanLevel,
            isOnline: params.isOnline,
            lastActiveAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        await setDoc(
          docRef,
          withAvatar({
            studentKey: cleanKey,
            displayName: cleanName,
            levelBadge: cleanLevel,
            isOnline: params.isOnline,
            lastActiveAt: serverTimestamp(),
            createdAt: existingData?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    }
    return cleanKey;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentPresenceOnly(studentKey: string, isOnline: boolean) {
  const cleanKey = studentKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  if (cleanKey.length < 4) return;
  const docRef = doc(db, 'registered_students', cleanKey);
  const path = `registered_students/${cleanKey}`;
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    const existingData = snap.data();
    if (!existingData?.createdAt || existingData?.studentKey !== cleanKey) {
      await setDoc(docRef, {
        studentKey: cleanKey,
        displayName: String(existingData?.displayName || 'طالب مسجل').slice(0, 80),
        levelBadge: String(existingData?.levelBadge || 'متعلم ONEFD').slice(0, 40),
        isOnline,
        lastActiveAt: serverTimestamp(),
        createdAt: existingData?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }
    await updateDoc(docRef, {
      isOnline,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('not-found') || msg.includes('No document to update')) {
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeRegisteredStudent(studentKey: string) {
  const cleanKey = studentKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `registered_students/${cleanKey}`;
  try {
    await deleteDoc(doc(db, 'registered_students', cleanKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export type BuiltInChatRoomId = 'general' | 'middle' | 'secondary' | 'bac';
export type ChatRoomId = BuiltInChatRoomId | (string & {});

export type ChatGroupScope =
  | 'all'
  | 'middle'
  | 'secondary'
  | '1am'
  | '2am'
  | '3am'
  | '4am'
  | '1as'
  | '2as'
  | '3as';

export interface ChatGroupItem {
  id: string;
  name: string;
  description?: string;
  scope: ChatGroupScope;
  accent: string;
  creatorKey: string;
  creatorName: string;
  authorUid?: string;
  createdAt: Timestamp | null;
  createdAtMs?: number;
}

export interface ChatMessageItem {
  id: string;
  roomId: ChatRoomId;
  senderKey: string;
  senderName: string;
  senderLevel: string;
  senderAvatar?: string;
  text: string;
  authorUid?: string;
  createdAt: Timestamp | null;
  createdAtMs?: number;
}

export type ExamYearValue = '2021' | '2022' | '2023' | '2024' | '2025' | '2026';

const VALID_TOPIC_IMAGE_REGEX =
  /^(https?:\/\/[^\s]+|data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+)$/;

export function sanitizeTopicImage(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 80000) return undefined;
  if (!VALID_TOPIC_IMAGE_REGEX.test(trimmed)) return undefined;
  return trimmed;
}

export function sanitizeExamYear(raw?: string | null): ExamYearValue | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const t = raw.trim();
  if (t === '2021' || t === '2022' || t === '2023' || t === '2024' || t === '2025' || t === '2026') {
    return t;
  }
  return undefined;
}

export interface CustomTopicItem {
  id: string;
  profileId: string;
  subjectId: string;
  title: string;
  summary: string;
  prompt: string;
  solution: string;
  difficulty: 'أساسي' | 'متوسط' | 'تطبيقي';
  examYear?: ExamYearValue;
  imageUrl?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  authorId: string;
  createdAt: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CustomQuestionItem {
  id: string;
  profileId: string;
  subjectId: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  examYear?: ExamYearValue;
  imageUrl?: string;
  authorId: string;
  createdAt: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function subscribeToChatGroups(
  onData: (items: ChatGroupItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'chat_groups';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(80));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ChatGroupItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const ts = (data.createdAt as Timestamp) || null;
        return {
          id: d.id,
          name: String(data.name || 'مجموعة دراسية'),
          description: data.description ? String(data.description) : undefined,
          scope: (data.scope as ChatGroupScope) || 'all',
          accent: String(data.accent || 'from-blue-600 to-sky-600'),
          creatorKey: String(data.creatorKey || ''),
          creatorName: String(data.creatorName || 'طالب'),
          authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
          createdAt: ts,
          createdAtMs: ts?.toMillis?.() ?? Date.now(),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function createChatGroup(params: {
  name: string;
  description?: string;
  scope: ChatGroupScope;
  accent: string;
  creatorKey: string;
  creatorName: string;
}): Promise<string> {
  const cleanName = params.name.trim().slice(0, 60);
  const cleanDesc = params.description?.trim().slice(0, 160);
  const cleanKey = params.creatorKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const cleanCreator = params.creatorName.trim().slice(0, 80);
  const cleanAccent = params.accent.trim().slice(0, 60) || 'from-blue-600 to-sky-600';

  if (cleanName.length < 2) throw new Error('يرجى كتابة اسم صالح للمجموعة (حرفان على الأقل).');
  if (cleanKey.length < 4) throw new Error('يرجى إعداد ملف الطالب أولاً.');
  if (cleanCreator.length < 2) throw new Error('يرجى إدخال اسم الطالب أولاً.');

  const groupId = `grp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `chat_groups/${groupId}`;
  const docData: Record<string, unknown> = {
    name: cleanName,
    scope: params.scope,
    accent: cleanAccent,
    creatorKey: cleanKey,
    creatorName: cleanCreator,
    createdAt: serverTimestamp(),
  };
  if (cleanDesc) {
    docData.description = cleanDesc;
  }
  if (auth.currentUser?.uid) {
    docData.authorUid = auth.currentUser.uid;
  }

  try {
    await setDoc(doc(db, 'chat_groups', groupId), docData);
    return groupId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteChatGroup(groupId: string) {
  const cleanId = groupId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `chat_groups/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'chat_groups', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToChatMessages(
  roomId: ChatRoomId,
  onData: (items: ChatMessageItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'chat_messages';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ChatMessageItem[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          const ts = (data.createdAt as Timestamp) || null;
          return {
            id: d.id,
            roomId: String(data.roomId || 'general'),
            senderKey: String(data.senderKey || ''),
            senderName: String(data.senderName || 'طالب'),
            senderLevel: String(data.senderLevel || 'متعلم ONEFD'),
            senderAvatar: sanitizeAvatarData(
              typeof data.senderAvatar === 'string' ? data.senderAvatar : undefined
            ),
            text: String(data.text || ''),
            authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
            createdAt: ts,
            createdAtMs: ts?.toMillis?.() ?? Date.now(),
          };
        })
        .filter((item) => item.roomId === roomId)
        .slice(0, 80)
        .reverse();
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function sendChatMessage(params: {
  roomId: ChatRoomId;
  senderKey: string;
  senderName: string;
  senderLevel: string;
  senderAvatar?: string;
  text: string;
}): Promise<string> {
  const cleanRoom = params.roomId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const cleanKey = params.senderKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const cleanName = params.senderName.trim().slice(0, 80);
  const cleanLevel = (params.senderLevel || 'متعلم ONEFD').trim().slice(0, 40) || 'متعلم ONEFD';
  const cleanAvatar = sanitizeAvatarData(params.senderAvatar);
  const cleanText = params.text.trim().slice(0, 500);

  if (cleanRoom.length < 1) throw new Error('معرّف الغرفة غير صالح.');
  if (cleanKey.length < 4) throw new Error('يرجى إعداد ملف الطالب أولاً.');
  if (cleanName.length < 2) throw new Error('يرجى إدخال اسم صالح (حرفان على الأقل).');
  if (cleanText.length < 1) throw new Error('لا يمكن إرسال رسالة فارغة.');

  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `chat_messages/${msgId}`;
  const docData: Record<string, unknown> = {
    roomId: cleanRoom,
    senderKey: cleanKey,
    senderName: cleanName,
    senderLevel: cleanLevel,
    text: cleanText,
    createdAt: serverTimestamp(),
  };
  if (cleanAvatar) {
    docData.senderAvatar = cleanAvatar;
  }
  if (auth.currentUser?.uid) {
    docData.authorUid = auth.currentUser.uid;
  }

  try {
    await setDoc(doc(db, 'chat_messages', msgId), docData);
    return msgId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteChatMessage(messageId: string) {
  const cleanId = messageId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `chat_messages/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'chat_messages', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToCustomTopics(
  onData: (items: CustomTopicItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'custom_topics';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CustomTopicItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const diff = data.difficulty;
        const validDiff: 'أساسي' | 'متوسط' | 'تطبيقي' =
          diff === 'متوسط' || diff === 'تطبيقي' ? diff : 'أساسي';
        return {
          id: d.id,
          profileId: String(data.profileId || ''),
          subjectId: String(data.subjectId || ''),
          title: String(data.title || ''),
          summary: String(data.summary || ''),
          prompt: String(data.prompt || ''),
          solution: String(data.solution || ''),
          difficulty: validDiff,
          examYear: sanitizeExamYear(typeof data.examYear === 'string' ? data.examYear : undefined),
          imageUrl: sanitizeTopicImage(typeof data.imageUrl === 'string' ? data.imageUrl : undefined),
          buttonLabel: typeof data.buttonLabel === 'string' && data.buttonLabel.trim() ? data.buttonLabel.trim().slice(0, 80) : undefined,
          buttonUrl: typeof data.buttonUrl === 'string' ? (normalizeSafeUrl(data.buttonUrl) || undefined) : undefined,
          authorId: String(data.authorId || ''),
          createdAt: (data.createdAt as Timestamp) || null,
          updatedAt: (data.updatedAt as Timestamp) || null,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function saveCustomTopic(params: {
  id?: string;
  profileId: string;
  subjectId: string;
  title: string;
  summary: string;
  prompt: string;
  solution: string;
  difficulty: 'أساسي' | 'متوسط' | 'تطبيقي';
  examYear?: string;
  imageUrl?: string;
  buttonLabel?: string;
  buttonUrl?: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('يجب تسجيل الدخول بحساب المشرف أولاً.');

  const profileId = params.profileId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const subjectId = params.subjectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const title = params.title.trim().slice(0, 140);
  const summary = params.summary.trim().slice(0, 400);
  const prompt = params.prompt.trim().slice(0, 500);
  const solution = params.solution.trim().slice(0, 800);
  const examYear = sanitizeExamYear(params.examYear);
  const imageUrl = sanitizeTopicImage(params.imageUrl);
  const buttonUrl = params.buttonUrl ? normalizeSafeUrl(params.buttonUrl) || undefined : undefined;
  const buttonLabel = buttonUrl && params.buttonLabel ? params.buttonLabel.trim().slice(0, 80) : undefined;

  if (params.imageUrl && params.imageUrl.trim() && !imageUrl) {
    throw new Error('صيغة الصورة غير صالحة أو حجمها كبير جداً. استخدم صورة أصغر أو رابط https صالح.');
  }
  if (title.length < 2 || summary.length < 2 || prompt.length < 2 || solution.length < 2) {
    throw new Error('يرجى ملء جميع حقول الموضوع بشكل صحيح.');
  }

  if (params.id) {
    const cleanId = params.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
    const path = `custom_topics/${cleanId}`;
    try {
      await updateDoc(doc(db, 'custom_topics', cleanId), {
        profileId,
        subjectId,
        title,
        summary,
        prompt,
        solution,
        difficulty: params.difficulty,
        examYear: examYear ? examYear : deleteField(),
        imageUrl: imageUrl ? imageUrl : deleteField(),
        buttonLabel: buttonLabel ? buttonLabel : deleteField(),
        buttonUrl: buttonUrl ? buttonUrl : deleteField(),
        updatedAt: serverTimestamp(),
      });
      return cleanId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const topicId = `ctop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `custom_topics/${topicId}`;
  const docData: Record<string, unknown> = {
    profileId,
    subjectId,
    title,
    summary,
    prompt,
    solution,
    difficulty: params.difficulty,
    authorId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (examYear) docData.examYear = examYear;
  if (imageUrl) docData.imageUrl = imageUrl;
  if (buttonUrl) {
    docData.buttonUrl = buttonUrl;
    if (buttonLabel) docData.buttonLabel = buttonLabel;
  }

  try {
    await setDoc(doc(db, 'custom_topics', topicId), docData);
    return topicId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCustomTopic(topicId: string) {
  const cleanId = topicId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `custom_topics/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'custom_topics', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToCustomQuestions(
  onData: (items: CustomQuestionItem[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'custom_questions';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(300));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CustomQuestionItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rawOpts = Array.isArray(data.options) ? data.options.map((x) => String(x || '')) : [];
        const padded: [string, string, string, string] = [
          rawOpts[0] || '',
          rawOpts[1] || '',
          rawOpts[2] || '',
          rawOpts[3] || '',
        ];
        const ci = Number(data.correctIndex);
        const safeCi: 0 | 1 | 2 | 3 = ci === 1 || ci === 2 || ci === 3 ? ci : 0;
        return {
          id: d.id,
          profileId: String(data.profileId || ''),
          subjectId: String(data.subjectId || ''),
          prompt: String(data.prompt || ''),
          options: padded,
          correctIndex: safeCi,
          explanation: String(data.explanation || ''),
          examYear: sanitizeExamYear(typeof data.examYear === 'string' ? data.examYear : undefined),
          imageUrl: sanitizeTopicImage(typeof data.imageUrl === 'string' ? data.imageUrl : undefined),
          authorId: String(data.authorId || ''),
          createdAt: (data.createdAt as Timestamp) || null,
          updatedAt: (data.updatedAt as Timestamp) || null,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function saveCustomQuestion(params: {
  id?: string;
  profileId: string;
  subjectId: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  examYear?: string;
  imageUrl?: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('يجب تسجيل الدخول بحساب المشرف أولاً.');

  const profileId = params.profileId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const subjectId = params.subjectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const prompt = params.prompt.trim().slice(0, 400);
  const options = params.options.map((o) => o.trim().slice(0, 200)) as [
    string,
    string,
    string,
    string,
  ];
  const explanation = params.explanation.trim().slice(0, 500);
  const examYear = sanitizeExamYear(params.examYear);
  const imageUrl = sanitizeTopicImage(params.imageUrl);

  if (params.imageUrl && params.imageUrl.trim() && !imageUrl) {
    throw new Error('صيغة الصورة غير صالحة أو حجمها كبير جداً. استخدم صورة أصغر أو رابط https صالح.');
  }
  if (prompt.length < 2 || explanation.length < 2) {
    throw new Error('يرجى كتابة نص السؤال والشرح بشكل صحيح.');
  }
  if (options.some((o) => o.length < 1)) {
    throw new Error('يرجى ملء جميع الخيارات الأربعة.');
  }

  if (params.id) {
    const cleanId = params.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
    const path = `custom_questions/${cleanId}`;
    try {
      await updateDoc(doc(db, 'custom_questions', cleanId), {
        profileId,
        subjectId,
        prompt,
        options,
        correctIndex: params.correctIndex,
        explanation,
        examYear: examYear ? examYear : deleteField(),
        imageUrl: imageUrl ? imageUrl : deleteField(),
        updatedAt: serverTimestamp(),
      });
      return cleanId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const qId = `cq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `custom_questions/${qId}`;
  const docData: Record<string, unknown> = {
    profileId,
    subjectId,
    prompt,
    options,
    correctIndex: params.correctIndex,
    explanation,
    authorId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (examYear) docData.examYear = examYear;
  if (imageUrl) docData.imageUrl = imageUrl;

  try {
    await setDoc(doc(db, 'custom_questions', qId), docData);
    return qId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCustomQuestion(questionId: string) {
  const cleanId = questionId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `custom_questions/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'custom_questions', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function playAlertChime(isStrict = false) {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const playTone = (freq: number, startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isStrict ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(isStrict ? 0.2 : 0.12, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    if (isStrict) {
      playTone(880, now, 0.16);
      playTone(660, now + 0.18, 0.16);
      playTone(880, now + 0.36, 0.22);
    } else {
      playTone(659.25, now, 0.14);
      playTone(880, now + 0.14, 0.18);
    }
  } catch {
    // Ignore autoplay audio restrictions
  }
}

export async function triggerLocalPushNotification(
  title: string,
  body: string,
  targetUrl?: string,
  isStrict = false
) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const options: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    dir: 'rtl',
    lang: 'ar',
    requireInteraction: isStrict,
    tag: isStrict ? `strict-alert-${Date.now()}` : 'onefd-alert',
    renotify: isStrict,
    vibrate: isStrict ? [300, 120, 300, 120, 400] : [150],
    data: { url: targetUrl || '/', isStrict },
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    try {
      new Notification(title, options);
      return true;
    } catch {
      return false;
    }
  }
}

let cachedMessaging: Messaging | null = null;

export async function initFirebaseMessaging(vapidKey?: string): Promise<{
  token: string | null;
  supported: boolean;
}> {
  try {
    const supported = await isSupported();
    if (!supported || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return { token: null, supported: false };
    }

    if (!cachedMessaging) {
      cachedMessaging = getMessaging(app);
    }

    onMessage(cachedMessaging, (payload) => {
      const title = payload.notification?.title || payload.data?.title || 'إشعار جديد';
      const body = payload.notification?.body || payload.data?.body || '';
      const url = payload.data?.targetUrl;
      triggerLocalPushNotification(title, body, url);
    });

    if (Notification.permission !== 'granted') {
      return { token: null, supported: true };
    }

    const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/firebase-cloud-messaging-push-scope',
    });

    if (vapidKey && vapidKey.trim().length > 10) {
      const fcmToken = await getToken(cachedMessaging, {
        vapidKey: vapidKey.trim(),
        serviceWorkerRegistration: swReg,
      });
      return { token: fcmToken || null, supported: true };
    }

    return { token: null, supported: true };
  } catch {
    return { token: null, supported: false };
  }
}
