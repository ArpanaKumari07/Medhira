import { Link } from "react-router-dom";
import CountUp from "../common/CountUp";
import ProgressRing from "../common/ProgressRing";

/* Share of all flashcards that were reviewed at least once. */
const FlashcardProgress = ({ stats }) => {
  const total = stats?.totalCards || 0;
  const reviewed = stats?.reviewedCards || 0;
  const percent = total ? Math.round((reviewed / total) * 100) : 0;

  return (
    <div className="h-full flex flex-col sm:flex-row items-center justify-center gap-7">
      <ProgressRing value={percent} size={164} stroke={14}>
        <span className="font-display text-4xl font-extrabold text-ink">
          <CountUp value={percent} suffix="%" />
        </span>
        <span className="text-sm text-neutral-400">reviewed</span>
      </ProgressRing>
      <div className="space-y-4 min-w-[150px]">
        <p>
          <span className="block font-display text-2xl font-bold text-ink tabular-nums">{reviewed}</span>
          <span className="flex items-center gap-2 text-sm text-neutral-400">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Reviewed
          </span>
        </p>
        <p>
          <span className="block font-display text-2xl font-bold text-ink tabular-nums">{total - reviewed}</span>
          <span className="flex items-center gap-2 text-sm text-neutral-400">
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-700" /> Not reviewed yet
          </span>
        </p>
        <Link to="/flashcards" className="inline-block text-sm font-semibold text-primary hover:text-primary-dark">
          {total ? "Go to flashcards" : "Make your first deck"}
        </Link>
      </div>
    </div>
  );
};

export default FlashcardProgress;
