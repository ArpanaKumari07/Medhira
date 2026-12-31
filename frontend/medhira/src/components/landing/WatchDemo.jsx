import { useState } from "react";
import { Play, X } from "lucide-react";
import { DEMO_VIDEO_URL } from "../../config/site";
import { getYouTubeEmbedUrl } from "../../utils/youtube";
import BaseModal from "../common/BaseModal";

const EMBED_URL = getYouTubeEmbedUrl(DEMO_VIDEO_URL);

const ComingSoon = () => (
  <div className="relative overflow-hidden flex flex-col items-center text-center px-6 py-16 sm:py-20">
    <div className="ambient w-[480px] h-[480px] -top-32" aria-hidden="true" />
    <span className="relative flex items-center justify-center w-20 h-20 mb-8">
      <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping [animation-duration:2.4s]" />
      <span className="absolute inset-0 rounded-full border border-primary/40 bg-primary/10" />
      <Play size={30} className="relative translate-x-0.5 text-primary" fill="currentColor" />
    </span>
    <p className="relative font-display text-2xl font-bold text-ink">Medhira demo is coming soon.</p>
    <p className="relative mt-3 max-w-sm text-neutral-400 leading-relaxed">
      It will show the way from uploading a PDF to your first quiz. Until then, you can try it with your own notes.
    </p>
  </div>
);

/* The button and its modal. The player only exists while the modal is open, so closing it stops the video. */
const WatchDemo = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`group inline-flex items-center justify-center gap-3 rounded-xl border border-neutral-700 bg-neutral-900/60 font-semibold text-ink transition-all duration-200 hover:border-primary/50 hover:bg-neutral-800 active:scale-[0.97] ${className}`}
      >
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary/15 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary">
          <Play size={12} fill="currentColor" className="translate-x-px" />
        </span>
        Watch Demo
      </button>

      <BaseModal isOpen={isOpen} onClose={close} maxWidth={EMBED_URL ? "4xl" : "lg"} className="overflow-hidden">
        <div className="flex items-center justify-between pl-5 pr-3 h-14 border-b border-neutral-800">
          <h2 className="font-bold text-ink">Medhira demo</h2>
          <button
            type="button"
            autoFocus
            onClick={close}
            aria-label="Close demo"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        {EMBED_URL ? (
          <iframe
            src={EMBED_URL}
            title="Medhira demo video"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="w-full aspect-video bg-black"
          />
        ) : (
          <ComingSoon />
        )}
      </BaseModal>
    </>
  );
};

export default WatchDemo;
