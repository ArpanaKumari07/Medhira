import { useNavigate } from "react-router-dom";
import { ArrowRight, Trash2 } from "lucide-react";
import moment from "moment";
import { scoreColor } from "../dashboard/chartTheme";
import AnimatedIcon from "../common/AnimatedIcon";
import ProgressRing from "../common/ProgressRing";

const QuizCard = ({ quiz, title, onDelete }) => {
  const navigate = useNavigate();
  const isFinished = Boolean(quiz.completedAt) || quiz.userAnswers?.length > 0;
  const count = quiz.questions?.length || 0;

  return (
    <div className="icon-host group surface lift relative p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-4">
        {isFinished ? (
          <ProgressRing value={quiz.score} size={52} stroke={5} color={scoreColor(quiz.score)}>
            <span className="text-xs font-bold text-ink tabular-nums">{quiz.score}%</span>
          </ProgressRing>
        ) : (
          <span className="icon-tile w-[52px] h-[52px]">
            <AnimatedIcon name="quizzes" size={24} />
          </span>
        )}
        <button
          type="button"
          onClick={() => onDelete(quiz)}
          aria-label="Delete quiz"
          className="reveal relative z-10 p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <h3 className="font-bold text-ink line-clamp-2 break-words">
        {/* The whole card is clickable through this button's ::after */}
        <button
          type="button"
          onClick={() => navigate(`/quizzes/${quiz._id}${isFinished ? "/results" : ""}`)}
          className="text-left after:absolute after:inset-0 after:rounded-2xl"
        >
          {title || quiz.title || "Untitled quiz"}
        </button>
      </h3>
      <p className="text-sm text-neutral-400 mt-1">
        {count} {count === 1 ? "question" : "questions"}, made {moment(quiz.createdAt).fromNow()}
      </p>
      <span className="flex items-center gap-1.5 mt-auto pt-6 text-sm font-semibold text-primary">
        {isFinished ? "See results" : "Start quiz"}
        <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </div>
  );
};

export default QuizCard;
