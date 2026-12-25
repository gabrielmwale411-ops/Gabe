import { useState } from 'react';
import { LogIn, X } from 'lucide-react';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function SignInModal({ open, onClose, onSuccess }: SignInModalProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { signInWithGoogle } = await import('../lib/firebase');
      await signInWithGoogle();
      onSuccess();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in cancelled.'
          : 'Could not sign in right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to interact"
      className="fixed inset-0 z-50 bg-[#140A24]/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal relative w-full max-w-sm rounded-2xl bg-white border border-[#E5DFF3] p-7 text-center shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3F0FA] hover:bg-[#E4DAF7] text-[#4C1D95] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-[#6D28D9] to-[#A855F7] text-white flex items-center justify-center">
          <LogIn className="w-5 h-5" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-[#1C1030]">
            Join Meghan’s Surprise
          </h2>
          <p className="text-sm text-[#5E5275] leading-relaxed">
            Sign in with Google so your reaction, birthday wish, or message saves live for everyone who opens this link.
          </p>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-[#BE185D]">{errorMsg}</p>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleSignIn}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] hover:from-[#5B21B6] hover:to-[#7E22CE] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>
      </div>
    </div>
  );
}
