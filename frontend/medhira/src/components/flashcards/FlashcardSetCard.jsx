import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Trash2 } from "lucide-react";
import moment from "moment";
import AnimatedIcon from "../common/AnimatedIcon";

const FlashcardSetCard = ({ flashcardSet, onDelete }) => {
  const navigate = useNavigate();

  const handleStudyNow = () => {
    navigate(`/documents/${flashcardSet.documentId?._id}/flashcards`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(flashcardSet._id);
  };

  const totalCards = flashcardSet?.cards?.length || 0;

  const reviewedCount =
    flashcardSet?.cards?.filter((card) => card.lastReviewed)?.length || 0;

  const progressPercentage =
    totalCards > 0 ? Math.round((reviewedCount / totalCards) * 100) : 0;

  return (
    <div className="icon-host group surface lift relative p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="icon-tile">
          <AnimatedIcon name="flashcards" />
        </span>
        <button
          type="button"
          onClick={handleDeleteClick}
          aria-label="Delete deck"
          className="reveal relative z-10 p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <h3 className="font-bold text-ink line-clamp-2 break-words">
        {/* The whole card is clickable through this button's ::after */}
        <button type="button" onClick={handleStudyNow} className="text-left after:absolute after:inset-0 after:rounded-2xl">
          {flashcardSet?.documentId?.title || "Untitled"}
        </button>
      </h3>
      <p className="text-sm text-neutral-400 mt-1">
        {totalCards} {totalCards === 1 ? "card" : "cards"}, made {moment(flashcardSet.createdAt).fromNow()}
      </p>

      <div className="mt-auto pt-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-neutral-400">{reviewedCount} of {totalCards} reviewed</span>
          <span className="font-semibold text-ink tabular-nums">{progressPercentage}%</span>
        </div>
        <div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: `${progressPercentage}%` }} />
        </div>
        <span className="flex items-center gap-1.5 mt-5 text-sm font-semibold text-primary">
          Study now
          <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </div>
  );
};

export default FlashcardSetCard;
