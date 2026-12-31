import { motion as Motion } from "framer-motion";
import { RotateCcw, Star } from "lucide-react";

const DIFFICULTY = {
  easy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  hard: "bg-red-500/10 text-red-400 border-red-500/20",
};

const face =
  "absolute inset-0 flex flex-col rounded-3xl p-6 sm:p-9 text-center [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

/* One side is hidden from the keyboard and screen readers while the other is showing. */
const Flashcard = ({ flashcard, isFlipped, onFlip, onToggleStar }) => {
  const difficulty = (flashcard.difficulty || "medium").toLowerCase();

  return (
    <div className="relative w-full h-[340px] sm:h-[380px]" style={{ perspective: 1400 }}>
      <button
        type="button"
        onClick={onFlip}
        aria-label={isFlipped ? `Answer: ${flashcard.answer}. Show the question` : `Question: ${flashcard.question}. Show the answer`}
        className="block w-full h-full rounded-3xl"
        style={{ perspective: 1400 }}
      >
        <Motion.span
          className="relative block w-full h-full"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 190, damping: 24 }}
        >
          <span className={`${face} bg-neutral-900 border border-neutral-700 shadow-lift`}>
            <span className={`self-start rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${DIFFICULTY[difficulty] || DIFFICULTY.medium}`}>
              {difficulty}
            </span>
            <span className="flex-1 min-h-0 overflow-y-auto flex">
              <span className="m-auto py-3 font-display text-xl sm:text-2xl font-bold text-ink leading-snug">{flashcard.question}</span>
            </span>
            <span className="flex items-center justify-center gap-2 text-sm text-neutral-400">
              <RotateCcw size={14} /> Flip to see the answer
            </span>
          </span>

          <span className={`${face} bg-gradient-to-br from-primary-dark to-primary text-on-primary shadow-glow [transform:rotateY(180deg)]`}>
            <span className="self-start text-sm font-semibold opacity-75">Answer</span>
            <span className="flex-1 min-h-0 overflow-y-auto flex">
              <span className="m-auto py-3 text-lg sm:text-xl font-semibold leading-relaxed">{flashcard.answer}</span>
            </span>
            <span className="flex items-center justify-center gap-2 text-sm opacity-75">
              <RotateCcw size={14} /> Flip back
            </span>
          </span>
        </Motion.span>
      </button>

      {/* Outside the card button: a button can't contain another button. */}
      <button
        type="button"
        onClick={() => onToggleStar(flashcard._id)}
        aria-pressed={Boolean(flashcard.isStarred)}
        aria-label={flashcard.isStarred ? "Remove star" : "Star this card"}
        className={`absolute z-10 top-5 right-5 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 active:scale-90 ${
          flashcard.isStarred
            ? "bg-accent text-[#2a1800]"
            : isFlipped
              ? "bg-on-primary/10 text-on-primary hover:bg-on-primary/20"
              : "bg-neutral-800 text-neutral-400 hover:text-amber-400"
        }`}
      >
        <Star size={17} fill={flashcard.isStarred ? "currentColor" : "none"} />
      </button>
    </div>
  );
};

export default Flashcard;
