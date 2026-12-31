import React from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import moment from "moment";
import AnimatedIcon from "../common/AnimatedIcon";

// Helper function to format file size
const formatFileSize = (bytes) => {
  if (bytes === undefined || bytes === null) return "N/A";

  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

const DocumentCard = ({ document, onDelete }) => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate(`/documents/${document._id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(document);
  };

  const counts = [
    ["flashcards", document.flashcardCount, "deck"],
    ["quizzes", document.quizCount, "quiz"],
  ].filter(([, count]) => count > 0);

  return (
    <div className="icon-host group surface lift relative p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="icon-tile w-12 h-12">
          <AnimatedIcon name="documents" size={23} />
        </span>
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Delete document"
          className="reveal relative z-10 p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <h3 className="font-bold text-ink line-clamp-2 break-words" title={document.title}>
        {/* The whole card is clickable through this button's ::after */}
        <button type="button" onClick={handleNavigate} className="text-left after:absolute after:inset-0 after:rounded-2xl">
          {document.title}
        </button>
      </h3>
      <p className="text-sm text-neutral-400 mt-1">
        {formatFileSize(document.fileSize)}, added {moment(document.uploadDate || document.createdAt).fromNow()}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-auto pt-5 text-sm text-neutral-400">
        {document.status === "processing" && <span className="text-amber-400 animate-pulseSubtle">Reading the text…</span>}
        {document.status === "failed" && <span className="text-red-400">Couldn't read this file</span>}
        {counts.map(([icon, count, word]) => (
          <span key={icon} className="flex items-center gap-1.5">
            <AnimatedIcon name={icon} size={15} className="text-primary" />
            {count} {count === 1 ? word : word === "quiz" ? "quizzes" : `${word}s`}
          </span>
        ))}
        {counts.length === 0 && document.status === "ready" && <span>No flashcards or quizzes yet</span>}
      </div>
    </div>
  );
};

export default DocumentCard;
