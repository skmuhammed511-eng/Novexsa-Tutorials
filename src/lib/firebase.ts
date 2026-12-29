import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';

export const FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0097568086',
  appId: '1:949541305404:web:8b974f981dccdf3b319739',
  apiKey: 'AIzaSyBMGqwrMJoff8cG3L5cRpx4Rq6GqIyKIc4',
  authDomain: 'gen-lang-client-0097568086.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-ed9509f0-8187-497d-a75d-b079766e29c9',
  storageBucket: 'gen-lang-client-0097568086.firebasestorage.app',
  messagingSenderId: '949541305404',
  measurementId: '',
  oAuthClientId: '949541305404-h4he3iapj8rcj6nf0156igqlvar0e83g.apps.googleusercontent.com',
  recaptchaSiteKey: '',
};

export const OWNER_EMAIL = 'novexatbc@novexa.mail';

export const DEFAULT_CATEGORIES = [
  '3D Animation',
  'AI Video',
  'Video Editing',
  'Storytelling',
  'AI Prompts',
  'Design',
];

export interface NamedPrompt {
  id: string;
  name: string;
  text: string;
}

export interface TutorialItem {
  id: string;
  title: string;
  category: string;
  thumbnail?: string;
  url?: string;
  description?: string;
  masterPrompt?: string;
  prompts?: NamedPrompt[];
  createdAt?: number;
}

export interface GiftCodeItem {
  id: string;
  code: string;
  credits: number;
  active: boolean;
  createdAt?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt?: number;
}

export interface TutorialRequestItem {
  id: string;
  topic: string;
  category: string;
  userHandle: string;
  createdAt?: number;
}

export interface RemoteAppSettings {
  liveAds: boolean;
  livePayments: boolean;
  referAndEarnEnabled: boolean;
  referralBonusCredits: number;
  watchAdsResetHours: number;
  categories: string[];
}

export const DEFAULT_APP_SETTINGS: RemoteAppSettings = {
  liveAds: false,
  livePayments: false,
  referAndEarnEnabled: false,
  referralBonusCredits: 100,
  watchAdsResetHours: 15,
  categories: DEFAULT_CATEGORIES,
};

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function ensureFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  try {
    if (!cachedApp) {
      cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    }
    if (!cachedAuth) {
      cachedAuth = getAuth(cachedApp);
    }
    if (!cachedDb) {
      cachedDb = getFirestore(cachedApp, FIREBASE_CONFIG.firestoreDatabaseId);
    }
    return { app: cachedApp, auth: cachedAuth, db: cachedDb };
  } catch {
    return null;
  }
}

const STALE_OWNER_STORAGE_KEYS = [
  'novexa_owner_session',
  'novexa_owner_email',
  'novexa_owner_view',
  'novexsa_owner_session',
  'novexsa_owner',
  'owner_logged_in',
  'ownerSession',
  'isOwner',
  'novexsa_tutorials_profile_v1',
];

export function clearStaleOwnerStorage(): void {
  try {
    for (const key of STALE_OWNER_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    }
    // Remove any leftover Firebase/Owner cached flags in sessionStorage
    const sessionKeys: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i);
      if (k && /owner/i.test(k)) sessionKeys.push(k);
    }
    for (const k of sessionKeys) window.sessionStorage.removeItem(k);
  } catch {
    // Ignore storage access errors
  }
}

export async function signInNovexsaAccount(
  email: string,
  password: string
): Promise<{ ok: boolean; email?: string; isOwner?: boolean; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) {
    return { ok: false, error: 'Firebase unavailable.' };
  }
  const cleanEmail = email.trim().toLowerCase();
  try {
    // Clear any stale/cached Auth session before authenticating fresh
    clearStaleOwnerStorage();
    if (fb.auth.currentUser) {
      try {
        await signOut(fb.auth);
      } catch {
        // Proceed with fresh sign-in even if stale sign-out fails
      }
    }
    const cred = await signInWithEmailAndPassword(fb.auth, cleanEmail, password);
    const normalized = (cred.user.email ?? cleanEmail).trim().toLowerCase();
    return {
      ok: true,
      email: normalized,
      isOwner: normalized === OWNER_EMAIL,
    };
  } catch (err: unknown) {
    const message =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'auth/unknown';
    return { ok: false, error: message };
  }
}

