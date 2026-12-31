import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

import quizService from "../../services/quizService";
import aiService from "../../services/aiService";
import Spinner from "../common/Spinner";
import Button from "../common/Button";
import BaseModal from "../common/BaseModal";
import ConfirmDialog from "../common/ConfirmDialog";
import QuizCard from "./QuizCard";
import EmptyState from "../common/EmptyState";

const QuizManager = ({ documentId }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [numQuestions, setNumQuestions] = useState(5);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const hasHandledGenerate = useRef(false);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const data = await quizService.getQuizzesForDocument(documentId);
      setQuizzes(data.data);
    } catch (error) {
      toast.error("Failed to fetch quizzes");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documentId) {
      fetchQuizzes();
    }
  }, [documentId]);

  const handleGenerateQuiz = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await aiService.generateQuiz(documentId, { numQuestions });
      toast.success("Quiz generated successfully");
      setIsGenerateModalOpen(false);
      fetchQuizzes();
    } catch (error) {
      toast.error(error.message || "Failed to generate quiz");
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("generate") === "true" && documentId && !hasHandledGenerate.current) {
      if (params.get("tab") === "quizzes") {
        hasHandledGenerate.current = true;
        // Remove generate from URL to prevent infinite loops
        params.delete("generate");
        navigate({ search: params.toString() }, { replace: true });

        setIsGenerateModalOpen(true);
      }
    }
  }, [documentId, location.search, navigate]);

  const handleDeleteRequest = (quiz) => {
    setSelectedQuiz(quiz);
    setIsDeleteModalOpen(true);
  };

  // ✅ FIXED DELETE LOGIC
  const handleConfirmDelete = async () => {
    if (!selectedQuiz) return;

    setDeleting(true);
    try {
      await quizService.deleteQuiz(selectedQuiz._id);

      toast.success("Quiz deleted successfully");

      setIsDeleteModalOpen(false);
      setSelectedQuiz(null);

      fetchQuizzes();
    } catch (error) {
      toast.error(error.message || "Failed to delete quiz");
    } finally {
      setDeleting(false);
    }
  };

  const renderQuizContent = () => {
    if (loading) {
      return <Spinner />;
    }

    if (quizzes.length === 0) {
      return (
        <EmptyState
          icon="quizzes"
          title="No quizzes yet"
          description="Generate a quiz from this document to test yourself."
        />
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {quizzes.map((quiz) => (
          <QuizCard key={quiz._id} quiz={quiz} onDelete={handleDeleteRequest} />
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <h2 className="text-lg font-bold text-ink">Quizzes from this document</h2>
        <Button onClick={() => setIsGenerateModalOpen(true)} icon={<Plus size={16} />}>
          Generate quiz
        </Button>
      </div>

      {renderQuizContent()}

      <BaseModal isOpen={isGenerateModalOpen} onClose={() => !generating && setIsGenerateModalOpen(false)} maxWidth="md" className="p-6">
        <h2 className="text-xl font-bold text-ink mb-5">Generate a quiz</h2>
        <form onSubmit={handleGenerateQuiz}>
          <label htmlFor="quiz-size" className="block text-sm font-medium text-neutral-300 mb-1.5">
            Number of questions, up to 20
          </label>
          <input
            id="quiz-size"
            type="number"
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            min={1}
            max={20}
            required
            className="w-full h-12 border border-neutral-700 bg-neutral-950 text-ink rounded-xl px-4 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex gap-3 mt-6">
            <Button variant="secondary" className="flex-1" disabled={generating} onClick={() => setIsGenerateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={generating}>
              {generating ? "Generating..." : "Generate"}
            </Button>
          </div>
        </form>
      </BaseModal>

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete this quiz?"
        message="Its questions and your score will be removed. This can't be undone."
      />
    </div>
  );
};

export default QuizManager;
