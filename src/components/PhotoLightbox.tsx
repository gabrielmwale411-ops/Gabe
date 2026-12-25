import { useEffect } from 'react';
import { X } from 'lucide-react';

interface PhotoLightboxProps {
  media: { url: string; alt: string } | null;
  onClose: () => void;
}

export function PhotoLightbox({ media, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!media) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [media, onClose]);

  if (!media) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={media.alt}
      className="fixed inset-0 z-50 bg-[#0F071E]/94 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo viewer"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="animate-modal max-w-4xl w-full flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={media.url}
          alt={media.alt}
          className="max-h-[82vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
        />
        <p className="text-sm font-medium text-[#EDE9FE] text-center">
          {media.alt}
        </p>
      </div>
    </div>
  );
}
