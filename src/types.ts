export type MainTab = 'posts' | 'videos' | 'photos' | 'countdown' | 'about' | 'letters';

export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow';

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface PostMedia {
  url: string;
  type: 'image' | 'video';
  poster?: string;
  isLocal?: boolean;
  localKey?: string;
  alt?: string;
}

export interface PostItem {
  id: string;
  title: string;
  label?: string;
  pinned?: boolean;
  isCountdownCard?: boolean;
  isComplimentCard?: boolean;
  caption: string;
  media: PostMedia[];
  reactions: Record<ReactionType, number>;
  myReaction?: ReactionType | null;
  comments: CommentItem[];
  createdAt?: string;
}

export interface StoryItem {
  id: string;
  label: string;
  caption: string;
  mediaUrl: string;
  posterUrl?: string;
  mediaType: 'image' | 'video';
}

export interface PhotoItem {
  id: string;
  title: string;
  caption: string;
  album: 'All' | 'Natural Glow' | 'Braids & Twists' | 'Playful' | 'Added';
  url: string;
  isLocal?: boolean;
  liked?: boolean;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  duration: string;
  src: string;
  poster?: string;
  isLocal?: boolean;
  likes: number;
  liked?: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface PlanItem {
  id: string;
  time: string;
  title: string;
  detail: string;
}

export interface FavoriteItem {
  id: string;
  label: string;
  value: string;
  note: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
}

export interface LetterItem {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  signature: string;
  unlockOnBirthday?: boolean;
}

export interface GuestbookNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ProfileInfo {
  name: string;
  tagline: string;
  bio: string;
  birthdayMonth: number;
  birthdayDay: number;
  avatarUrl: string;
  coverUrl: string;
  fromName: string;
  vibe: string;
  featuredSong: string;
  savedWish: string;
  shareUrl: string;
}

export interface AppData {
  profile: ProfileInfo;
  posts: PostItem[];
  stories: StoryItem[];
  photos: PhotoItem[];
  videos: VideoItem[];
  bucketList: ChecklistItem[];
  birthdayPlan: PlanItem[];
  favorites: FavoriteItem[];
  timeline: TimelineEvent[];
  reasons: string[];
  letters: LetterItem[];
  guestbook: GuestbookNote[];
}
