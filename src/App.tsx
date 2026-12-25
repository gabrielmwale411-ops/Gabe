/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cake,
  Check,
  Edit3,
  ImagePlus,
  Link2,
  Music,
  Play,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  AppData,
  MainTab,
  PostItem,
  ReactionType,
} from './types';
import {
  loadAppData,
  saveAppData,
} from './lib/storage';
import { getBirthdayCountdown } from './lib/countdown';
import type {
  LiveCommunityPost,
  LiveGuestbookNote,
  LiveLetter,
  LiveReaction,
  LiveWish,
} from './lib/firestoreService';

type FirestoreModule = typeof import('./lib/firestoreService');
import { FbTopNav } from './components/FbTopNav';
import { ProfileHeader } from './components/ProfileHeader';
import { StoriesStrip, StoryViewer } from './components/StoriesStrip';
import { PostCard } from './components/PostCard';
import {
  AboutTab,
  CountdownTab,
  LettersTab,
  PhotosTab,
  VideosTab,
} from './components/TabViews';
import { MessengerDrawer } from './components/MessengerDrawer';
import { CreatePostModal } from './components/CreatePostModal';
import { WishCandleModal } from './components/WishCandleModal';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { SignInModal } from './components/SignInModal';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [now, setNow] = useState<Date>(() => new Date());
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<MainTab>('posts');
  const [searchQuery, setSearchQuery] = useState('');
  const [celebrationPreview, setCelebrationPreview] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<{
    url: string;
    alt: string;
  } | null>(null);
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(data.profile.bio);
  const [toast, setToast] = useState('');

  // Live Firestore synced state (loaded lazily after first paint so page opens instantaneously)
  const [liveWishes, setLiveWishes] = useState<LiveWish[]>([]);
  const [liveGuestbook, setLiveGuestbook] = useState<LiveGuestbookNote[]>([]);
  const [liveReactions, setLiveReactions] = useState<LiveReaction[]>([]);
  const [livePosts, setLivePosts] = useState<LiveCommunityPost[]>([]);
  const [liveLetters, setLiveLetters] = useState<LiveLetter[]>([]);
  const [liveCandleWish, setLiveCandleWish] = useState('');
  const firestoreRef = useRef<FirestoreModule | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Lazily load Firebase Auth + Firestore listeners after initial paint
  useEffect(() => {
    let cancelled = false;
    const unsubs: Array<() => void> = [];

    const timer = window.setTimeout(() => {
      void Promise.all([
        import('firebase/auth'),
        import('./lib/firebase'),
        import('./lib/firestoreService'),
      ])
        .then(([{ onAuthStateChanged }, { auth }, fs]) => {
          if (cancelled) return;
          firestoreRef.current = fs;
          unsubs.push(onAuthStateChanged(auth, (u) => setUser(u)));
          unsubs.push(
            fs.subscribeWishes(setLiveWishes),
            fs.subscribeGuestbook(setLiveGuestbook),
            fs.subscribeReactions(setLiveReactions),
            fs.subscribeCommunityPosts(setLivePosts),
            fs.subscribeLetters(setLiveLetters),
            fs.subscribeBirthdayWish(setLiveCandleWish)
          );
        })
        .catch((err) => {
          console.error('Background sync unavailable:', err);
        });
    }, 50);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      unsubs.forEach((fn) => fn());
    };
  }, []);

  const countdown = getBirthdayCountdown(
    data.profile.birthdayMonth,
    data.profile.birthdayDay,
    now
  );

  const isCelebrating = countdown.isBirthdayToday || celebrationPreview;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfettiActive(false);
    window.requestAnimationFrame(() => setConfettiActive(true));
  }, []);

  const handleCopyShareLink = useCallback(() => {
    const link = `${window.location.origin}${window.location.pathname}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(link);
    }
    showToast('Share link copied! Send it to Meghan & friends.');
  }, [showToast]);

  // Merge base curated cards + live Firestore community posts + live reactions + live wishes
  const mergedPosts = useMemo<PostItem[]>(() => {
    const remotePosts: PostItem[] = livePosts.map((lp) => ({
      id: lp.id,
      title: lp.title,
      label: `Posted by ${lp.author}`,
      createdAt: lp.createdAt,
      caption: lp.caption,
      media: [],
      reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0 },
      myReaction: null,
      comments: [],
    }));

    const pinned = data.posts.filter((p) => p.pinned);
    const baseRest = data.posts.filter((p) => !p.pinned);
    const combined = [...pinned, ...remotePosts, ...baseRest];

    return combined.map((post) => {
      const postReacts = liveReactions.filter((r) => r.postId === post.id);
      const reactionCounts: Record<ReactionType, number> = {
        like: 0,
        love: 0,
        care: 0,
        haha: 0,
        wow: 0,
      };
      let myReaction: ReactionType | null = post.myReaction || null;

      if (postReacts.length > 0) {
        postReacts.forEach((r) => {
          reactionCounts[r.reaction] = (reactionCounts[r.reaction] || 0) + 1;
          if (user && r.userId === user.uid) {
            myReaction = r.reaction;
          }
        });
      } else {
        Object.assign(reactionCounts, post.reactions);
      }

      const remoteComments = liveWishes
        .filter((w) => w.postId === post.id)
        .map((w) => ({
          id: w.id,
          author: w.author,
          text: w.text,
          createdAt: w.createdAt,
        }));

      return {
        ...post,
        reactions: reactionCounts,
        myReaction,
        comments: [...post.comments, ...remoteComments],
      };
    });
  }, [data.posts, livePosts, liveReactions, liveWishes, user]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return mergedPosts;
    return mergedPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q) ||
        (p.label && p.label.toLowerCase().includes(q)) ||
        p.comments.some(
          (c) =>
            c.text.toLowerCase().includes(q) ||
            c.author.toLowerCase().includes(q)
        )
    );
  }, [mergedPosts, searchQuery]);

  const mergedGuestbook = useMemo(() => {
    return liveGuestbook.map((n) => ({
      id: n.id,
      author: n.author,
      text: n.text,
      createdAt: n.createdAt,
    }));
  }, [liveGuestbook]);

  const mergedLetters = useMemo(() => {
    const remote = liveLetters.map((l) => ({
      id: l.id,
      title: l.title,
      subtitle: `From ${l.author}`,
      body: l.body,
      signature: l.signature,
      unlockOnBirthday: l.unlockOnBirthday,
    }));
    return [...remote, ...data.letters];
  }, [liveLetters, data.letters]);

  const getFirestore = async () => {
    if (firestoreRef.current) return firestoreRef.current;
    const mod = await import('./lib/firestoreService');
    firestoreRef.current = mod;
    return mod;
  };

  const handleReact = async (postId: string, reaction: ReactionType) => {
    if (!user) {
      setSignInOpen(true);
      return;
    }
    const existing = mergedPosts.find((p) => p.id === postId)?.myReaction || null;
    try {
      const fs = await getFirestore();
      await fs.setLiveReaction(postId, reaction, existing);
    } catch {
      showToast('Could not save reaction right now.');
    }
  };

  const handleAddComment = async (postId: string, author: string, text: string) => {
    if (!user) {
      setSignInOpen(true);
      return;
    }
    try {
      const fs = await getFirestore();
      await fs.addLiveWish(postId, author, text);
      showToast('Birthday wish saved live!');
    } catch {
      showToast('Could not post wish right now.');
    }
  };

  const handleAddGuestbookNote = async (author: string, text: string) => {
    if (!user) {
      setSignInOpen(true);
      return;
    }
    try {
      const fs = await getFirestore();
      await fs.addLiveGuestbookNote(author, text);
      showToast('Signed Meghan’s guestbook live!');
    } catch {
      showToast('Could not save guestbook note.');
    }
  };

  const handleCreatePost = async (
    newPost: PostItem,
    extraMedia?: {
      file: File;
      id: string;
      type: 'image' | 'video';
      caption: string;
      title: string;
    }
  ) => {
    if (extraMedia) {
      // Device media uploads stay stored locally in IndexedDB
      setData((prev) => {
        const nextPhotos =
          extraMedia.type === 'image'
            ? [
                {
                  id: extraMedia.id,
                  title: extraMedia.title,
                  caption: extraMedia.caption,
                  album: 'Added' as const,
                  url: '',
                  isLocal: true,
                  liked: false,
                },
                ...prev.photos,
              ]
            : prev.photos;
        const nextVideos =
          extraMedia.type === 'video'
            ? [
                {
                  id: extraMedia.id,
                  title: extraMedia.title,
                  description: extraMedia.caption,
                  duration: 'Video clip',
                  src: '',
                  isLocal: true,
                  likes: 0,
                  liked: false,
                },
                ...prev.videos,
              ]
            : prev.videos;
        const pinned = prev.posts.filter((p) => p.pinned);
        const rest = prev.posts.filter((p) => !p.pinned);
        return {
          ...prev,
          posts: [...pinned, newPost, ...rest],
          photos: nextPhotos,
          videos: nextVideos,
        };
      });
      setActiveTab('posts');
      showToast('Photo/video saved on this device!');
      return;
    }

    // Text birthday notes sync live to everyone via Firestore!
    if (!user) {
      setSignInOpen(true);
      return;
    }
    try {
      const fs = await getFirestore();
      const authorClean = (newPost.label || '').replace(/^Posted by\s*/i, '') || user.displayName || 'Guest';
      await fs.addLiveCommunityPost(newPost.title, authorClean, newPost.caption);
      setActiveTab('posts');
      showToast('Birthday note shared live for everyone!');
    } catch {
      showToast('Could not publish note right now.');
    }
  };

  const handleToggleCelebration = () => {
    setCelebrationPreview((prev) => {
      const next = !prev;
      if (next) triggerConfetti();
      return next;
    });
  };

  const displayData: AppData = {
    ...data,
    profile: {
      ...data.profile,
      savedWish: liveCandleWish || data.profile.savedWish,
    },
    letters: mergedLetters,
  };

  return (
    <div className="min-h-screen bg-[#F3F0FA] text-[#1C1030] flex flex-col">
      <ConfettiCanvas
        active={confettiActive}
        onComplete={() => setConfettiActive(false)}
      />

      <FbTopNav
        profile={displayData.profile}
        activeTab={activeTab}
        searchQuery={searchQuery}
        guestbookCount={mergedGuestbook.length}
        onTabChange={(t) => {
          setActiveTab(t);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (activeTab !== 'posts') setActiveTab('posts');
        }}
        onOpenCreatePost={() => setCreatePostOpen(true)}
        onToggleGuestbook={() => setGuestbookOpen((prev) => !prev)}
        onCopyShareLink={handleCopyShareLink}
        onOpenBirthdayModal={() => {
          setWishOpen(true);
          triggerConfetti();
        }}
      />

      <ProfileHeader
        profile={displayData.profile}
        photoCount={data.photos.length}
        videoCount={data.videos.length}
        activeTab={activeTab}
        countdown={countdown}
        celebrationPreview={celebrationPreview}
        onTabChange={(t) => setActiveTab(t)}
        onOpenAvatarStory={() => setStoryIndex(0)}
        onOpenWishModal={() => {
          setWishOpen(true);
          triggerConfetti();
        }}
        onOpenCreatePost={() => setCreatePostOpen(true)}
        onToggleCelebration={handleToggleCelebration}
        onOpenGuestbook={() => setGuestbookOpen(true)}
        onCopyShareLink={handleCopyShareLink}
      />

      <main className="flex-1 max-w-[1140px] w-full mx-auto px-3 sm:px-5 md:px-6 py-5 sm:py-6">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
            <aside className="space-y-4 lg:sticky lg:top-[76px]">
              <div className="rounded-2xl bg-white border border-[#E5DFF3] p-4 sm:p-5 shadow-[0_2px_10px_rgba(76,29,149,0.04)] space-y-4">
                <h2 className="text-lg font-extrabold text-[#1C1030]">
                  About this surprise
                </h2>

                {editingBio ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={bioDraft}
                      onChange={(e) => setBioDraft(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#F3F0FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingBio(false)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5E5275] hover:bg-[#F3F0FA] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setData((prev) => ({
                            ...prev,
                            profile: {
                              ...prev.profile,
                              bio: bioDraft.trim() || prev.profile.bio,
                            },
                          }));
                          setEditingBio(false);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#7C3AED] hover:bg-[#6D28D9] cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-[#3B2E54] leading-relaxed">
                      {displayData.profile.bio}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setBioDraft(displayData.profile.bio);
                        setEditingBio(true);
                      }}
                      className="w-full py-2 rounded-lg bg-[#EFEAFB] hover:bg-[#E4DAF7] text-[#4C1D95] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit intro
                    </button>
                  </div>
                )}

                <ul className="space-y-2.5 text-[13px] text-[#3B2E54] pt-1">
                  <li className="flex items-center gap-2.5">
                    <Cake className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    <span>
                      Celebrating <strong className="text-[#1C1030]">January 2nd</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    <span>{displayData.profile.vibe}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Music className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    <span>{displayData.profile.featuredSong}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] hover:from-[#5B21B6] hover:to-[#7E22CE] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Link2 className="w-4 h-4" />
                  Copy share link for Meghan
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5DFF3] p-4 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-extrabold text-[#1C1030]">Photos</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('photos')}
                    className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
                  >
                    See all photos
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
                  {data.photos.slice(0, 6).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => p.url && setLightboxMedia({ url: p.url, alt: p.title })}
                      className="aspect-square bg-[#F1ECFA] overflow-hidden cursor-pointer group"
                    >
                      {p.url ? (
                        <img
                          src={p.url}
                          alt={p.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5DFF3] p-4 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-extrabold text-[#1C1030]">Videos</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('videos')}
                    className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
                  >
                    See all
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {data.videos.slice(0, 2).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveTab('videos')}
                      className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#1E1033] group cursor-pointer"
                    >
                      {v.poster ? (
                        <img
                          src={v.poster}
                          alt={v.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform"
                        />
                      ) : null}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-9 h-9 rounded-full bg-white/90 text-[#5B21B6] flex items-center justify-center shadow-md">
                          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                        </span>
                      </div>
                      <span className="absolute bottom-2 inset-x-2 text-[11px] font-bold text-white truncate drop-shadow-sm">
                        {v.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5DFF3] p-4 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold text-[#1C1030]">
                    Jan 2 Birthday Checklist
                  </h2>
                  <span className="text-xs font-bold text-[#7C3AED] tabular-nums">
                    {data.bucketList.filter((i) => i.done).length}/{data.bucketList.length}
                  </span>
                </div>
                <ul className="space-y-2">
                  {data.bucketList.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            bucketList: prev.bucketList.map((x) =>
                              x.id === item.id ? { ...x, done: !x.done } : x
                            ),
                          }))
                        }
                        className="w-full text-left flex items-center gap-2.5 text-[13px] py-1 cursor-pointer group"
                      >
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                            item.done
                              ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                              : 'border-[#C4B5FD] group-hover:border-[#7C3AED]'
                          }`}
                        >
                          {item.done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                        <span
                          className={
                            item.done
                              ? 'line-through text-[#8E7FA8]'
                              : 'text-[#2C1E45]'
                          }
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div className="space-y-4 min-w-0">
              <StoriesStrip
                stories={data.stories}
                onOpenStory={(idx) => setStoryIndex(idx)}
                onAddStory={() => setCreatePostOpen(true)}
              />

              <div className="rounded-2xl bg-white border border-[#E5DFF3] p-4 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
                <div className="flex items-center gap-3 pb-3 border-b border-[#F1ECFA]">
                  <img
                    src={displayData.profile.avatarUrl}
                    alt={displayData.profile.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#7C3AED]/20 shrink-0"
                  />
                  <button
                    type="button"
                    onClick={() => setCreatePostOpen(true)}
                    className="flex-1 text-left h-10 px-4 rounded-full bg-[#F3F0FA] hover:bg-[#EAE3F7] text-sm text-[#6E6089] transition-colors cursor-pointer"
                  >
                    Add a real birthday note, photo, or video for {displayData.profile.name}...
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreatePostOpen(true)}
                    className="py-2 rounded-lg hover:bg-[#F5F0FF] text-xs sm:text-sm font-semibold text-[#5E5275] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#7C3AED]" />
                    Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatePostOpen(true)}
                    className="py-2 rounded-lg hover:bg-[#F5F0FF] text-xs sm:text-sm font-semibold text-[#5E5275] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-[#DB2777]" />
                    Video
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWishOpen(true);
                      triggerConfetti();
                    }}
                    className="py-2 rounded-lg hover:bg-[#F5F0FF] text-xs sm:text-sm font-semibold text-[#5E5275] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Cake className="w-4 h-4 text-[#9333EA]" />
                    Wish
                  </button>
                </div>
              </div>

              {filteredPosts.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E5DFF3] p-10 text-center text-sm text-[#6B6180]">
                  No memories match “{searchQuery}”.
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    name={displayData.profile.name}
                    avatarUrl={displayData.profile.avatarUrl}
                    countdown={countdown}
                    celebrationPreview={celebrationPreview}
                    reasons={data.reasons}
                    onReact={handleReact}
                    onAddComment={handleAddComment}
                    onDeletePost={(id) =>
                      setData((prev) => ({
                        ...prev,
                        posts: prev.posts.filter((p) => p.id !== id),
                      }))
                    }
                    onOpenLightbox={(url, alt) => setLightboxMedia({ url, alt })}
                    onToggleCelebration={handleToggleCelebration}
                    onOpenWishModal={() => {
                      setWishOpen(true);
                      triggerConfetti();
                    }}
                    onShareToast={handleCopyShareLink}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <PhotosTab
            photos={data.photos}
            onToggleLike={(id) =>
              setData((prev) => ({
                ...prev,
                photos: prev.photos.map((p) =>
                  p.id === id ? { ...p, liked: !p.liked } : p
                ),
              }))
            }
            onOpenLightbox={(url, alt) => setLightboxMedia({ url, alt })}
            onOpenAdd={() => setCreatePostOpen(true)}
          />
        )}

        {activeTab === 'videos' && (
          <VideosTab
            videos={data.videos}
            onToggleLike={(id) =>
              setData((prev) => ({
                ...prev,
                videos: prev.videos.map((v) =>
                  v.id === id
                    ? { ...v, liked: !v.liked, likes: v.liked ? v.likes - 1 : v.likes + 1 }
                    : v
                ),
              }))
            }
            onOpenAdd={() => setCreatePostOpen(true)}
          />
        )}

        {activeTab === 'countdown' && (
          <CountdownTab
            data={displayData}
            countdown={countdown}
            celebrationPreview={celebrationPreview}
            onToggleCelebration={handleToggleCelebration}
            onOpenWishModal={() => {
              setWishOpen(true);
              triggerConfetti();
            }}
          />
        )}

        {activeTab === 'about' && <AboutTab data={displayData} />}

        {activeTab === 'letters' && (
          <LettersTab
            letters={mergedLetters}
            unlocked={isCelebrating}
            onTriggerConfetti={triggerConfetti}
            onAddLetter={async (title, author, body) => {
              if (!user) {
                setSignInOpen(true);
                return;
              }
              try {
                const fs = await getFirestore();
                await fs.addLiveLetter(title, author, body);
                showToast('Letter saved live for Meghan!');
              } catch {
                showToast('Could not save letter right now.');
              }
            }}
          />
        )}
      </main>

      <footer className="py-6 text-center text-xs text-[#75688F] border-t border-[#E5DFF3] bg-white/60">
        Birthday surprise made for <strong className="text-[#5B21B6]">{displayData.profile.name}</strong> · January 2nd
      </footer>

      {toast && (
        <div className="animate-pop fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#2E1065] text-white text-xs font-bold shadow-xl">
          {toast}
        </div>
      )}

      <StoryViewer
        stories={data.stories}
        activeIndex={storyIndex}
        onChangeIndex={(i) => setStoryIndex(i)}
        onClose={() => setStoryIndex(null)}
        onHeart={() => {
          triggerConfetti();
          showToast('Sent love to Meghan’s highlight!');
        }}
      />

      <MessengerDrawer
        open={guestbookOpen}
        profile={displayData.profile}
        notes={mergedGuestbook}
        onClose={() => setGuestbookOpen(false)}
        onAddNote={handleAddGuestbookNote}
      />

      <CreatePostModal
        open={createPostOpen}
        profile={displayData.profile}
        onClose={() => setCreatePostOpen(false)}
        onCreatePost={handleCreatePost}
      />

      <WishCandleModal
        open={wishOpen}
        profile={displayData.profile}
        onClose={() => setWishOpen(false)}
        onCelebrate={triggerConfetti}
        onSaveWish={async (wish) => {
          if (!wish) return;
          if (!user) {
            setSignInOpen(true);
            return;
          }
          try {
            const fs = await getFirestore();
            await fs.saveLiveBirthdayWish(wish);
            showToast('Birthday wish saved live!');
          } catch {
            showToast('Could not save wish right now.');
          }
        }}
      />

      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSuccess={() => showToast('Signed in! Your wishes now sync live.')}
      />

      <PhotoLightbox
        media={lightboxMedia}
        onClose={() => setLightboxMedia(null)}
      />
    </div>
  );
}
