import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock, BookOpen, Briefcase, Baby, FileText, LayoutGrid, Trash2,
} from "lucide-react";
import AnimatedIcon from "../common/AnimatedIcon";

const MODE_META = {
  exam_revision: { label: "Exam Revision", icon: BookOpen, color: "text-primary bg-primary/10" },
  interview_prep: { label: "Interview Prep", icon: Briefcase, color: "text-emerald-400 bg-emerald-500/10" },
  beginner_friendly: { label: "Beginner", icon: Baby, color: "text-amber-400 bg-amber-500/10" },
  one_page: { label: "One-Page", icon: FileText, color: "text-rose-400 bg-rose-500/10" },
  visual_learning: { label: "Visual", icon: LayoutGrid, color: "text-teal-400 bg-teal-500/10" },
};

const CheatSheetCard = ({ cheatSheet, onDelete, compact = false }) => {
  const navigate = useNavigate();
  const mode = MODE_META[cheatSheet.mode] || MODE_META.exam_revision;
  const ModeIcon = mode.icon;
  const readTime = cheatSheet.metadata?.readingTimeMinutes || 1;
  const date = new Date(cheatSheet.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className={`icon-host group surface lift relative flex flex-col ${compact ? "p-3.5" : "p-5"}`}>
      {!compact && (
        <span className="icon-tile mb-4">
          <AnimatedIcon name="cheatsheets" />
        </span>
      )}
      <h3 className={`font-bold text-ink line-clamp-2 break-words pr-8 ${compact ? "text-sm" : ""}`}>
        {/* The whole card is clickable through this button's ::after */}
        <button
          type="button"
          onClick={() => navigate(`/cheatsheets/${cheatSheet._id}`)}
          className="text-left after:absolute after:inset-0 after:rounded-2xl"
        >
          {cheatSheet.title}
        </button>
      </h3>
      <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-neutral-400 ${compact ? "mt-2" : "mt-auto pt-4"}`}>
        <span className={`inline-flex items-center gap-1.5 font-medium px-2 py-1 rounded-lg ${mode.color}`}>
          <ModeIcon size={12} />
          {mode.label}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={12} />
          {readTime} min
        </span>
        <span>{date}</span>
      </div>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(cheatSheet._id)}
          aria-label="Delete cheat sheet"
          className={`reveal absolute z-10 p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all ${compact ? "top-2 right-2" : "top-4 right-4"}`}
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
};

export default CheatSheetCard;
