import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import flashcardService from '../../services/flashcardService';
import PageHeader from "../../components/common/PageHeader";
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import FlashcardSetCard from "../../components/flashcards/FlashcardSetCard";
import DocumentSelectModal from "../../components/common/DocumentSelectModal";
import Button from "../../components/common/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import toast from 'react-hot-toast';

const FlashcardsListPage = () => {
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ NEW STATES
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchFlashcardSets = async () => {
      try {
        const response = await flashcardService.getAllFlashcardSets();
        setFlashcardSets(response.data || []);
      } catch (error) {
        toast.error('Failed to fetch flashcard sets');
      } finally {
        setLoading(false);
      }
    };

    fetchFlashcardSets();
  }, []);

  // ✅ OPEN CONFIRM BOX
  const handleDelete = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  // ✅ CONFIRM DELETE
  const confirmDelete = async () => {
    try {
      setDeleting(true);

      await flashcardService.deleteFlashcardSet(selectedId);

      setFlashcardSets((prev) =>
        prev.filter((set) => set._id !== selectedId)
      );

      toast.success("Flashcard set deleted");
      setShowConfirm(false);
    } catch (error) {
      toast.error(error.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleProceed = (doc) => {
    setShowModal(false);
    navigate(`/documents/${doc._id}?tab=flashcards&generate=true`);
  };

  const renderContent = () => {
    if (loading) return <Spinner label="Loading flashcards..." />;

    if (!flashcardSets.length) {
      return (
        <EmptyState
          title="No flashcards yet"
          description="Pick a document and Medhira will turn it into a deck you can study."
          icon="flashcards"
          buttonText="New Flashcards"
          onActionClick={() => setShowModal(true)}
        />
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {flashcardSets.map((set) => (
          <FlashcardSetCard
            key={set._id}
            flashcardSet={set}
            onDelete={handleDelete}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Flashcards" subtitle="Every deck you've made, with your progress" icon="flashcards">
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4" /> New Flashcards
        </Button>
      </PageHeader>

      {renderContent()}

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this deck?"
        message="All its cards and your review progress will be removed. This can't be undone."
      />

      {/* Document Selection Modal */}
      <DocumentSelectModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onProceed={handleProceed}
        title="Select a Document for Flashcards"
      />
    </div>
  );
};

export default FlashcardsListPage;