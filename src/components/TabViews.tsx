import { useEffect, useState } from 'react';
import {
  Cake,
  CalendarHeart,
  Heart,
  Lock,
  MailOpen,
  Play,
  Plus,
  X,
} from 'lucide-react';
import {
  AppData,
  LetterItem,
  PhotoItem,
  VideoItem,
} from '../types';
import { CountdownState } from '../lib/countdown';
import { getLocalMedia } from '../lib/storage';
import { FullCountdownCard } from './FullCountdownCard';

function LocalOrStaticImg({
  photo,
  className = '',
}: {
  photo: PhotoItem;
  className?: string;
}) {
  const [src, setSrc] = useState(photo.isLocal ? '' : photo.url);
  useEffect(() => {
    let active = true;
    let objUrl = '';
    if (photo.isLocal) {
      void getLocalMedia(photo.id).then((blob) => {
        if (!active || !blob) return;
        objUrl = URL.createObjectURL(blob);
        setSrc(objUrl);
      });
    } else {
      setSrc(photo.url);
    }
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [photo.id, photo.isLocal, photo.url]);
  if (!src) return <div className={`bg-[#EDE9FE] ${className}`} />;
  return <img src={src} alt={photo.title} loading="lazy" decoding="async" className={className} />;
}

function LocalOrStaticVideo({ video }: { video: VideoItem }) {
  const [src, setSrc] = useState(video.isLocal ? '' : video.src);
  useEffect(() => {
    let active = true;
    let objUrl = '';
    if (video.isLocal) {
      void getLocalMedia(video.id).then((blob) => {
        if (!active || !blob) return;
        objUrl = URL.createObjectURL(blob);
        setSrc(objUrl);
      });
    } else {
      setSrc(video.src);
    }
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [video.id, video.isLocal, video.src]);

  if (!src) {
    return (
      <div className="aspect-video bg-[#1E1033] flex items-center justify-center text-white/70 text-sm">
        Loading video...
      </div>
    );
  }
  return (
    <video
      src={src}
      poster={video.poster || undefined}
      controls
      playsInline
      preload="none"
      className="w-full max-h-[540px] object-contain bg-[#120822]"
    />
  );
}

/* ---------- PHOTOS TAB ---------- */
export function PhotosTab({
  photos,
  onToggleLike,
  onOpenLightbox,
  onOpenAdd,
}: {
  photos: PhotoItem[];
  onToggleLike: (id: string) => void;
  onOpenLightbox: (url: string, alt: string) => void;
  onOpenAdd: () => void;
}) {
  const albums: PhotoItem['album'][] = [
    'All',
    'Natural Glow',
    'Braids & Twists',
    'Playful',
    'Added',
  ];
  const [album, setAlbum] = useState<PhotoItem['album']>('All');

  const list =
    album === 'All' ? photos : photos.filter((p) => p.album === album);

  return (
    <div className="rounded-2xl bg-white border border-[#E5DFF3] p-5 sm:p-6 shadow-[0_2px_10px_rgba(76,29,149,0.04)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1C1030]">
            Meghan’s Photos
          </h2>
          <p className="text-xs text-[#6B6180] mt-0.5">
            {photos.length} photos · Tap any photo to view fullscreen
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add photo
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {albums.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAlbum(a)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              album === a
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[#F3F0FA] text-[#5B21B6] hover:bg-[#E4DAF7]'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#6B6180]">
          No photos in {album} yet — add one with the button above.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {list.map((p) => (
            <div
              key={p.id}
              className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F1ECFA]"
            >
              <button
                type="button"
                onClick={async () => {
                  if (p.isLocal) {
                    const blob = await getLocalMedia(p.id);
                    if (blob) {
                      onOpenLightbox(URL.createObjectURL(blob), p.title);
                    }
                  } else {
                    onOpenLightbox(p.url, `${p.title} — ${p.caption}`);
                  }
                }}
                className="w-full h-full block cursor-pointer"
              >
                <LocalOrStaticImg
                  photo={p}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </button>

              <button
                type="button"
                aria-label={`Favorite ${p.title}`}
                onClick={() => onToggleLike(p.id)}
                className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                  p.liked
                    ? 'bg-[#DB2777] text-white'
                    : 'bg-black/40 text-white hover:bg-black/60'
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={p.liked ? 'currentColor' : 'none'}
                />
              </button>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent text-white">
                <p className="text-xs font-bold leading-tight truncate">
                  {p.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- VIDEOS TAB ---------- */
export function VideosTab({
  videos,
  onToggleLike,
  onOpenAdd,
}: {
  videos: VideoItem[];
  onToggleLike: (id: string) => void;
  onOpenAdd: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#4C1D95] to-[#7C3AED] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-semibold text-[#FDE68A] inline-flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5" fill="currentColor" />
            Meghan’s Videos
          </p>
          <h2 className="text-2xl font-extrabold mt-1">
            Favorite clips &amp; moments
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-lg bg-white text-[#4C1D95] hover:bg-[#FDE68A] text-xs font-bold cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add video
        </button>
      </div>

      {videos.map((v) => (
        <article
          key={v.id}
          className="rounded-2xl bg-white border border-[#E5DFF3] overflow-hidden shadow-[0_2px_10px_rgba(76,29,149,0.04)]"
        >
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#1C1030]">
                {v.title}
              </h3>
              <p className="text-xs text-[#6B6180] mt-0.5">{v.duration}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleLike(v.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                v.liked
                  ? 'bg-[#DB2777] text-white'
                  : 'bg-[#F3F0FA] text-[#5B21B6] hover:bg-[#E4DAF7]'
              }`}
            >
              <Heart
                className="w-3.5 h-3.5"
                fill={v.liked ? 'currentColor' : 'none'}
              />
              {v.likes > 0 ? v.likes : 'Love'}
            </button>
          </div>

          <LocalOrStaticVideo video={v} />

          <p className="p-4 text-sm text-[#3B2E54] leading-relaxed">
            {v.description}
          </p>
        </article>
      ))}
    </div>
  );
}

/* ---------- COUNTDOWN TAB ---------- */
export function CountdownTab({
  data,
  countdown,
  celebrationPreview,
  onToggleCelebration,
  onOpenWishModal,
}: {
  data: AppData;
  countdown: CountdownState;
  celebrationPreview: boolean;
  onToggleCelebration: () => void;
  onOpenWishModal: () => void;
}) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <FullCountdownCard
        name={data.profile.name}
        countdown={countdown}
        celebrationPreview={celebrationPreview}
        expanded
        onToggleCelebration={onToggleCelebration}
        onOpenWishModal={onOpenWishModal}
      />

      <div className="rounded-2xl bg-white border border-[#E5DFF3] p-5 sm:p-6 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1ECFA]">
          <div>
            <h3 className="text-xl font-extrabold text-[#1C1030]">
              January 2nd Celebration Plan
            </h3>
            <p className="text-xs text-[#6B6180] mt-0.5">
              How Meghan’s birthday unfolds
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWishModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Cake className="w-4 h-4" />
            Cake &amp; Wish
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5">
          {data.birthdayPlan.map((step, idx) => (
            <div
              key={step.id}
              className="rounded-xl bg-[#F8F5FE] border border-[#E8E0F8] p-4 flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#7C3AED]">
                  {step.time}
                </p>
                <h4 className="text-sm font-bold text-[#1C1030] mt-0.5">
                  {step.title}
                </h4>
                <p className="text-xs text-[#5E5275] mt-1 leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {data.profile.savedWish && (
        <div className="rounded-2xl bg-[#FDF2F8] border border-[#FBCFE8] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#BE185D]">
              Saved Birthday Wish
            </p>
            <p className="font-display text-xl italic text-[#4C1D95] mt-1">
              “{data.profile.savedWish}”
            </p>
          </div>
          <CalendarHeart className="w-7 h-7 text-[#DB2777] shrink-0" />
        </div>
      )}
    </div>
  );
}

/* ---------- ABOUT TAB ---------- */
export function AboutTab({ data }: { data: AppData }) {
  const [section, setSection] = useState<'favorites' | 'reasons'>('favorites');

  return (
    <div className="rounded-2xl bg-white border border-[#E5DFF3] overflow-hidden shadow-[0_2px_10px_rgba(76,29,149,0.04)] grid grid-cols-1 md:grid-cols-[240px_1fr]">
      <aside className="p-4 border-b md:border-b-0 md:border-r border-[#EFEAFB] bg-[#FAF8FE] space-y-1">
        <h2 className="text-lg font-extrabold text-[#1C1030] px-3 py-2">
          About {data.profile.name}
        </h2>
        {[
          { id: 'favorites' as const, label: 'Favorites & Vibe' },
          { id: 'reasons' as const, label: 'Reasons She’s Special' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              section === item.id
                ? 'bg-[#EDE9FE] text-[#5B21B6]'
                : 'text-[#5E5275] hover:bg-[#F3F0FA]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </aside>

      <div className="p-5 sm:p-7">
        {section === 'favorites' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.favorites.map((fav) => (
              <div
                key={fav.id}
                className="rounded-xl bg-[#FAF8FE] border border-[#EBE5F8] p-4"
              >
                <p className="text-xs font-semibold text-[#7C3AED]">
                  {fav.label}
                </p>
                <h3 className="text-base font-bold text-[#1C1030] mt-1">
                  {fav.value}
                </h3>
                <p className="text-xs text-[#5E5275] mt-1.5 leading-relaxed">
                  {fav.note}
                </p>
              </div>
            ))}
          </div>
        )}

        {section === 'reasons' && (
          <div className="space-y-3">
            {data.reasons.map((r, i) => (
              <div
                key={i}
                className="rounded-xl bg-[#FAF8FE] border border-[#EBE5F8] p-4 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-full bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p className="text-sm font-medium text-[#24173A] leading-relaxed pt-0.5">
                  {r}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- LETTERS TAB ---------- */
export function LettersTab({
  letters,
  unlocked,
  onTriggerConfetti,
  onAddLetter,
}: {
  letters: LetterItem[];
  unlocked: boolean;
  onTriggerConfetti: () => void;
  onAddLetter: (title: string, author: string, body: string) => void;
}) {
  const [active, setActive] = useState<LetterItem | null>(null);
  const [peekedIds, setPeekedIds] = useState<string[]>([]);
  const [showWrite, setShowWrite] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');

  const isLocked = (l: LetterItem) =>
    Boolean(l.unlockOnBirthday && !unlocked && !peekedIds.includes(l.id));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1C1030]">
            Sealed Letters for Meghan
          </h2>
          <p className="text-xs text-[#6B6180] mt-0.5">
            Her January 2nd letter automatically unlocks on her birthday
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowWrite((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Write letter
        </button>
      </div>

      {showWrite && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim() || !body.trim()) return;
            onAddLetter(title.trim(), author.trim() || 'Someone who loves you', body.trim());
            setTitle('');
            setAuthor('');
            setBody('');
            setShowWrite(false);
          }}
          className="rounded-2xl bg-white border border-[#E5DFF3] p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Letter title"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F3F0FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
            />
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F3F0FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
            />
          </div>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your letter to Meghan..."
            className="w-full p-3.5 rounded-xl bg-[#F3F0FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#7C3AED] text-white text-xs font-bold cursor-pointer"
          >
            Save Letter
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {letters.map((l) => {
          const locked = isLocked(l);
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setActive(l);
                if (!locked && l.unlockOnBirthday) onTriggerConfetti();
              }}
              className="text-left rounded-2xl bg-white border border-[#E5DFF3] hover:border-[#7C3AED] p-6 flex flex-col justify-between min-h-[180px] shadow-[0_2px_10px_rgba(76,29,149,0.04)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold text-[#7C3AED]">
                  {locked ? 'Sealed for Jan 2' : l.subtitle}
                </span>
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    locked
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#F3F0FA] text-[#6D28D9]'
                  }`}
                >
                  {locked ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <MailOpen className="w-4 h-4" />
                  )}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#1C1030] mt-6 leading-snug">
                {l.title}
              </h3>
            </button>
          );
        })}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#140A24]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="animate-modal relative w-full max-w-xl rounded-2xl bg-[#FCF9FF] border border-[#DDD6FE] p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close letter"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F3F0FA] text-[#4C1D95] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {isLocked(active) ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#7C3AED] text-white flex items-center justify-center">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="font-display text-3xl text-[#1C1030]">
                  {active.title}
                </h3>
                <p className="text-sm text-[#5E5275] max-w-sm mx-auto">
                  This birthday letter unlocks automatically on January 2nd — or peek early anytime.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPeekedIds((prev) => [...prev, active.id]);
                    onTriggerConfetti();
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#7C3AED] text-white text-sm font-bold cursor-pointer hover:bg-[#6D28D9]"
                >
                  Open early
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-xs font-bold text-[#7C3AED]">
                  {active.subtitle}
                </p>
                <h3 className="font-display text-3xl text-[#1C1030]">
                  {active.title}
                </h3>
                <p className="text-[15px] leading-[1.75] text-[#2A1C42] whitespace-pre-line">
                  {active.body}
                </p>
                <p className="font-display italic text-xl text-[#6D28D9] pt-4 border-t border-[#ECE7F6]">
                  {active.signature}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
