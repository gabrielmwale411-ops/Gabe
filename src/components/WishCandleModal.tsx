import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { ProfileInfo } from '../types';

interface WishCandleModalProps {
  open: boolean;
  profile: ProfileInfo;
  onClose: () => void;
  onSaveWish: (wish: string) => void;
  onCelebrate: () => void;
}

export function WishCandleModal({
  open,
  profile,
  onClose,
  onSaveWish,
  onCelebrate,
}: WishCandleModalProps) {
  const [lit, setLit] = useState(true);
  const [wishDraft, setWishDraft] = useState(profile.savedWish || '');
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleBlowOut = () => {
    if (!lit) return;
    setLit(false);
    onCelebrate();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveWish(wishDraft.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday wish candle"
      className="fixed inset-0 z-50 bg-[#140A24]/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal relative w-full max-w-md rounded-2xl bg-gradient-to-b from-[#2E1065] via-[#4C1D95] to-[#6D28D9] text-white p-7 shadow-2xl border border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wish modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Interactive Purple Birthday Cake & Candle */}
        <div className="flex flex-col items-center pt-2 pb-5">
          <button
            type="button"
            onClick={handleBlowOut}
            aria-label={lit ? 'Blow out candle' : 'Candle blown out'}
            className="flex flex-col items-center cursor-pointer focus-visible:outline-none"
          >
            <div className="h-14 flex items-end justify-center">
              {lit ? (
                <div className="relative animate-candle">
                  <div className="w-6 h-10 rounded-full bg-gradient-to-t from-[#F59E0B] via-[#FDE047] to-white shadow-[0_0_26px_rgba(253,224,71,0.85)]" />
                </div>
              ) : (
                <div className="w-2.5 h-10 rounded-full bg-white/50 blur-[2px] animate-smoke" />
              )}
            </div>
            <div className="w-[2px] h-2 bg-[#1C1030]" />
            <div className="w-5 h-14 rounded-t-sm bg-gradient-to-r from-[#F5D0FE] via-white to-[#DDD6FE]" />
            {/* Cake Tiers */}
            <div className="w-36 h-10 rounded-t-xl bg-gradient-to-r from-[#9333EA] via-[#C084FC] to-[#9333EA] border-t-4 border-[#FDE68A] shadow-md" />
            <div className="w-44 h-12 rounded-t-lg bg-gradient-to-r from-[#581C87] via-[#7E22CE] to-[#581C87] border-t-2 border-[#E9D5FF]" />
            <div className="w-52 h-3 rounded-full bg-[#F5F0FF] shadow-lg" />
          </button>

          <p className="text-xs font-semibold text-[#FDE68A] mt-4">
            {lit
              ? 'Tap the flame to make a wish & blow it out!'
              : `Wish made — Happy Birthday, ${profile.name}!`}
          </p>

          {!lit && (
            <button
              type="button"
              onClick={() => setLit(true)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Relight candle
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3 pt-4 border-t border-white/15">
          <label
            htmlFor="meghan-wish-input"
            className="block text-xs font-semibold text-[#EDE9FE]"
          >
            Save {profile.name}’s birthday wish for January 2nd
          </label>
          <div className="flex gap-2">
            <input
              id="meghan-wish-input"
              type="text"
              value={wishDraft}
              onChange={(e) => setWishDraft(e.target.value)}
              placeholder="Write a wish for this year..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-white/15 border border-white/25 text-sm text-white placeholder:text-white/55 focus:outline-none focus:ring-2 focus:ring-[#FDE68A]/50"
            />
            <button
              type="submit"
              className="px-4 h-10 rounded-xl bg-[#FDE68A] hover:bg-[#FEF08A] text-[#2E1065] text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
            >
              {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
