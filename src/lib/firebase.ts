import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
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

export const DEFAULT_CATEGORIES = [
  '3D Animation',
  'AI Video',
  'Video Editing',
  'Storytelling',
  'AI Prompts',
  'Design',
];

export interface TutorialItem {
  id: string;
  title: string;
  category: string;
  url?: string;
  description?: string;
  masterPrompt?: string;
  duration?: string;
  createdAt?: number;
}

export interface RemoteAppSettings {
  referAndEarnEnabled: boolean;
  livePaymentsAndAds: boolean;
  categories: string[];
}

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

export async function signInNovexsaAccount(
  email: string,
  password: string
): Promise<{ ok: boolean; email?: string; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) {
    return { ok: false, error: 'Firebase unavailable.' };
  }
  try {
    const cred = await signInWithEmailAndPassword(fb.auth, email.trim(), password);
    return { ok: true, email: cred.user.email ?? email.trim() };
  } catch (err: unknown) {
    const message =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'auth/unknown';
    return { ok: false, error: message };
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
          onUpdate({
            referAndEarnEnabled: Boolean(data?.referAndEarnEnabled),
            livePaymentsAndAds: Boolean(data?.livePaymentsAndAds),
            categories: remoteCats.length > 0 ? remoteCats : DEFAULT_CATEGORIES,
          });
        }
      },
      () => {
        // Silently ignore permission errors before rules are deployed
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
          return {
            id: d.id,
            title: String(data.title ?? ''),
            category: String(data.category ?? 'Video Editing'),
            url: typeof data.url === 'string' ? data.url : '',
            description: typeof data.description === 'string' ? data.description : '',
            masterPrompt: typeof data.masterPrompt === 'string' ? data.masterPrompt : '',
            duration: typeof data.duration === 'string' ? data.duration : '',
            createdAt:
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : Date.now(),
          };
        });
        onUpdate(list);
      },
      () => {
        // Silently ignore permission errors
      }
    );
  } catch {
    return () => {};
  }
}

export async function publishTutorialToFirestore(input: {
  title: string;
  category: string;
  url: string;
  masterPrompt?: string;
  description?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const fb = ensureFirebase();
  if (!fb) return { ok: false, error: 'Firebase unavailable.' };
  try {
    await addDoc(collection(fb.db, 'tutorials'), {
      title: input.title.trim(),
      category: input.category.trim(),
      url: input.url.trim(),
      masterPrompt: (input.masterPrompt ?? '').trim(),
      description: (input.description ?? '').trim(),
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
