import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import flashcardService from "../../services/flashcardService";
import AnimatedIcon from "../common/AnimatedIcon";
import Button from "../common/Button";
import Flashcard from "./Flashcard";

const FILTERS = [
  ["all", "All", () => true],
  ["easy", "Easy", (card) => card.difficulty === "easy"],
  ["medium", "Medium", (card) => card.difficulty === "medium"],
  ["hard", "Hard", (card) => card.difficulty === "hard"],
  ["starred", "Starred", (card) => card.isStarred],
];

const isTyping = (target) => ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;

/* Study one set of cards. Moving on from a card marks it as reviewed. */
const StudyDeck = ({ cards, onToggleStar }) => {
  const rootRef = useRef(null);
  const [filter, setFilter] = useState("all");
  // The deck is fixed when a filter is picked, so un-starring a card doesn't make it vanish mid-study.
  const [deckIds, setDeckIds] = useState(() => cards.map((card) => card._id));
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isFlipped, setIsFlipped] = useState(false);

  const deck = deckIds.map((id) => cards.find((card) => card._id === id)).filter(Boolean);
  const card = deck[index];
  const isDone = index >= deck.length;

  const start = (key) => {
    const matches = FILTERS.find(([name]) => name === key)[2];
    setFilter(key);
    setDeckIds(cards.filter(matches).map((item) => item._id));
    setIndex(0);
    setIsFlipped(false);
  };

  const move = useCallback(
    (step) => {
      if (!card || (step < 0 && index === 0)) return;
      flashcardService
        .reviewFlashcard(card._id, index)
        .catch(() => toast.error("Failed to review flashcard."));
      setDirection(step);
      setIsFlipped(false);
      setIndex(index + step);
    },
    [card, index]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      // Skip while typing, in a dialog, or when this deck's tab is hidden.
      if (!card || isTyping(e.target) || document.querySelector('[role="dialog"]') || !rootRef.current?.offsetParent) return;
      if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === " " && e.target.tagName !== "BUTTON") {
        e.preventDefault();
        setIsFlipped((flipped) => !flipped);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [card, move]);

  return (
    <div ref={rootRef} className="max-w-2xl mx-auto">
      <div role="group" aria-label="Filter cards" className="flex flex-wrap justify-center gap-2 mb-6">
        {FILTERS.map(([key, label, matches]) => {
          const count = cards.filter(matches).length;
          return (
            <button
              key={key}
              type="button"
              disabled={count === 0}
              aria-pressed={filter === key}
              onClick={() => start(key)}
              className={`h-9 px-3.5 rounded-full border text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                filter === key
                  ? "bg-primary border-primary text-on-primary"
                  : "border-neutral-700 text-neutral-400 enabled:hover:text-ink enabled:hover:border-primary/50"
              }`}
            >
              {label} <span className="tabular-nums opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mb-5">
        <div
          role="progressbar"
          aria-label="Cards done"
          aria-valuenow={Math.min(index, deck.length)}
          aria-valuemax={deck.length}
          className="flex-1 h-2 rounded-full bg-neutral-800 overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary-dark transition-[width] duration-500 ease-out"
            style={{ width: `${(Math.min(index, deck.length) / Math.max(deck.length, 1)) * 100}%` }}
          />
        </div>
        <span className="text-sm font-medium text-neutral-400 tabular-nums">
          {isDone ? "Done" : `${index + 1} / ${deck.length}`}
        </span>
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <Motion.div
          key={isDone ? "done" : card._id}
          custom={direction}
          variants={{
            enter: (dir) => ({ opacity: 0, x: dir * 50 }),
            center: { opacity: 1, x: 0 },
            exit: (dir) => ({ opacity: 0, x: dir * -50 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.18 }}
        >
          {isDone ? (
            <div className="surface h-[340px] sm:h-[380px] flex flex-col items-center justify-center text-center p-8">
              <span className="icon-tile w-16 h-16 rounded-2xl mb-5">
                <AnimatedIcon name="flashcards" size={30} play />
              </span>
              <h2 className="text-2xl font-bold text-ink">Deck finished</h2>
              <p className="text-neutral-400 mt-2 mb-7">
                You went through {deck.length} {deck.length === 1 ? "card" : "cards"}.
              </p>
              <Button onClick={() => start(filter)} icon={<RotateCcw size={16} />}>
                Start again
              </Button>
            </div>
          ) : (
            <Flashcard
              flashcard={card}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(!isFlipped)}
              onToggleStar={onToggleStar}
            />
          )}
        </Motion.div>
      </AnimatePresence>

      {!isDone && (
        <>
          <div className="flex items-center justify-between gap-4 mt-6">
            <Button variant="secondary" onClick={() => move(-1)} disabled={index === 0} icon={<ChevronLeft size={17} />}>
              Previous
            </Button>
            <Button onClick={() => move(1)}>
              {index === deck.length - 1 ? "Finish" : "Next"} <ChevronRight size={17} />
            </Button>
          </div>
          <p className="hidden md:block text-center text-sm text-neutral-500 mt-5">
            Space flips the card. The left and right arrows move between cards.
          </p>
        </>
      )}
    </div>
  );
};

export default StudyDeck;
