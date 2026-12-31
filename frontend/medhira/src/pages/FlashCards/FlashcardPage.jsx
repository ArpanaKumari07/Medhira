import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Plus,
  Trash2,
} from "lucide-react";

import toast from "react-hot-toast";

import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import PageHeader from "../../components/common/PageHeader";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import StudyDeck from "../../components/flashcards/StudyDeck";

const FlashcardPage = () => {
  const { id: documentId } = useParams();

  const [flashcardSet, setFlashcardSet] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchFlashcards = async () => {
    setLoading(true);
    try {
      const response = await flashcardService.getFlashcardsForDocument(documentId);

      const set = response.data?.[0];
      setFlashcardSet(set);
      setFlashcards(set?.cards || []);
    } catch (error) {
      toast.error("Failed to fetch flashcards.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashcards();
  }, [documentId]);

  // Generate flashcards
  const handleGenerateFlashcards = async () => {
    setGenerating(true);
    try {
      await aiService.generateFlashcards(documentId);
      toast.success("Flashcards generated successfully!");
      fetchFlashcards();
    } catch (error) {
      toast.error(error.message || "Failed to generate flashcards.");
    } finally {
      setGenerating(false);
    }
  };

  // Star toggle
  const handleToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStar(cardId);

      setFlashcards((prev) =>
        prev.map((card) =>
          card._id === cardId
            ? { ...card, isStarred: !card.isStarred }
            : card
        )
      );
    } catch {
      toast.error("Failed to update star.");
    }
  };

  // Delete
  const handleDeleteFlashcardSet = async () => {
    setDeleting(true);
    try {
      await flashcardService.deleteFlashcardSet(flashcardSet._id);
      toast.success("Deleted successfully!");
      setIsDeleteModalOpen(false);
      fetchFlashcards();
    } catch (error) {
      toast.error(error.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // Render content
  const renderFlashcardContent = () => {
    if (loading) return <Spinner />;

    if (flashcards.length === 0) {
      return (
        <EmptyState
          icon="flashcards"
          title="No flashcards yet"
          description="Generate a deck from this document to start studying."
        />
      );
    }

    return <StudyDeck key={flashcardSet._id} cards={flashcards} onToggleStar={handleToggleStar} />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Back */}
      <Link
        to={`/documents/${documentId}`}
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-ink"
      >
        <ArrowLeft size={16} />
        Back to Document
      </Link>

      {/* Header */}
      <PageHeader title="Flashcards" subtitle={flashcardSet?.documentId?.title} icon="flashcards">
        <div>
          {!loading ? (
            flashcards.length > 0 ? (
              <Button
                variant="danger-outline"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <Trash2 size={16} /> Delete Set
              </Button>
            ) : (
              <Button
                onClick={handleGenerateFlashcards}
                loading={generating}
              >
                {generating ? "Generating..." : <><Plus size={16} /> Generate Flashcards</>}
              </Button>
            )
          ) : null}
        </div>
      </PageHeader>

      {/* Content */}
      {renderFlashcardContent()}

      {/* Modal */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteFlashcardSet}
        loading={deleting}
        title="Delete this deck?"
        message="All its cards and your review progress will be removed. This can't be undone."
      />
    </div>
  );
};

export default FlashcardPage;