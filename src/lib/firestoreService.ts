import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { ReactionType } from '../types';

export interface LiveWish {
  id: string;
  postId: string;
  author: string;
  authorId: string;
  text: string;
  createdAt: string;
  sortMs: number;
}

export interface LiveGuestbookNote {
  id: string;
  author: string;
  authorId: string;
  text: string;
  createdAt: string;
  sortMs: number;
}

export interface LiveReaction {
  id: string;
  postId: string;
  userId: string;
  reaction: ReactionType;
}

export interface LiveCommunityPost {
  id: string;
  title: string;
  author: string;
  authorId: string;
  caption: string;
  createdAt: string;
  sortMs: number;
}

export interface LiveLetter {
  id: string;
  title: string;
  author: string;
  authorId: string;
  body: string;
  signature: string;
  unlockOnBirthday: boolean;
  createdAt: string;
  sortMs: number;
}

function formatTs(ts: unknown): { label: string; ms: number } {
  if (ts instanceof Timestamp) {
    const d = ts.toDate();
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      ms: d.getTime(),
    };
  }
  return {
    label: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    ms: Date.now(),
  };
}

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

export function subscribeWishes(cb: (items: LiveWish[]) => void) {
  const path = 'wishes';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        const t = formatTs(data.createdAt);
        return {
          id: d.id,
          postId: String(data.postId || ''),
          author: String(data.author || 'Guest'),
          authorId: String(data.authorId || ''),
          text: String(data.text || ''),
          createdAt: t.label,
          sortMs: t.ms,
        };
      });
      items.sort((a, b) => a.sortMs - b.sortMs);
      cb(items);
    },
    (error) => {
      console.error('Wishes listener failed:', error);
    }
  );
}

export function subscribeGuestbook(cb: (items: LiveGuestbookNote[]) => void) {
  const path = 'guestbook';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        const t = formatTs(data.createdAt);
        return {
          id: d.id,
          author: String(data.author || 'Guest'),
          authorId: String(data.authorId || ''),
          text: String(data.text || ''),
          createdAt: t.label,
          sortMs: t.ms,
        };
      });
      items.sort((a, b) => a.sortMs - b.sortMs);
      cb(items);
    },
    (error) => {
      console.error('Guestbook listener failed:', error);
    }
  );
}

export function subscribeReactions(cb: (items: LiveReaction[]) => void) {
  const path = 'reactions';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      cb(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            postId: String(data.postId || ''),
            userId: String(data.userId || ''),
            reaction: data.reaction as ReactionType,
          };
        })
      );
    },
    (error) => {
      console.error('Reactions listener failed:', error);
    }
  );
}

export function subscribeCommunityPosts(cb: (items: LiveCommunityPost[]) => void) {
  const path = 'communityPosts';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        const t = formatTs(data.createdAt);
        return {
          id: d.id,
          title: String(data.title || 'Birthday Note'),
          author: String(data.author || 'Guest'),
          authorId: String(data.authorId || ''),
          caption: String(data.caption || ''),
          createdAt: t.label,
          sortMs: t.ms,
        };
      });
      items.sort((a, b) => b.sortMs - a.sortMs);
      cb(items);
    },
    (error) => {
      console.error('Posts listener failed:', error);
    }
  );
}

export function subscribeLetters(cb: (items: LiveLetter[]) => void) {
  const path = 'letters';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        const t = formatTs(data.createdAt);
        return {
          id: d.id,
          title: String(data.title || 'Letter'),
          author: String(data.author || 'Friend'),
          authorId: String(data.authorId || ''),
          body: String(data.body || ''),
          signature: String(data.signature || ''),
          unlockOnBirthday: Boolean(data.unlockOnBirthday),
          createdAt: t.label,
          sortMs: t.ms,
        };
      });
      items.sort((a, b) => b.sortMs - a.sortMs);
      cb(items);
    },
    (error) => {
      console.error('Letters listener failed:', error);
    }
  );
}

export function subscribeBirthdayWish(cb: (wishText: string) => void) {
  const ref = doc(db, 'siteState', 'birthdayWish');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        cb(String(snap.data().wishText || ''));
      }
    },
    (error) => {
      // Missing doc before first wish is harmless
      console.debug('Birthday wish listener:', error.message);
    }
  );
}

export async function addLiveWish(postId: string, author: string, text: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const wishId = sanitizeId(`wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `wishes/${wishId}`;
  try {
    await setDoc(doc(db, 'wishes', wishId), {
      postId: sanitizeId(postId).slice(0, 80),
      author: clamp(author || user.displayName || 'Guest', 60),
      authorId: user.uid,
      text: clamp(text, 600),
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addLiveGuestbookNote(author: string, text: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const noteId = sanitizeId(`gb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `guestbook/${noteId}`;
  try {
    await setDoc(doc(db, 'guestbook', noteId), {
      author: clamp(author || user.displayName || 'Guest', 60),
      authorId: user.uid,
      text: clamp(text, 600),
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setLiveReaction(
  postId: string,
  reaction: ReactionType,
  currentReaction?: ReactionType | null
) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const safePostId = sanitizeId(postId).slice(0, 80);
  const reactionId = `${safePostId}_${user.uid}`;
  const path = `reactions/${reactionId}`;
  try {
    if (currentReaction === reaction) {
      await deleteDoc(doc(db, 'reactions', reactionId));
    } else {
      await setDoc(doc(db, 'reactions', reactionId), {
        postId: safePostId,
        userId: user.uid,
        reaction,
        visibility: 'public',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addLiveCommunityPost(title: string, author: string, caption: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const postId = sanitizeId(`post-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `communityPosts/${postId}`;
  try {
    await setDoc(doc(db, 'communityPosts', postId), {
      title: clamp(title || 'Birthday Note', 100),
      author: clamp(author || user.displayName || 'Guest', 60),
      authorId: user.uid,
      caption: clamp(caption, 1500),
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addLiveLetter(title: string, author: string, body: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const letterId = sanitizeId(`ltr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `letters/${letterId}`;
  const cleanAuthor = clamp(author || user.displayName || 'With love', 60);
  try {
    await setDoc(doc(db, 'letters', letterId), {
      title: clamp(title, 100),
      author: cleanAuthor,
      authorId: user.uid,
      body: clamp(body, 4000),
      signature: clamp(`— ${cleanAuthor}`, 80),
      unlockOnBirthday: false,
      visibility: 'public',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveLiveBirthdayWish(wishText: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED');
  const path = 'siteState/birthdayWish';
  try {
    await setDoc(doc(db, 'siteState', 'birthdayWish'), {
      wishText: clamp(wishText, 300),
      authorId: user.uid,
      visibility: 'public',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
