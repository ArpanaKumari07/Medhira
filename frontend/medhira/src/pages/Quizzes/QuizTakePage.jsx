import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import quizService from "../../services/quizService";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [questionId]: optionIndex }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await quizService.getQuizById(quizId);
        setQuiz(res.data);
      } catch {
        toast.error("Failed to fetch quiz");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  const goTo = (next) => {
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const answers = Object.entries(selectedAnswers).map(([questionId, optionIndex]) => {
        const questionIndex = quiz.questions.findIndex((q) => q._id === questionId);
        return { questionIndex, selectedAnswer: quiz.questions[questionIndex].options[optionIndex] };
      });

      await quizService.submitQuiz(quizId, answers);
      toast.success("Quiz submitted!");
      navigate(`/quizzes/${quizId}/results`);
    } catch {
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;

  if (!quiz?.questions?.length) {
    return <EmptyState icon="quizzes" title="Quiz not found" description="It may have been deleted." />;
  }

  const { questions } = quiz;
  const question = questions[index];
  const isLast = index === questions.length - 1;
  const answered = Object.keys(selectedAnswers).length;
  const unanswered = questions.length - answered;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-end justify-between gap-4 mb-5">
        <h1 className="text-2xl font-bold text-ink break-words min-w-0">{quiz.title}</h1>
        <p className="text-sm text-neutral-400 whitespace-nowrap tabular-nums">
          {answered} of {questions.length} answered
        </p>
      </div>

      {/* One segment per question: progress and navigation in one */}
      <nav aria-label="Questions" className="flex gap-1.5 mb-7">
        {questions.map((q, i) => {
          const isAnswered = selectedAnswers[q._id] !== undefined;
          return (
            <button
              key={q._id}
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === index ? "step" : undefined}
              aria-label={`Question ${i + 1}, ${isAnswered ? "answered" : "not answered"}`}
              className="group flex-1 py-2.5"
            >
              <span
                className={`block h-2 rounded-full transition-colors duration-300 ${
                  isAnswered ? "bg-primary" : "bg-neutral-700 group-hover:bg-neutral-600"
                } ${i === index ? "ring-2 ring-primary ring-offset-2 ring-offset-neutral-950" : ""}`}
              />
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <Motion.fieldset
          key={question._id}
          custom={direction}
          variants={{
            enter: (dir) => ({ opacity: 0, x: dir * 40 }),
            center: { opacity: 1, x: 0 },
            exit: (dir) => ({ opacity: 0, x: dir * -40 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.18 }}
          className="surface p-6 sm:p-8 min-w-0"
        >
          <legend className="sr-only">
            Question {index + 1} of {questions.length}
          </legend>
          <p aria-hidden="true" className="text-sm font-semibold text-primary mb-2">
            Question {index + 1} of {questions.length}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug mb-7">{question.question}</h2>

          <div className="space-y-3">
            {question.options.map((option, optionIndex) => {
              const isSelected = selectedAnswers[question._id] === optionIndex;
              return (
                <label
                  key={optionIndex}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                    isSelected
                      ? "border-primary bg-primary/10 text-ink"
                      : "border-neutral-700 text-neutral-300 hover:border-primary/50 hover:bg-neutral-800"
                  }`}
                >
                  <input
                    type="radio"
                    name={question._id}
                    checked={isSelected}
                    onChange={() => setSelectedAnswers((prev) => ({ ...prev, [question._id]: optionIndex }))}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex items-center justify-center w-8 h-8 shrink-0 rounded-lg text-sm font-bold transition-colors ${
                      isSelected ? "bg-primary text-on-primary" : "bg-neutral-800 text-neutral-400"
                    }`}
                  >
                    {isSelected ? <Check size={16} strokeWidth={3} /> : String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="min-w-0 break-words leading-relaxed">{option}</span>
                </label>
              );
            })}
          </div>
        </Motion.fieldset>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-4 mt-6">
        <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0} icon={<ChevronLeft size={17} />}>
          Previous
        </Button>
        {isLast ? (
          <Button onClick={handleSubmitQuiz} loading={submitting}>
            Submit quiz
          </Button>
        ) : (
          <Button onClick={() => goTo(index + 1)}>
            Next <ChevronRight size={17} />
          </Button>
        )}
      </div>
      {isLast && unanswered > 0 && (
        <p className="text-sm text-amber-400 text-right mt-3">
          {unanswered === 1 ? "1 question has no answer" : `${unanswered} questions have no answer`} and will count as wrong.
        </p>
      )}
    </div>
  );
};

export default QuizTakePage;
