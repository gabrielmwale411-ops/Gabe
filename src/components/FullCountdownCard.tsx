import { Cake, CalendarHeart, PartyPopper } from 'lucide-react';
import { CountdownState, padTwo } from '../lib/countdown';

interface FullCountdownCardProps {
  name: string;
  countdown: CountdownState;
  celebrationPreview: boolean;
  expanded?: boolean;
  onToggleCelebration: () => void;
  onOpenWishModal: () => void;
}

export function FullCountdownCard({
  name,
  countdown,
  celebrationPreview,
  expanded = false,
  onToggleCelebration,
  onOpenWishModal,
}: FullCountdownCardProps) {
  const isCelebrating = countdown.isBirthdayToday || celebrationPreview;
  const totalHoursLeft = countdown.days * 24 + countdown.hours;
  const totalMinutesLeft = totalHoursLeft * 60 + countdown.minutes;

  const units = [
    { label: 'Days', value: String(countdown.days).padStart(2, '0') },
    { label: 'Hours', value: padTwo(countdown.hours) },
    { label: 'Minutes', value: padTwo(countdown.minutes) },
    { label: 'Seconds', value: padTwo(countdown.seconds) },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#2E1065] via-[#5B21B6] to-[#9333EA] text-white shadow-[0_14px_38px_rgba(76,29,149,0.22)] ${
        expanded ? 'p-6 sm:p-10' : 'p-5 sm:p-6'
      }`}
    >
      {/* Subtle light orb glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E879F9]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#4C1D95]/60 blur-3xl"
      />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#FDE68A]">
              <CalendarHeart className="w-4 h-4" />
              {countdown.formattedTarget}
            </p>
            <h3
              className={`font-display font-bold leading-tight mt-1 ${
                expanded ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {isCelebrating
                ? `Happy Birthday, ${name}!`
                : `${name}’s Birthday Countdown`}
            </h3>
          </div>

          <button
            type="button"
            onClick={onToggleCelebration}
            className={`self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              celebrationPreview
                ? 'bg-[#FDE68A] text-[#2E1065]'
                : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
            }`}
          >
            <PartyPopper className="w-4 h-4" />
            {celebrationPreview ? 'Exit Preview' : 'Preview Birthday'}
          </button>
        </div>

        {isCelebrating ? (
          <div className="rounded-2xl bg-white/12 border border-white/20 p-6 text-center space-y-3">
            <p className="font-display text-3xl sm:text-4xl text-[#FDE68A]">
              It is officially January 2nd!
            </p>
            <p className="text-sm text-[#EDE9FE] max-w-md mx-auto">
              Every sealed letter is unlocked and the birthday cake candle is glowing just for Meghan.
            </p>
            <button
              type="button"
              onClick={onOpenWishModal}
              className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-[#4C1D95] font-bold text-sm hover:bg-[#FDE68A] transition-colors cursor-pointer"
            >
              <Cake className="w-4 h-4" />
              Blow out birthday candle
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {units.map((u) => (
                <div
                  key={u.label}
                  className={`rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-center ${
                    expanded ? 'py-6 px-2 sm:py-8' : 'py-4 px-1.5 sm:py-5'
                  }`}
                >
                  <div
                    className={`font-mono font-bold tabular-nums leading-none text-white ${
                      expanded
                        ? 'text-3xl sm:text-6xl'
                        : 'text-2xl sm:text-4xl'
                    }`}
                  >
                    {u.value}
                  </div>
                  <div
                    className={`font-semibold text-[#DDD6FE] mt-2 ${
                      expanded ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
                    }`}
                  >
                    {u.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Wait Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#E9D5FF] font-medium">
                <span>Progress to January 2nd</span>
                <span className="font-mono tabular-nums font-bold text-[#FDE68A]">
                  {countdown.yearProgress}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#DDD6FE] via-[#F0ABFC] to-[#FDE68A] transition-all duration-700"
                  style={{ width: `${countdown.yearProgress}%` }}
                />
              </div>
            </div>

            {expanded && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-white/10 border border-white/15 p-4">
                  <p className="text-xs text-[#DDD6FE]">Total hours left</p>
                  <p className="font-mono text-2xl font-bold tabular-nums mt-1">
                    {totalHoursLeft.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/15 p-4">
                  <p className="text-xs text-[#DDD6FE]">Total minutes left</p>
                  <p className="font-mono text-2xl font-bold tabular-nums mt-1">
                    {totalMinutesLeft.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#DDD6FE]">Ready early?</p>
                    <p className="text-sm font-bold mt-1">Light her candle</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWishModal}
                    className="w-10 h-10 rounded-full bg-[#FDE68A] text-[#2E1065] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
                    aria-label="Open birthday wish candle"
                  >
                    <Cake className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
