import { ChevronLeft, ChevronRight, Heart, Play, X } from 'lucide-react';
import { StoryItem } from '../types';

interface StoriesStripProps {
  stories: StoryItem[];
  onOpenStory: (index: number) => void;
  onAddStory: () => void;
}

export function StoriesStrip({
  stories,
  onOpenStory,
  onAddStory,
}: StoriesStripProps) {
  return (
    <div className="rounded-2xl bg-white border border-[#E5DFF3] p-3 sm:p-4 shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={onAddStory}
          className="relative w-[108px] h-[176px] rounded-xl overflow-hidden bg-[#F5F0FF] border border-[#DDD6FE] hover:border-[#7C3AED] shrink-0 flex flex-col justify-end p-2.5 text-left transition-colors cursor-pointer group"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#7C3AED]/10 to-[#5B21B6]/20" />
          <div className="relative z-10 w-9 h-9 rounded-full bg-[#7C3AED] text-white flex items-center justify-center mb-auto mt-10 mx-auto ring-4 ring-white shadow-sm group-hover:scale-105 transition-transform text-xl font-bold leading-none">
            +
          </div>
          <span className="relative z-10 text-xs font-bold text-[#3B0764] text-center leading-tight">
            Add Memory
          </span>
        </button>

        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpenStory(idx)}
            className="relative w-[112px] h-[176px] rounded-xl overflow-hidden shrink-0 group cursor-pointer bg-[#1E1033] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
          >
            {story.mediaType === 'video' ? (
              <video
                src={story.mediaUrl}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <img
                src={story.mediaUrl}
                alt={story.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1E0B45]/85 via-transparent to-black/25"
            />

            <div className="absolute top-2.5 left-2.5 w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-[#7C3AED] to-[#E879F9] flex items-center justify-center">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#2E1065] flex items-center justify-center">
                {story.mediaType === 'video' ? (
                  <Play className="w-3.5 h-3.5 text-white ml-0.5" fill="currentColor" />
                ) : (
                  <img
                    src={story.mediaUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>

            <div className="absolute inset-x-2.5 bottom-2.5">
              <p className="text-xs font-bold text-white leading-tight drop-shadow-sm">
                {story.label}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

interface StoryViewerProps {
  stories: StoryItem[];
  activeIndex: number | null;
  onChangeIndex: (idx: number) => void;
  onClose: () => void;
  onHeart: () => void;
}

export function StoryViewer({
  stories,
  activeIndex,
  onChangeIndex,
  onClose,
  onHeart,
}: StoryViewerProps) {
  if (activeIndex === null || !stories[activeIndex]) return null;
  const story = stories[activeIndex];

  const prev = () =>
    onChangeIndex((activeIndex - 1 + stories.length) % stories.length);
  const next = () => {
    if (activeIndex >= stories.length - 1) {
      onClose();
    } else {
      onChangeIndex(activeIndex + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Highlight: ${story.label}`}
      className="fixed inset-0 z-50 bg-[#0F071E]/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close viewer"
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer z-20"
      >
        <X className="w-5 h-5" />
      </button>

      <button
        type="button"
        aria-label="Previous highlight"
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        className="hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        aria-label="Next highlight"
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        className="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        className="relative w-full max-w-[420px] h-[82vh] max-h-[760px] rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-3 inset-x-3 z-20 flex items-center gap-1">
          {stories.map((s, idx) => (
            <div
              key={s.id}
              className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className={`h-full bg-white ${
                  idx <= activeIndex ? 'w-full' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        <div className="absolute top-7 inset-x-4 z-20 text-white">
          <p className="text-sm font-bold leading-tight">{story.label}</p>
          <p className="text-[11px] text-white/75">For Meghan · January 2nd</p>
        </div>

        {story.mediaType === 'video' ? (
          <video
            key={story.id}
            src={story.mediaUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <img
            key={story.id}
            src={story.mediaUrl}
            alt={story.caption}
            className="w-full h-full object-cover"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end justify-between gap-3">
          <p className="text-sm font-medium text-white leading-snug">
            {story.caption}
          </p>
          <button
            type="button"
            aria-label="Send love"
            onClick={onHeart}
            className="w-11 h-11 rounded-full bg-[#9333EA] hover:bg-[#A855F7] text-white flex items-center justify-center shrink-0 transition-transform active:scale-90 cursor-pointer"
          >
            <Heart className="w-5 h-5" fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}
