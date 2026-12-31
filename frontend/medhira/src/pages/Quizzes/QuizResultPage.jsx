import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import quizService from "../../services/quizService";
import CountUp from "../../components/common/CountUp";
import EmptyState from "../../components/common/EmptyState";
import ProgressRing from "../../components/common/ProgressRing";
import Spinner from "../../components/common/Spinner";
import { scoreColor } from "../../components/dashboard/chartTheme";

const getScoreMessage = (score) => {
  if (score >= 90) return "Outstanding work";
  if (score >= 80) return "Great job";
  if (score >= 70) return "Good effort";
  if (score >= 60) return "Not bad, a little more practice will help";
  return "Go through the answers below, then try another quiz";
};

/** The stored answer is either the option's text or its 1-based number. */
const findCorrectIndex = ({ correctAnswer, options }) =>
  /^\d+$/.test(correctAnswer) && !options.includes(correctAnswer)
    ? parseInt(correctAnswer, 10) - 1
    : options.indexOf(correctAnswer);

const Answer = ({ text, isCorrect, isChosen }) => {
  let style = "border-neutral-800 text-neutral-400";
  if (isCorrect) style = "border-green-500/50 bg-green-500/10 text-ink";
  else if (isChosen) style = "border-red-500/50 bg-red-500/10 text-ink";

  return (
    <li className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${style}`}>
      <span className="min-w-0 flex-1 break-words leading-relaxed">{text}</span>
      {isCorrect && <span className="text-sm font-semibold text-green-400 whitespace-nowrap">Correct answer</span>}
      {isChosen && !isCorrect && <span className="text-sm font-semibold text-red-400 whitespace-nowrap">Your answer</span>}
    </li>
  );
};

const QuizResultPage = () => {
  const { quizId } = useParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onlyWrong, setOnlyWrong] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await quizService.getQuizResults(quizId);
        setResults(response.data);
      } catch {
        toast.error("Failed to fetch results");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [quizId]);

  if (loading) return <Spinner />;

  if (!results) {
    return (
      <EmptyState icon="quizzes" title="No results found" description="Finish this quiz first, then your answers will show up here." />
    );
  }

  const { quiz, results: questions } = results;
  const correct = questions.filter((question) => question.isCorrect).length;
  const wrong = questions.length - correct;
  const shown = onlyWrong ? questions.filter((question) => !question.isCorrect) : questions;
  const backTo = quiz.document?._id ? `/documents/${quiz.document._id}?tab=quizzes` : "/quizzes";

  return (
    <div className="max-w-4xl mx-auto">
      <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 hover:text-ink mb-5">
        <ArrowLeft size={16} />
        {quiz.document?._id ? "Back to document" : "Back to quizzes"}
      </Link>

      <section className="surface relative overflow-hidden p-6 sm:p-10 mb-9 flex flex-col sm:flex-row items-center gap-8 sm:gap-10">
        <div className="ambient w-[460px] h-[460px] -left-24 -top-24" aria-hidden="true" />
        <ProgressRing value={quiz.score} size={176} stroke={14} color={scoreColor(quiz.score)}>
          <span className="font-display text-5xl font-extrabold text-ink tabular-nums">
            <CountUp value={quiz.score} suffix="%" />
          </span>
        </ProgressRing>
        <div className="relative min-w-0 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink break-words">{quiz.title || "Quiz"}</h1>
          <p className="text-neutral-400 mt-2">{getScoreMessage(quiz.score)}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-6 font-semibold">
            <span className="flex items-center gap-2 px-4 h-10 rounded-xl bg-green-500/10 text-green-400">
              <Check size={16} strokeWidth={3} /> {correct} correct
            </span>
            <span className="flex items-center gap-2 px-4 h-10 rounded-xl bg-red-500/10 text-red-400">
              <X size={16} strokeWidth={3} /> {wrong} incorrect
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-xl font-bold text-ink">Go through the answers</h2>
        {wrong > 0 && correct > 0 && (
          <button
            type="button"
            aria-pressed={onlyWrong}
            onClick={() => setOnlyWrong(!onlyWrong)}
            className={`h-9 px-4 rounded-full border text-sm font-medium transition-colors ${
              onlyWrong
                ? "bg-primary border-primary text-on-primary"
                : "border-neutral-700 text-neutral-400 hover:text-ink hover:border-primary/50"
            }`}
          >
            Only incorrect
          </button>
        )}
      </div>

      <ol className="space-y-5">
        {shown.map((question) => {
          const correctIndex = findCorrectIndex(question);
          return (
            <li key={question.questionIndex} className="surface p-5 sm:p-6">
              <div className="flex items-start gap-3.5 mb-5">
                <span
                  className={`flex items-center justify-center w-8 h-8 shrink-0 rounded-lg ${
                    question.isCorrect ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {question.isCorrect ? <Check size={17} strokeWidth={3} /> : <X size={17} strokeWidth={3} />}
                  <span className="sr-only">{question.isCorrect ? "Correct" : "Incorrect"}</span>
                </span>
                <h3 className="text-lg font-bold text-ink leading-snug pt-0.5 min-w-0 break-words">
                  {question.questionIndex + 1}. {question.question}
                </h3>
              </div>
              <ul className="space-y-2">
                {question.options.map((option, i) => (
                  <Answer key={i} text={option} isCorrect={i === correctIndex} isChosen={option === question.selectedAnswer} />
                ))}
              </ul>
              {!question.selectedAnswer && <p className="text-sm text-amber-400 mt-3">You didn't answer this one.</p>}
              {question.explanation && (
                <p className="mt-4 rounded-xl bg-neutral-800 px-4 py-3 text-neutral-300 leading-relaxed">{question.explanation}</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default QuizResultPage;
