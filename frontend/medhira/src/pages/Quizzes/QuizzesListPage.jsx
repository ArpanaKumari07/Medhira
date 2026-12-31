import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

import documentService from "../../services/documentService";
import quizService from "../../services/quizService";
import PageHeader from "../../components/common/PageHeader";
import Spinner from "../../components/common/Spinner";
import DocumentSelectModal from "../../components/common/DocumentSelectModal";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import QuizCard from "../../components/quizzes/QuizCard";

const QuizzesListPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllQuizzes = async () => {
      try {
        // 1. Get all documents
        const docResponse = await documentService.getDocuments();
        const docs = docResponse.data || [];
        setDocuments(docs);

        // 2. Fetch quizzes for each document and flatten
        const quizPromises = docs.map(async (doc) => {
          try {
            const quizResponse = await quizService.getQuizzesForDocument(
              doc._id
            );
            const docQuizzes = quizResponse.data || [];
            // Attach document title to each quiz for display
            return docQuizzes.map((quiz) => ({
              ...quiz,
              documentTitle: doc.title,
            }));
          } catch {
            // If a doc has no quizzes or request fails, skip silently
            return [];
          }
        });

        const results = await Promise.all(quizPromises);
        const allQuizzes = results.flat();

        // Sort by most recent first
        allQuizzes.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setQuizzes(allQuizzes);
      } catch (error) {
        toast.error("Failed to fetch quizzes");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllQuizzes();
  }, []);

  const handleDeleteClick = (quiz) => {
    setSelectedQuiz(quiz);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedQuiz) return;
    setDeleting(true);
    try {
      await quizService.deleteQuiz(selectedQuiz._id);
      setQuizzes((prev) => prev.filter((q) => q._id !== selectedQuiz._id));
      toast.success("Quiz deleted");
      cancelDelete();
    } catch (error) {
      toast.error(error.message || "Failed to delete quiz");
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setSelectedQuiz(null);
  };

  const handleProceed = (doc) => {
    setShowModal(false);
    navigate(`/documents/${doc._id}?tab=quizzes&generate=true`);
  };

  const renderContent = () => {
    if (loading) return <Spinner label="Loading quizzes..." />;

    if (quizzes.length === 0) {
      return (
        <EmptyState
          icon="quizzes"
          title="No quizzes yet"
          description="Pick a document and Medhira will write a quiz from it."
          buttonText="New Quiz"
          onActionClick={() => setShowModal(true)}
        />
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {quizzes.map((quiz) => (
          <QuizCard key={quiz._id} quiz={quiz} title={quiz.documentTitle} onDelete={handleDeleteClick} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Quizzes" subtitle="Test yourself, then go through the answers" icon="quizzes">
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Quiz
        </Button>
      </PageHeader>

      {renderContent()}

      <ConfirmDialog
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this quiz?"
        message="Its questions and your score will be removed. This can't be undone."
      />

      <DocumentSelectModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onProceed={handleProceed}
        title="Select a Document for Quiz"
        documents={documents}
      />
    </div>
  );
};

export default QuizzesListPage;