export async function signOutOwnerAccount(): Promise<void> {
  clearStaleOwnerStorage();
  const fb = ensureFirebase();
  if (!fb) return;
  try {
    await signOut(fb.auth);
  } catch {
    // Ignore
  }
}

export async function resetOwnerAuthState(): Promise<void> {
  await signOutOwnerAccount();
  try {
    // Also remove any cached Firebase auth keys referencing our app
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith('firebase:authUser:') || /owner/i.test(k))) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore
  }
}

export function subscribeAppSettings(
  onUpdate: (settings: RemoteAppSettings) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    const ref = doc(fb.db, 'appConfig', 'settings');
    return onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const remoteCats = Array.isArray(data?.categories)
            ? data.categories
                .map((c: unknown) => String(c ?? '').trim())
                .filter(Boolean)
            : DEFAULT_CATEGORIES;
          const bonus = Number(data?.referralBonusCredits);
          const resetHrs = Number(data?.watchAdsResetHours);
          onUpdate({
            liveAds: Boolean(data?.liveAds),
            livePayments: Boolean(data?.livePayments),
            referAndEarnEnabled: Boolean(data?.referAndEarnEnabled),
            referralBonusCredits: Number.isFinite(bonus) && bonus >= 0 ? Math.round(bonus) : 100,
            watchAdsResetHours: Number.isFinite(resetHrs) && resetHrs >= 1 && resetHrs <= 72 ? resetHrs : 15,
            categories: remoteCats.length > 0 ? remoteCats : DEFAULT_CATEGORIES,
          });
        }
      },
      () => {
        // Silently ignore permission errors
      }
    );
  } catch {
    return () => {};
  }
}

