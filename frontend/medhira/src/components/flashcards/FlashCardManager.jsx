import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import moment from "moment";

import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import AnimatedIcon from "../common/AnimatedIcon";
import Button from "../common/Button";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Spinner from "../common/Spinner";
import StudyDeck from "./StudyDeck";

const FlashCardManager = ({ documentId }) => {
  const [flashcardsSets, setFlashcardsSets] = useState([]);
  const [selectedSet, setSelectedSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [setToDelete, setSetToDelete] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const hasHandledGenerate = useRef(false);

  const fetchFlashcardsSets = async () => {
    setLoading(true);
    try {
      const res = await flashcardService.getFlashcardsForDocument(documentId);
      setFlashcardsSets(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch flashcards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documentId) fetchFlashcardsSets();
  }, [documentId]);

  const handleGenerateFlashcards = async () => {
    setGenerating(true);
    try {
      await aiService.generateFlashcards(documentId);
      toast.success("Generated!");
      fetchFlashcardsSets();
    } catch (error) {
      toast.error(error.message || "Failed to generate flashcards");
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("generate") === "true" && documentId && !hasHandledGenerate.current) {
      if (params.get("tab") === "flashcards") {
        hasHandledGenerate.current = true;
        // Remove generate from URL to prevent infinite loops
        params.delete("generate");
        navigate({ search: params.toString() }, { replace: true });
        
        handleGenerateFlashcards();
      }
    }
  }, [documentId, location.search, navigate]);

  const handToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStar(cardId);
      const updatedSets = flashcardsSets.map((set) => {
        if (set._id === selectedSet._id) {
          const updatedCards = set.cards.map((card) =>
            card._id === cardId
              ? { ...card, isStarred: !card.isStarred }
              : card
          );
          return { ...set, cards: updatedCards };
        }
        return set;
      });

      setFlashcardsSets(updatedSets);
      setSelectedSet(updatedSets.find((set) => set._id === selectedSet._id));
      toast.success("Flashcard starred status updated");
    } catch (error) {
      toast.error("Failed to update star status");
    }
  };

  const handleDeleteRequest = (e, set) => {
    e.stopPropagation();
    setSetToDelete(set);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!setToDelete) return;
    setDeleting(true);

    try {
      await flashcardService.deleteFlashcardSet(setToDelete._id);
      toast.success("Deleted Successfully");
      fetchFlashcardsSets();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const closeSet = () => {
    setSelectedSet(null);
    fetchFlashcardsSets(); // the reviewed counts have changed
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      {selectedSet ? (
        <div>
          <button
            type="button"
            onClick={closeSet}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 hover:text-ink mb-4"
          >
            <ArrowLeft size={16} /> Back to decks
          </button>
          <StudyDeck key={selectedSet._id} cards={selectedSet.cards} onToggleStar={handToggleStar} />
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <h2 className="text-lg font-bold text-ink">Decks from this document</h2>
            <Button onClick={handleGenerateFlashcards} loading={generating} icon={<Plus size={16} />}>
              {generating ? "Generating..." : "Generate flashcards"}
            </Button>
          </div>

          {flashcardsSets.length === 0 ? (
            <EmptyState
              icon="flashcards"
              title="No decks yet"
              description="Generate flashcards and they will be made from the text of this document."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {flashcardsSets.map((set) => {
                const total = set.cards?.length || 0;
                const reviewed = set.cards?.filter((card) => card.lastReviewed).length || 0;
                return (
                  <div key={set._id} className="icon-host group surface lift relative p-5">
                    <div className="flex items-center gap-4">
                      <span className="icon-tile">
                        <AnimatedIcon name="flashcards" />
                      </span>
                      <div>
                        <h3 className="font-bold text-ink">
                          {/* The whole card is clickable through this button's ::after */}
                          <button type="button" onClick={() => setSelectedSet(set)} className="after:absolute after:inset-0 after:rounded-2xl">
                            {total} {total === 1 ? "card" : "cards"}
                          </button>
                        </h3>
                        <p className="text-sm text-neutral-400">{moment(set.createdAt).format("MMM D, YYYY")}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete deck"
                        onClick={(e) => handleDeleteRequest(e, set)}
                        className="reveal relative z-10 ml-auto p-2 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="h-1.5 mt-5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${total ? (reviewed / total) * 100 : 0}%` }} />
                    </div>
                    <p className="text-sm text-neutral-400 mt-2">{reviewed} of {total} reviewed</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete this deck?"
        message="All its cards and your review progress will be removed. This can't be undone."
      />
    </>
  );
};

export default FlashCardManager;