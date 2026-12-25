import {
  Cake,
  Clapperboard,
  Home,
  Images,
  Link2,
  MessageCircleHeart,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { MainTab, ProfileInfo } from '../types';

interface FbTopNavProps {
  profile: ProfileInfo;
  activeTab: MainTab;
  searchQuery: string;
  guestbookCount: number;
  onTabChange: (tab: MainTab) => void;
  onSearchChange: (q: string) => void;
  onOpenCreatePost: () => void;
  onToggleGuestbook: () => void;
  onCopyShareLink: () => void;
  onOpenBirthdayModal: () => void;
}

const CENTER_TABS: { id: MainTab; label: string; icon: typeof Home }[] = [
  { id: 'posts', label: 'Surprise', icon: Home },
  { id: 'videos', label: 'Videos', icon: Clapperboard },
  { id: 'photos', label: 'Photos', icon: Images },
  { id: 'countdown', label: 'Countdown', icon: Cake },
  { id: 'about', label: 'About', icon: UserRound },
];

export function FbTopNav({
  profile,
  activeTab,
  searchQuery,
  guestbookCount,
  onTabChange,
  onSearchChange,
  onOpenCreatePost,
  onToggleGuestbook,
  onCopyShareLink,
  onOpenBirthdayModal,
}: FbTopNavProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5DFF3] shadow-[0_2px_12px_rgba(91,33,182,0.06)]">
      <div className="h-14 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 max-w-[1440px] mx-auto">
        {/* Left: Purple Monogram + Search */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0 lg:w-[300px]">
          <button
            type="button"
            onClick={() => onTabChange('posts')}
            aria-label="Go to Meghan's birthday surprise"
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#A855F7] text-white font-display font-bold text-2xl leading-none flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer shrink-0"
          >
            m
          </button>

          <div className="relative hidden sm:flex items-center flex-1 max-w-[230px]">
            <Search className="w-4 h-4 text-[#7E6FA1] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search memories & wishes"
              aria-label="Search memories and wishes"
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#F3F0FA] text-sm text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 transition-all"
            />
          </div>
        </div>

        {/* Center: Clean 5-Tab Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-1 h-full flex-1 max-w-[560px]"
        >
          {CENTER_TABS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => onTabChange(item.id)}
                className={`relative flex-1 h-full flex items-center justify-center rounded-lg my-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#6D28D9]'
                    : 'text-[#6B6180] hover:bg-[#F3F0FA] hover:text-[#4C1D95]'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.3 : 1.9} />
                {active && (
                  <span className="absolute bottom-[-4px] inset-x-2 h-[3px] rounded-t-full bg-[#7C3AED]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Real Functional Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 lg:w-[300px] justify-end">
          <button
            type="button"
            onClick={onCopyShareLink}
            aria-label="Copy share link"
            title="Copy shareable link for Meghan & friends"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#F1ECFA] hover:bg-[#E4DAF7] text-[#4C1D95] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Link2 className="w-3.5 h-3.5" />
            Share link
          </button>

          <button
            type="button"
            onClick={onOpenCreatePost}
            aria-label="Add memory"
            title="Add photo, video, or birthday note"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F1ECFA] hover:bg-[#E4DAF7] text-[#4C1D95] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onToggleGuestbook}
            aria-label="Open birthday guestbook"
            title="Birthday guestbook wishes"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F1ECFA] hover:bg-[#E4DAF7] text-[#4C1D95] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MessageCircleHeart className="w-5 h-5" strokeWidth={2} />
            {guestbookCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7C3AED] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {guestbookCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBirthdayModal}
            aria-label="Open birthday wish candle"
            title="Make a birthday wish"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden ring-2 ring-[#7C3AED] hover:ring-[#A855F7] transition-all cursor-pointer shrink-0"
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* Mobile Tab Strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden grid grid-cols-5 border-t border-[#F0EBF9] h-11"
      >
        {CENTER_TABS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-label={item.label}
              className={`relative flex items-center justify-center transition-colors cursor-pointer ${
                active ? 'text-[#6D28D9]' : 'text-[#6B6180]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.9} />
              {active && (
                <span className="absolute bottom-0 inset-x-3 h-[3px] rounded-t-full bg-[#7C3AED]" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