export async function saveAppSettings(
  partial: Partial<RemoteAppSettings>
): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await setDoc(
      doc(fb.db, 'appConfig', 'settings'),
      {
        ...partial,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

/* ── Tutorials CRUD ── */
export function subscribeTutorials(
  onUpdate: (items: TutorialItem[]) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    const q = query(collection(fb.db, 'tutorials'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        const list: TutorialItem[] = snap.docs.map((d) => {
          const data = d.data();
          const rawPrompts = Array.isArray(data.prompts)
            ? data.prompts
                .map((p: unknown, idx: number) => {
                  const obj = p as Partial<NamedPrompt> | null;
                  if (!obj || typeof obj.text !== 'string') return null;
                  return {
                    id: String(obj.id ?? `p-${idx}`),
                    name: String(obj.name ?? `Prompt ${idx + 1}`),
                    text: obj.text,
                  };
                })
                .filter((x): x is NamedPrompt => x !== null)
            : [];
          return {
            id: d.id,
            title: String(data.title ?? ''),
            category: String(data.category ?? 'Video Editing'),
            thumbnail: typeof data.thumbnail === 'string' ? data.thumbnail : '',
            url: typeof data.url === 'string' ? data.url : '',
            description: typeof data.description === 'string' ? data.description : '',
            masterPrompt: typeof data.masterPrompt === 'string' ? data.masterPrompt : '',
            prompts: rawPrompts,
            createdAt:
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : Date.now(),
          };
        });
        onUpdate(list);
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function publishTutorialToFirestore(input: {
  title: string;
  category: string;
  thumbnail?: string;
  url: string;
  description?: string;
  prompts: NamedPrompt[];
}): Promise<{ ok: boolean; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) return { ok: false, error: 'Firebase unavailable.' };
  try {
    await addDoc(collection(fb.db, 'tutorials'), {
      title: input.title.trim(),
      category: input.category.trim(),
      thumbnail: (input.thumbnail ?? '').trim(),
      url: input.url.trim(),
      description: (input.description ?? '').trim(),
      prompts: input.prompts.filter((p) => p.text.trim()),
      masterPrompt: input.prompts[0]?.text.trim() ?? '',
      createdAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (err: unknown) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'write_failed';
    return { ok: false, error: code };
  }
}

export async function updateTutorialInFirestore(
  id: string,
  input: {
    title: string;
    category: string;
    thumbnail?: string;
    url: string;
    description?: string;
    prompts: NamedPrompt[];
  }
): Promise<{ ok: boolean; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) return { ok: false, error: 'Firebase unavailable.' };
  try {
    await updateDoc(doc(fb.db, 'tutorials', id), {
      title: input.title.trim(),
      category: input.category.trim(),
      thumbnail: (input.thumbnail ?? '').trim(),
      url: input.url.trim(),
      description: (input.description ?? '').trim(),
      prompts: input.prompts.filter((p) => p.text.trim()),
      masterPrompt: input.prompts[0]?.text.trim() ?? '',
    });
    return { ok: true };
  } catch (err: unknown) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'update_failed';
    return { ok: false, error: code };
  }
}

export async function deleteTutorialFromFirestore(id: string): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await deleteDoc(doc(fb.db, 'tutorials', id));
    return true;
  } catch {
    return false;
  }
}

/* ── Gift Codes CRUD ── */
export function subscribeGiftCodes(
  onUpdate: (items: GiftCodeItem[]) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    const q = query(collection(fb.db, 'giftCodes'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        onUpdate(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              code: String(data.code ?? ''),
              credits: Number(data.credits ?? 0),
              active: data.active !== false,
              createdAt:
                data.createdAt && typeof data.createdAt.toMillis === 'function'
                  ? data.createdAt.toMillis()
                  : Date.now(),
            };
          })
        );
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function createGiftCode(code: string, credits: number): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await addDoc(collection(fb.db, 'giftCodes'), {
      code: code.trim().toUpperCase(),
      credits: Math.max(1, Math.round(credits)),
      active: true,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteGiftCode(id: string): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await deleteDoc(doc(fb.db, 'giftCodes', id));
    return true;
  } catch {
    return false;
  }
}

/* ── Notifications CRUD ── */
export function subscribeNotifications(
  onUpdate: (items: NotificationItem[]) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    const q = query(collection(fb.db, 'notifications'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        onUpdate(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ''),
              message: String(data.message ?? ''),
              createdAt:
                data.createdAt && typeof data.createdAt.toMillis === 'function'
                  ? data.createdAt.toMillis()
                  : Date.now(),
            };
          })
        );
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function broadcastNotification(title: string, message: string): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await addDoc(collection(fb.db, 'notifications'), {
      title: title.trim(),
      message: message.trim(),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteNotification(id: string): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await deleteDoc(doc(fb.db, 'notifications', id));
    return true;
  } catch {
    return false;
  }
}

/* ── Tutorial Requests CRUD ── */
export async function submitTutorialRequest(input: {
  topic: string;
  category: string;
  userHandle: string;
}): Promise<{ ok: boolean; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) return { ok: false, error: 'Firebase unavailable.' };
  try {
    await addDoc(collection(fb.db, 'tutorialRequests'), {
      topic: input.topic.trim(),
      category: input.category.trim(),
      userHandle: input.userHandle.trim(),
      createdAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (err: unknown) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'write_failed';
    return { ok: false, error: code };
  }
}

export function subscribeTutorialRequests(
  onUpdate: (items: TutorialRequestItem[]) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    const q = query(collection(fb.db, 'tutorialRequests'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        onUpdate(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              topic: String(data.topic ?? ''),
              category: String(data.category ?? ''),
              userHandle: String(data.userHandle ?? ''),
              createdAt:
                data.createdAt && typeof data.createdAt.toMillis === 'function'
                  ? data.createdAt.toMillis()
                  : Date.now(),
            };
          })
        );
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function deleteTutorialRequest(id: string): Promise<boolean> {
  const fb = ensureFirebase();
  if (!fb) return false;
  try {
    await deleteDoc(doc(fb.db, 'tutorialRequests', id));
    return true;
  } catch {
    return false;
  }
}

/* ── Analytics helper (reads users collection if permitted) ── */
export function subscribeUsersSummary(
  onUpdate: (summary: { totalUsers: number; activePlans: number; totalReferrals: number }) => void
): () => void {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  try {
    return onSnapshot(
      collection(fb.db, 'users'),
      (snap) => {
        let activePlans = 0;
        let totalReferrals = 0;
        snap.docs.forEach((d) => {
          const data = d.data();
          if (data.plan && data.plan !== 'FREE' && data.plan !== 'Starter') {
            activePlans += 1;
          }
          if (typeof data.referralCount === 'number') {
            totalReferrals += data.referralCount;
          }
        });
        onUpdate({
          totalUsers: snap.size,
          activePlans,
          totalReferrals,
        });
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}
