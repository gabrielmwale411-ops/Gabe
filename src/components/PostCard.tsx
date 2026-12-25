import { useEffect, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Play,
  Send,
  Share2,
  Shuffle,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { PostItem, PostMedia, ReactionType } from '../types';
import { CountdownState } from '../lib/countdown';
import { getLocalMedia } from '../lib/storage';
import { FullCountdownCard } from './FullCountdownCard';

interface PostCardProps {
  post: PostItem;
  name: string;
  avatarUrl: string;
  countdown: CountdownState;
  celebrationPreview: boolean;
  reasons: string[];
  onReact: (postId: string, reaction: ReactionType) => void;
  onAddComment: (postId: string, author: string, text: string) => void;
  onDeletePost?: (postId: string) => void;
  onOpenLightbox: (url: string, alt: string) => void;
  onToggleCelebration: () => void;
  onOpenWishModal: () => void;
  onShareToast: () => void;
}

const REACTIONS: { type: ReactionType; emoji: string; label: string; color: string }[] = [
  { type: 'like', emoji: '👍', label: 'Like', color: 'text-[#6D28D9]' },
  { type: 'love', emoji: '❤️', label: 'Love', color: 'text-[#DB2777]' },
  { type: 'care', emoji: '🤗', label: 'Care', color: 'text-[#9333EA]' },
  { type: 'haha', emoji: '😂', label: 'Haha', color: 'text-[#D97706]' },
  { type: 'wow', emoji: '😍', label: 'Wow', color: 'text-[#7C3AED]' },
];

function MediaTile({
  item,
  onClick,
  className = '',
}: {
  item: PostMedia;
  onClick?: () => void;
  className?: string;
}) {
  const [resolvedUrl, setResolvedUrl] = useState(item.isLocal ? '' : item.url);
  const [videoStarted, setVideoStarted] = useState(false);

  useEffect(() => {
    let active = true;
    let objUrl = '';
    if (item.isLocal && item.localKey) {
      void getLocalMedia(item.localKey).then((blob) => {
        if (!active || !blob) return;
        objUrl = URL.createObjectURL(blob);
        setResolvedUrl(objUrl);
      });
    } else {
      setResolvedUrl(item.url);
    }
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [item.url, item.isLocal, item.localKey]);

  if (!resolvedUrl) {
    return <div className={`bg-[#EFEAFB] ${className}`} />;
  }

  if (item.type === 'video') {
    if (!videoStarted && item.poster) {
      return (
        <button
          type="button"
          onClick={() => setVideoStarted(true)}
          aria-label={`Play video: ${item.alt || 'Meghan'}`}
          className={`relative block w-full bg-[#140A24] overflow-hidden cursor-pointer group ${className}`}
        >
          <img
            src={item.poster}
            alt={item.alt || 'Video preview'}
            loading="lazy"
            decoding="async"
            className="w-full max-h-[540px] object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1E0B45]/75 via-[#1E0B45]/20 to-transparent"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-16 h-16 rounded-full bg-white/95 text-[#5B21B6] flex items-center justify-center shadow-2xl ring-4 ring-[#7C3AED]/40 group-hover:scale-105 transition-transform">
              <Play className="w-7 h-7 ml-1" fill="currentColor" />
            </span>
          </span>
          <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-xs font-bold">
            Tap to play video
          </span>
        </button>
      );
    }

    return (
      <div className={`bg-[#140A24] overflow-hidden ${className}`}>
        <video
          src={resolvedUrl}
          poster={item.poster || undefined}
          controls
          autoPlay={videoStarted}
          playsInline
          preload="none"
          className="w-full max-h-[540px] object-contain mx-auto"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`block overflow-hidden bg-[#F1ECFA] cursor-pointer group ${className}`}
    >
      <img
        src={resolvedUrl}
        alt={item.alt || 'Meghan'}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
      />
    </button>
  );
}

export function PostCard({
  post,
  name,
  avatarUrl,
  countdown,
  celebrationPreview,
  reasons,
  onReact,
  onAddComment,
  onDeletePost,
  onOpenLightbox,
  onToggleCelebration,
  onOpenWishModal,
  onShareToast,
}: PostCardProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [reasonIdx, setReasonIdx] = useState(0);

  const totalReactions = Object.values(post.reactions).reduce(
    (sum, n) => sum + n,
    0
  );

  const topEmojis = (Object.entries(post.reactions) as [ReactionType, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([type]) => REACTIONS.find((r) => r.type === type)?.emoji || '❤️');

  const activeReactionMeta = REACTIONS.find((r) => r.type === post.myReaction);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(post.id, authorName.trim() || 'Guest', commentText.trim());
    setCommentText('');
    setCommentsOpen(true);
  };

  return (
    <article className="rounded-2xl bg-white border border-[#E5DFF3] shadow-[0_2px_10px_rgba(76,29,149,0.04)] overflow-visible">
      {/* Clean Card Header — no fake "feeling" or fake "2 days ago" timestamps */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#6D28D9] to-[#E879F9] shrink-0">
            <img
              src={avatarUrl}
              alt={name}
              className="w-full h-full rounded-full object-cover ring-2 ring-white"
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold text-[#1C1030] leading-snug truncate">
              {post.title}
            </h3>
            <p className="text-xs text-[#75688F] mt-0.5 truncate">
              {post.label || 'Birthday Memory'}
              {post.createdAt ? ` · ${post.createdAt}` : ''}
            </p>
          </div>
        </div>

        {onDeletePost && post.id.startsWith('post-custom-') && (
          <button
            type="button"
            aria-label="Delete memory"
            onClick={() => onDeletePost(post.id)}
            className="p-2 rounded-full text-[#7E6FA1] hover:text-[#DB2777] hover:bg-[#F5F0FF] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {post.caption && (
        <p className="px-4 pb-3.5 text-[15px] leading-relaxed text-[#24173A] whitespace-pre-line">
          {post.caption}
        </p>
      )}

      {post.isCountdownCard && (
        <div className="px-4 pb-4">
          <FullCountdownCard
            name={name}
            countdown={countdown}
            celebrationPreview={celebrationPreview}
            onToggleCelebration={onToggleCelebration}
            onOpenWishModal={onOpenWishModal}
          />
        </div>
      )}

      {post.isComplimentCard && reasons.length > 0 && (
        <div className="px-4 pb-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#F5F0FF] via-[#FAF5FF] to-[#FCE7F3] border border-[#E4D8FA] p-6 sm:p-7 text-center space-y-4">
            <p className="text-xs font-semibold text-[#7C3AED]">
              Note {reasonIdx + 1} of {reasons.length}
            </p>
            <p className="font-display text-2xl sm:text-[28px] italic text-[#2E1065] leading-snug max-w-lg mx-auto">
              “{reasons[reasonIdx % reasons.length]}”
            </p>
            <button
              type="button"
              onClick={() => setReasonIdx((prev) => (prev + 1) % reasons.length)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Show another note
            </button>
          </div>
        </div>
      )}

      {post.media.length === 1 && (
        <MediaTile
          item={post.media[0]}
          onClick={() =>
            post.media[0].type === 'image' &&
            onOpenLightbox(post.media[0].url, post.media[0].alt || name)
          }
          className={post.media[0].type === 'video' ? 'w-full' : 'w-full max-h-[540px]'}
        />
      )}

      {post.media.length === 2 && (
        <div className="grid grid-cols-2 gap-1 bg-white">
          {post.media.map((m, idx) => (
            <MediaTile
              key={m.url + idx}
              item={m}
              onClick={() => m.type === 'image' && onOpenLightbox(m.url, m.alt || name)}
              className="aspect-[3/4] w-full"
            />
          ))}
        </div>
      )}

      {post.media.length === 3 && (
        <div className="grid grid-cols-2 gap-1 bg-white">
          <MediaTile
            item={post.media[0]}
            onClick={() =>
              post.media[0].type === 'image' &&
              onOpenLightbox(post.media[0].url, post.media[0].alt || name)
            }
            className="row-span-2 aspect-[3/4] h-full w-full"
          />
          <MediaTile
            item={post.media[1]}
            onClick={() =>
              post.media[1].type === 'image' &&
              onOpenLightbox(post.media[1].url, post.media[1].alt || name)
            }
            className="aspect-square w-full"
          />
          <MediaTile
            item={post.media[2]}
            onClick={() =>
              post.media[2].type === 'image' &&
              onOpenLightbox(post.media[2].url, post.media[2].alt || name)
            }
            className="aspect-square w-full"
          />
        </div>
      )}

      {post.media.length >= 4 && (
        <div className="grid grid-cols-2 gap-1 bg-white">
          {post.media.slice(0, 4).map((m, idx) => (
            <MediaTile
              key={m.url + idx}
              item={m}
              onClick={() => m.type === 'image' && onOpenLightbox(m.url, m.alt || name)}
              className="aspect-square w-full"
            />
          ))}
        </div>
      )}

      {/* Real Reaction & Comment Summary (only shows numbers once > 0) */}
      {(totalReactions > 0 || post.comments.length > 0) && (
        <div className="px-4 py-2.5 flex items-center justify-between text-xs text-[#6B6180] border-b border-[#F1ECFA]">
          <div className="flex items-center gap-1.5">
            {totalReactions > 0 && (
              <>
                <span className="flex items-center -space-x-1">
                  {topEmojis.map((em, i) => (
                    <span
                      key={em + i}
                      className="w-5 h-5 rounded-full bg-[#F5F0FF] ring-2 ring-white flex items-center justify-center text-[11px]"
                    >
                      {em}
                    </span>
                  ))}
                </span>
                <span className="font-semibold tabular-nums text-[#4E4266]">
                  {totalReactions}
                </span>
              </>
            )}
          </div>

          {post.comments.length > 0 && (
            <button
              type="button"
              onClick={() => setCommentsOpen((prev) => !prev)}
              className="hover:underline cursor-pointer"
            >
              {post.comments.length}{' '}
              {post.comments.length === 1 ? 'wish' : 'wishes'}
            </button>
          )}
        </div>
      )}

      {/* Action Buttons Row */}
      <div className="px-2 py-1 grid grid-cols-3 gap-1 relative border-t border-[#F6F3FC]">
        <div
          className="relative"
          onMouseEnter={() => setShowPicker(true)}
          onMouseLeave={() => setShowPicker(false)}
        >
          {showPicker && (
            <div className="animate-pop absolute bottom-full left-1 mb-1.5 flex items-center gap-1 px-2 py-1.5 rounded-full bg-white border border-[#E5DFF3] shadow-[0_10px_28px_rgba(46,16,101,0.18)] z-30">
              {REACTIONS.map((r) => (
                <button
                  key={r.type}
                  type="button"
                  title={r.label}
                  onClick={() => {
                    onReact(post.id, r.type);
                    setShowPicker(false);
                  }}
                  className="w-9 h-9 rounded-full hover:bg-[#F3F0FA] hover:scale-125 transition-transform flex items-center justify-center text-xl cursor-pointer"
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onReact(post.id, post.myReaction ? post.myReaction : 'love')}
            className={`w-full py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer hover:bg-[#F5F0FF] ${
              activeReactionMeta ? activeReactionMeta.color : 'text-[#5E5275]'
            }`}
          >
            {activeReactionMeta ? (
              <>
                <span className="text-base leading-none">{activeReactionMeta.emoji}</span>
                <span>{activeReactionMeta.label}</span>
              </>
            ) : (
              <>
                <ThumbsUp className="w-4 h-4" />
                <span>React</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCommentsOpen((prev) => !prev)}
          className="py-2 rounded-lg text-sm font-semibold text-[#5E5275] hover:bg-[#F5F0FF] hover:text-[#4C1D95] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Leave wish</span>
        </button>

        <button
          type="button"
          onClick={onShareToast}
          className="py-2 rounded-lg text-sm font-semibold text-[#5E5275] hover:bg-[#F5F0FF] hover:text-[#4C1D95] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>Share</span>
        </button>
      </div>

      {/* Real Wishes / Comments Section */}
      {commentsOpen && (
        <div className="px-4 pt-3 pb-4 border-t border-[#F1ECFA] space-y-3 bg-[#FCFBFF] rounded-b-2xl">
          {post.comments.length === 0 ? (
            <p className="text-xs text-[#7E6FA1]">
              Be the first to leave a birthday wish here.
            </p>
          ) : (
            post.comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#C084FC] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {c.author.charAt(0).toUpperCase()}
                </div>
                <div className="bg-[#F2EEFA] rounded-2xl px-3.5 py-2 max-w-[85%]">
                  <p className="text-xs font-bold text-[#2E1065]">{c.author}</p>
                  <p className="text-[13px] text-[#24173A] leading-snug mt-0.5">
                    {c.text}
                  </p>
                  <p className="text-[10px] text-[#7A6C96] mt-1 inline-flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 text-[#7C3AED]" fill="currentColor" />
                    {c.createdAt}
                  </p>
                </div>
              </div>
            ))
          )}

          <form onSubmit={handleSubmitComment} className="space-y-2 pt-1">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name"
              className="w-full sm:w-48 h-8 px-3 rounded-full bg-[#F2EEFA] text-xs text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
            />
            <div className="relative">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a real birthday wish for Meghan..."
                className="w-full h-9 pl-3.5 pr-10 rounded-full bg-[#F2EEFA] text-sm text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/35"
              />
              <button
                type="submit"
                aria-label="Send wish"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[#7C3AED] hover:bg-[#E4DAF7] flex items-center justify-center cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
