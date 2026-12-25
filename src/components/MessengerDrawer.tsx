import { useState } from 'react';
import { MessageCircleHeart, Send, X } from 'lucide-react';
import { GuestbookNote, ProfileInfo } from '../types';

interface GuestbookDrawerProps {
  open: boolean;
  profile: ProfileInfo;
  notes: GuestbookNote[];
  onClose: () => void;
  onAddNote: (author: string, text: string) => void;
}

export function MessengerDrawer({
  open,
  profile,
  notes,
  onClose,
  onAddNote,
}: GuestbookDrawerProps) {
  const [author, setAuthor] = useState('');
  const [draft, setDraft] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddNote(author.trim() || 'Guest', draft.trim());
    setDraft('');
  };

  return (
    <div
      role="dialog"
      aria-label="Birthday Guestbook"
      className="animate-pop fixed bottom-0 right-0 sm:right-5 z-50 w-full sm:w-[370px] h-[75vh] sm:h-[470px] bg-white sm:rounded-t-2xl border border-[#DDD6FE] shadow-[0_14px_45px_rgba(46,16,101,0.28)] flex flex-col overflow-hidden"
    >
      {/* Header — no fake "online green dot" */}
      <div className="px-4 py-3 bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#9333EA] text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-white/50 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight truncate">
              {profile.name}’s Guestbook
            </p>
            <p className="text-[11px] text-[#EDE9FE]">
              {notes.length === 0
                ? 'Leave the first birthday wish'
                : `${notes.length} ${notes.length === 1 ? 'wish' : 'wishes'} signed`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close guestbook"
          className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Wishes List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF8FE]">
        {notes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 text-[#6B6180] gap-2">
            <MessageCircleHeart className="w-8 h-8 text-[#9333EA]/60" />
            <p className="text-sm font-bold text-[#2E1065]">
              No wishes yet
            </p>
            <p className="text-xs leading-relaxed">
              Sign your name below and write a birthday wish for {profile.name}.
            </p>
          </div>
        ) : (
          notes.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl bg-white border border-[#E8E0F8] p-3.5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-xs font-bold text-[#5B21B6]">{n.author}</p>
                <span className="text-[10px] text-[#8E7FA8]">{n.createdAt}</span>
              </div>
              <p className="text-[13px] text-[#24173A] leading-relaxed">
                {n.text}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-[#ECE7F6] bg-white space-y-2"
      >
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className="w-full h-8 px-3 rounded-full bg-[#F3F0FA] text-xs text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
        />
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Write a birthday wish for ${profile.name}...`}
            className="flex-1 h-9 px-3.5 rounded-full bg-[#F3F0FA] text-sm text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
          />
          <button
            type="submit"
            aria-label="Sign guestbook"
            className="w-9 h-9 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
