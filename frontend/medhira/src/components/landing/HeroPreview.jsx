import { useState } from "react";
import { motion as Motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check, FileText, RotateCcw } from "lucide-react";
import AnimatedIcon from "../common/AnimatedIcon";
import ProgressRing from "../common/ProgressRing";

/* Each highlighted phrase in the page opens the flashcard made from it. */
const NOTES = [
  "Cells need a steady supply of energy. Most of it is made in the ",
  {
    phrase: "mitochondria",
    question: "Which part of the cell makes most of its energy?",
    answer: "The mitochondria",
  },
  ", which break down glucose to produce ",
  {
    phrase: "ATP",
    question: "Which molecule carries energy around the cell?",
    answer: "ATP, adenosine triphosphate",
  },
  ". Their inner membrane is ",
  {
    phrase: "folded into cristae",
    question: "Why is the inner membrane folded?",
    answer: "More surface area, so more ATP can be made",
  },
  ".",
];

const panel = "bg-neutral-900/95 border border-neutral-700 rounded-2xl shadow-2xl shadow-black/40";

/* Slides in once, then drifts gently. */
const Floating = ({ delay, drift, className, children }) => (
  <Motion.div
    className={className}
    initial={{ opacity: 0, y: 36, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
  >
    <div className="animate-float" style={{ animationDuration: `${drift}s`, animationDelay: `${delay + 0.7}s` }}>
      {children}
    </div>
  </Motion.div>
);

const HeroPreview = () => {
  const [card, setCard] = useState(NOTES[1]);
  const [flipped, setFlipped] = useState(false);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const back = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 60]);
  const front = useTransform(scrollY, [0, 700], [0, reduced ? 0 : -40]);

  const openCard = (next) => {
    setCard(next);
    setFlipped(false);
  };

  return (
    <div className="relative mx-auto w-full max-w-[580px] sm:h-[560px]">
      <div className="ambient inset-0 sm:-inset-16" aria-hidden="true" />

      {/* The document */}
      <Motion.div style={{ y: back }} className="relative sm:absolute sm:left-6 sm:top-6 sm:w-[430px]">
        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className={`${panel} overflow-hidden`}
        >
          <div className="flex items-center gap-2.5 h-12 px-5 border-b border-neutral-800 text-sm text-neutral-400">
            <FileText size={16} className="text-primary" />
            Biology notes.pdf
            <span className="ml-auto text-xs tabular-nums">Page 4</span>
          </div>
          <div className="px-6 pt-6 pb-8 sm:pb-36">
            <p className="font-display text-lg font-bold text-ink mb-3">How cells make energy</p>
            <p className="leading-[1.95] text-neutral-300">
              {NOTES.map((part) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <button
                    key={part.phrase}
                    type="button"
                    aria-pressed={part === card}
                    onClick={() => openCard(part)}
                    className={`inline rounded-md px-1.5 py-0.5 font-medium transition-colors duration-300 ${
                      part === card ? "bg-primary text-on-primary" : "bg-primary/15 text-primary hover:bg-primary/30"
                    }`}
                  >
                    {part.phrase}
                  </button>
                )
              )}
            </p>
          </div>
        </Motion.div>
      </Motion.div>

      {/* The flashcard made from the chosen phrase */}
      <Motion.div style={{ y: front }} className="relative z-20 mt-4 sm:mt-0 sm:absolute sm:right-0 sm:top-[218px] sm:w-[300px]">
        <Floating delay={0.25} drift={7}>
          <button
            type="button"
            onClick={() => setFlipped(!flipped)}
            className="block w-full h-[176px] text-left rounded-2xl"
            style={{ perspective: 1000 }}
          >
            <Motion.span
              key={card.phrase}
              className="relative block w-full h-full"
              style={{ transformStyle: "preserve-3d" }}
              initial={{ rotateX: -30, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1, rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <span
                aria-hidden={flipped}
                className="absolute inset-0 flex flex-col rounded-2xl p-5 bg-gradient-to-br from-primary-dark to-primary text-on-primary shadow-glow [backface-visibility:hidden]"
              >
                <span className="text-xs font-semibold opacity-75">Flashcard</span>
                <span className="font-display text-lg font-bold leading-snug mt-2">{card.question}</span>
                <span className="mt-auto flex items-center gap-1.5 text-xs font-semibold opacity-80">
                  <RotateCcw size={13} /> Flip to see the answer
                </span>
              </span>
              <span
                aria-hidden={!flipped}
                className="absolute inset-0 flex flex-col items-center justify-center text-center rounded-2xl p-5 bg-neutral-900 border border-primary/50 [backface-visibility:hidden] [transform:rotateY(180deg)]"
              >
                <span className="font-display text-lg font-bold text-ink leading-snug">{card.answer}</span>
              </span>
            </Motion.span>
          </button>
        </Floating>
      </Motion.div>

      {/* Supporting pieces: decoration, so they are hidden on phones and from screen readers */}
      <div aria-hidden="true" className="hidden sm:block">
        <Floating delay={0.45} drift={8} className="absolute z-10 left-0 bottom-2 w-[290px]">
          <div className={`${panel} p-4`}>
            <p className="flex items-center gap-2 text-xs font-semibold text-primary mb-2.5">
              <AnimatedIcon name="quizzes" size={16} ambient /> Quiz, question 2 of 5
            </p>
            <p className="text-sm font-semibold text-ink mb-3">What do mitochondria break down?</p>
            <div className="space-y-1.5 text-sm">
              <p className="flex items-center justify-between rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 text-ink">
                Glucose <Check size={15} className="text-primary" />
              </p>
              <p className="rounded-lg border border-neutral-800 px-3 py-2 text-neutral-400">Chlorophyll</p>
            </div>
          </div>
        </Floating>

        <Floating delay={0.6} drift={6} className="absolute z-10 -right-2 top-0">
          <div className={`${panel} p-3.5 flex items-center gap-3`}>
            <ProgressRing value={63} size={52} stroke={5}>
              <span className="text-xs font-bold text-ink">5/8</span>
            </ProgressRing>
            <p className="text-xs leading-snug text-neutral-400 pr-1">
              <span className="block text-sm font-semibold text-ink">Cards reviewed</span>
              3 left to go
            </p>
          </div>
        </Floating>

        <Floating delay={0.75} drift={9} className="absolute z-30 right-2 bottom-0 w-[262px]">
          <div className={`${panel} p-4`}>
            <p className="flex items-center gap-2 text-xs font-semibold text-neutral-400 mb-2">
              <AnimatedIcon name="sparkles" size={15} ambient className="text-primary" /> Assistant
            </p>
            <p className="text-sm leading-relaxed text-neutral-300">
              Page 4 says the folds add surface area, which gives the cell more room to make ATP.
            </p>
          </div>
        </Floating>
      </div>
    </div>
  );
};

export default HeroPreview;
