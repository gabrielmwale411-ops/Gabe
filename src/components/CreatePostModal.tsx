import { useRef, useState } from 'react';
import { ImagePlus, Video, X } from 'lucide-react';
import { PostItem, PostMedia, ProfileInfo } from '../types';
import { createId, saveLocalMedia } from '../lib/storage';

interface CreatePostModalProps {
  open: boolean;
  profile: ProfileInfo;
  onClose: () => void;
  onCreatePost: (
    post: PostItem,
    extraMedia?: { file: File; id: string; type: 'image' | 'video'; caption: string; title: string }
  ) => void;
}

export function CreatePostModal({
  open,
  profile,
  onClose,
  onCreatePost,
}: CreatePostModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [fileType, setFileType] = useState<'image' | 'video'>('image');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(f);
    setFileType(f.type.startsWith('video/') ? 'video' : 'image');
    setPreviewUrl(URL.createObjectURL(f));
  };

  const resetAndClose = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAuthorName('');
    setTitle('');
    setCaption('');
    setSelectedFile(null);
    setPreviewUrl('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !selectedFile) return;

    const postId = createId('post-custom');
    const cleanTitle = title.trim() || `From ${authorName.trim() || 'Guest'}`;
    const mediaList: PostMedia[] = [];
    let extraMedia:
      | { file: File; id: string; type: 'image' | 'video'; caption: string; title: string }
      | undefined;

    if (selectedFile) {
      const mediaId = createId(fileType === 'video' ? 'vid-local' : 'ph-local');
      await saveLocalMedia(mediaId, selectedFile);
      mediaList.push({
        url: '',
        type: fileType,
        isLocal: true,
        localKey: mediaId,
        alt: caption.trim() || cleanTitle,
      });
      extraMedia = {
        file: selectedFile,
        id: mediaId,
        type: fileType,
        title: cleanTitle,
        caption: caption.trim(),
      };
    }

    const nowFormatted = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const newPost: PostItem = {
      id: postId,
      title: cleanTitle,
      label: `Posted by ${authorName.trim() || 'Guest'}`,
      createdAt: nowFormatted,
      caption: caption.trim(),
      media: mediaList,
      reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0 },
      myReaction: null,
      comments: [],
    };

    onCreatePost(newPost, extraMedia);
    resetAndClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add birthday memory or wish"
      className="fixed inset-0 z-50 bg-[#140A24]/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        className="animate-modal w-full max-w-lg rounded-2xl bg-white border border-[#E5DFF3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#EFEAFB] flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#1C1030]">
            Add a note or memory for {profile.name}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[#F3F0FA] hover:bg-[#E4DAF7] text-[#4C1D95] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F3F0FA] text-sm text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
            />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F3F0FA] text-sm text-[#1C1030] placeholder:text-[#7E6FA1] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
            />
          </div>

          <textarea
            rows={4}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={`Write a real birthday wish or memory for ${profile.name}...`}
            className="w-full p-3.5 rounded-xl bg-[#F8F5FE] text-sm text-[#1C1030] placeholder:text-[#8E7FA8] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 resize-none"
          />

          {previewUrl && (
            <div className="relative rounded-xl overflow-hidden bg-[#140A24] max-h-60 flex items-center justify-center">
              {fileType === 'video' ? (
                <video
                  src={previewUrl}
                  controls
                  className="max-h-60 w-full object-contain"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-60 w-full object-cover"
                />
              )}
              <button
                type="button"
                aria-label="Remove media"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setSelectedFile(null);
                  setPreviewUrl('');
                }}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="rounded-xl border border-[#E5DFF3] px-4 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#4C1D95]">
              Attach media
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              className="sr-only"
              onChange={handleFile}
            />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#6D28D9] bg-[#F3F0FA] hover:bg-[#E4DAF7] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                Photo
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#DB2777] bg-[#FDF2F8] hover:bg-[#FCE7F3] cursor-pointer"
              >
                <Video className="w-4 h-4" />
                Video
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!caption.trim() && !selectedFile}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] hover:from-[#5B21B6] hover:to-[#7E22CE] disabled:opacity-45 text-white text-sm font-bold shadow-sm transition-all cursor-pointer"
          >
            Add to Surprise Page
          </button>
        </form>
      </div>
    </div>
  );
}
