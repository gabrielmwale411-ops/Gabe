import {
  Cake,
  Link2,
  MessageCircleHeart,
  PartyPopper,
  Plus,
} from 'lucide-react';
import { MainTab, ProfileInfo } from '../types';
import { CountdownState, padTwo } from '../lib/countdown';
import { MEGHAN_MEDIA } from '../data/defaults';

interface ProfileHeaderProps {
  profile: ProfileInfo;
  photoCount: number;
  videoCount: number;
  activeTab: MainTab;
  countdown: CountdownState;
  celebrationPreview: boolean;
  onTabChange: (tab: MainTab) => void;
  onOpenAvatarStory: () => void;
  onOpenWishModal: () => void;
  onOpenCreatePost: () => void;
  onToggleCelebration: () => void;
  onOpenGuestbook: () => void;
  onCopyShareLink: () => void;
}

const PROFILE_TABS: { id: MainTab; label: string }[] = [
  { id: 'posts', label: 'Surprise' },
  { id: 'about', label: 'About' },
  { id: 'photos', label: 'Photos' },
  { id: 'videos', label: 'Videos' },
  { id: 'countdown', label: 'Countdown' },
  { id: 'letters', label: 'Letters' },
];

export function ProfileHeader({
  profile,
  photoCount,
  videoCount,
  activeTab,
  countdown,
  celebrationPreview,
  onTabChange,
  onOpenAvatarStory,
  onOpenWishModal,
  onOpenCreatePost,
  onToggleCelebration,
  onOpenGuestbook,
  onCopyShareLink,
}: ProfileHeaderProps) {
  const isCelebrating = countdown.isBirthdayToday || celebrationPreview;

  return (
    <section className="bg-white border-b border-[#E5DFF3] shadow-[0_2px_10px_rgba(76,29,149,0.04)]">
      <div className="max-w-[1140px] mx-auto">
        {/* Royal Purple Surprise Cover Banner */}
        <div className="relative h-[220px] sm:h-[290px] md:h-[340px] w-full overflow-hidden md:rounded-b-2xl bg-gradient-to-br from-[#2E1065] via-[#5B21B6] to-[#9333EA]">
          <div className="absolute inset-y-0 right-0 w-full md:w-[62%] grid grid-cols-3 gap-1.5 opacity-60">
            <img
              src={MEGHAN_MEDIA.butterflyFilter}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <img
              src={MEGHAN_MEDIA.whiteBow}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <img
              src={MEGHAN_MEDIA.auburnTwists}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#2E1065]/95 via-[#4C1D95]/78 to-[#7C3AED]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1E0B45]/85 to-transparent"
          />

          <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="text-white/95 text-xs font-semibold tracking-wide flex items-center gap-2">
                <Cake className="w-4 h-4 text-[#FDE68A]" />
                <span>Birthday Surprise · January 2nd</span>
              </div>

              <button
                type="button"
                onClick={onToggleCelebration}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  celebrationPreview
                    ? 'bg-[#FDE68A] text-[#2E1065]'
                    : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                }`}
              >
                <PartyPopper className="w-3.5 h-3.5" />
                {celebrationPreview ? 'Birthday Mode On' : 'Preview Birthday'}
              </button>
            </div>

            <div className="max-w-lg pb-6 md:pb-2 md:pl-[195px]">
              <p className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight drop-shadow-sm">
                {isCelebrating
                  ? `Happy Birthday, ${profile.name}!`
                  : `Counting down to ${profile.name}’s Day`}
              </p>

              {!isCelebrating ? (
                <div className="mt-3 inline-flex items-center gap-3 sm:gap-5 px-4 py-2 rounded-xl bg-black/30 backdrop-blur-md border border-white/15 text-white">
                  {[
                    { v: String(countdown.days).padStart(2, '0'), l: 'Days' },
                    { v: padTwo(countdown.hours), l: 'Hrs' },
                    { v: padTwo(countdown.minutes), l: 'Min' },
                    { v: padTwo(countdown.seconds), l: 'Sec' },
                  ].map((u) => (
                    <div key={u.l} className="text-center min-w-[36px]">
                      <div className="font-mono text-lg sm:text-xl font-bold tabular-nums leading-none">
                        {u.v}
                      </div>
                      <div className="text-[10px] text-[#DDD6FE] mt-0.5 font-medium">
                        {u.l}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#FDE68A] font-semibold">
                  All sealed letters are unlocked &amp; her birthday cake is ready.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Profile Avatar + Real Tribute Summary + Share Actions */}
        <div className="px-4 sm:px-8 pb-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-14 sm:-mt-16 md:-mt-12 relative z-20">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-5">
              <button
                type="button"
                onClick={onOpenAvatarStory}
                aria-label="Open Meghan's photo reel"
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-full p-[4px] bg-gradient-to-tr from-[#5B21B6] via-[#9333EA] to-[#E879F9] shadow-lg shrink-0 hover:scale-[1.02] transition-transform cursor-pointer self-start"
              >
                <div className="w-full h-full rounded-full p-[3px] bg-white overflow-hidden">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </button>

              <div className="pb-2 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                  Birthday Surprise Page
                </p>
                <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-[#1C1030] leading-none">
                  For {profile.name}
                </h1>
                <p className="text-sm font-medium text-[#5E5275]">
                  January 2nd · {photoCount} photos · {videoCount} videos
                </p>
              </div>
            </div>

            {/* Clean Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <button
                type="button"
                onClick={onOpenWishModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Cake className="w-4 h-4" />
                Make a wish
              </button>

              <button
                type="button"
                onClick={onOpenGuestbook}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EFEAFB] hover:bg-[#E4DAF7] text-[#4C1D95] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageCircleHeart className="w-4 h-4" />
                Sign guestbook
              </button>

              <button
                type="button"
                onClick={onCopyShareLink}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#EFEAFB] hover:bg-[#E4DAF7] text-[#4C1D95] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Link2 className="w-4 h-4" />
                Copy link
              </button>

              <button
                type="button"
                onClick={onOpenCreatePost}
                aria-label="Add a birthday post"
                title="Add a photo, video, or note"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#EFEAFB] hover:bg-[#E4DAF7] text-[#4C1D95] transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-5 pt-2 border-t border-[#ECE7F6] flex items-center gap-1 overflow-x-auto no-scrollbar">
            {PROFILE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative px-4 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#6D28D9]'
                      : 'text-[#5E5275] hover:bg-[#F3F0FA] hover:text-[#2E1065]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-2 h-[3px] rounded-t-full bg-[#7C3AED]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
