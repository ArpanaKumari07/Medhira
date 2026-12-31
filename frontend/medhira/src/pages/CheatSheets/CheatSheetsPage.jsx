import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import cheatSheetService from "../../services/cheatSheetService";
import CheatSheetCard from "../../components/cheatSheets/CheatSheetCard";
import PageHeader from "../../components/common/PageHeader";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import DocumentSelectModal from "../../components/common/DocumentSelectModal";
import CheatSheetModeModal from "../../components/cheatSheets/CheatSheetModeModal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import toast from "react-hot-toast";

const CheatSheetsPage = () => {
  const [cheatSheets, setCheatSheets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [showSelectModal, setShowSelectModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);

  // Delete Modal States
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCheatSheets = async () => {
    try {
      const response = await cheatSheetService.getAllCheatSheets();
      setCheatSheets(response.data || []);
    } catch (error) {
      toast.error("Failed to fetch cheat sheets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCheatSheets();
  }, []);

  const handleDelete = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      setDeleting(true);
      await cheatSheetService.deleteCheatSheet(selectedId);
      setCheatSheets((prev) => prev.filter((cs) => cs._id !== selectedId));
      toast.success("Cheat sheet deleted");
      setShowConfirm(false);
    } catch (error) {
      toast.error(error.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleDocumentSelected = (doc) => {
    setSelectedDocumentId(doc._id);
    setShowSelectModal(false);
    setShowGenerateModal(true);
  };

  const renderContent = () => {
    if (loading) return <Spinner label="Loading cheat sheets..." />;

    if (!cheatSheets.length) {
      return (
        <EmptyState
          icon="cheatsheets"
          title="No cheat sheets yet"
          description="Pick a document and get short revision notes you can print."
          buttonText="Create Cheat Sheet"
          onActionClick={() => setShowSelectModal(true)}
        />
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {cheatSheets.map((cs) => (
          <CheatSheetCard key={cs._id} cheatSheet={cs} onDelete={handleDelete} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader 
        title="Cheat Sheets" 
        subtitle="Short revision notes, made from your documents"
        icon="cheatsheets"
      >
        <Button variant="primary" onClick={() => setShowSelectModal(true)}>
          <Plus className="w-4 h-4" /> New Cheat Sheet
        </Button>
      </PageHeader>

      {renderContent()}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this cheat sheet?"
        message="This can't be undone."
      />

      {/* Modals for Generation Flow */}
      <DocumentSelectModal
        isOpen={showSelectModal}
        onClose={() => setShowSelectModal(false)}
        onProceed={handleDocumentSelected}
        title="Select a Document for Cheat Sheet"
      />
      <CheatSheetModeModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        documentId={selectedDocumentId}
        onGenerated={fetchCheatSheets}
      />
    </div>
  );
};

export default CheatSheetsPage;
