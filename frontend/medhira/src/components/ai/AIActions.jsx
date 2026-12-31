import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { BookOpen, Lightbulb, ScrollText } from "lucide-react";
import aiService from "../../services/aiService";
import cheatSheetService from "../../services/cheatSheetService";
import toast from "react-hot-toast";
import MarkdownRenderer from "../common/MarkdownRenderer";
import Modal from "../common/Modal";
import Button from "../common/Button";
import CheatSheetModeModal from "../cheatSheets/CheatSheetModeModal";
import CheatSheetCard from "../cheatSheets/CheatSheetCard";

const AIActions = () => {
  const { id: documentId } = useParams();

  const [loadingAction, setLoadingAction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [concept, setConcept] = useState("");

  // Cheat sheet state
  const [isCheatSheetModalOpen, setIsCheatSheetModalOpen] = useState(false);
  const [existingCheatSheets, setExistingCheatSheets] = useState([]);
  const [loadingCheatSheets, setLoadingCheatSheets] = useState(false);

  // Fetch existing cheat sheets for this document
  const fetchCheatSheets = async () => {
    setLoadingCheatSheets(true);
    try {
      const res = await cheatSheetService.getCheatSheetsForDocument(documentId);
      setExistingCheatSheets(res.data || []);
    } catch {
      // Silent fail — not critical
    } finally {
      setLoadingCheatSheets(false);
    }
  };

  useEffect(() => {
    if (documentId) fetchCheatSheets();
  }, [documentId]);

  const handleGeneralSummary = async () => {
    setLoadingAction("summary");

    try {
      const res = await aiService.generateSummary(documentId);

      // SAFE extraction
      const summary = res.summary || res.data?.summary || res.data || "";

      if (!summary) {
        toast.error("No summary received");
        return;
      }

      setModalContent(summary);
      setModalTitle("Generated Summary");
      setIsModalOpen(true);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to generate summary");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleExplainConcept = async (e) => {
    e.preventDefault();

    if (!concept.trim()) {
      toast.error("Please enter a concept to explain");
      return;
    }

    setLoadingAction("explain");

    try {
      const res = await aiService.explainConcept(documentId, concept);

      // SAFE extraction (same as summary)
      const explanation =
        res.explanation || res.data?.explanation || res.data || "";

      if (!explanation) {
        toast.error("No explanation received");
        return;
      }

      setModalContent(explanation);
      setModalTitle(`Explanation of "${concept}"`);
      setIsModalOpen(true);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to explain concept");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDeleteCheatSheet = async (id) => {
    try {
      await cheatSheetService.deleteCheatSheet(id);
      setExistingCheatSheets((prev) => prev.filter((cs) => cs._id !== id));
      toast.success("Cheat sheet deleted");
    } catch {
      toast.error("Failed to delete cheat sheet");
    }
  };

  return (
    <>
      <div>
        <div className="p-4 space-y-4">
          {/* SUMMARY */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 border border-neutral-800 rounded-xl hover:bg-neutral-800/50 transition">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 text-primary" />
                <h4 className="font-semibold text-ink">Summarize document</h4>
              </div>
              <p className="text-sm text-neutral-500">
                Get a quick summary of the entire document
              </p>
            </div>

            <Button
              onClick={handleGeneralSummary}
              loading={loadingAction === "summary"}
              variant="primary"
            >
              Summarize
            </Button>
          </div>

          {/* EXPLAIN */}
          <form
            onSubmit={handleExplainConcept}
            className="p-4 border border-neutral-800 rounded-xl space-y-3"
          >
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <h4 className="font-semibold text-ink">Explain a concept</h4>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="A term from the document"
                aria-label="Concept to explain"
                className="flex-1 min-w-0 h-11 px-4 border border-neutral-800 bg-neutral-950 text-ink placeholder-neutral-600 rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
              />

              <Button
                type="submit"
                loading={loadingAction === "explain"}
                disabled={!concept.trim()}
                variant="primary"
              >
                Explain
              </Button>
            </div>
          </form>

          {/* CHEAT SHEET */}
          <div className="p-4 border border-neutral-800 rounded-xl hover:bg-neutral-800/50 transition">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ScrollText className="w-4 h-4 text-teal-400" />
                  <h4 className="font-semibold text-ink">
                    Generate Cheat Sheet
                  </h4>
                </div>
                <p className="text-sm text-neutral-500">
                  Create AI-powered revision notes from this document
                </p>
              </div>

              <Button
                onClick={() => setIsCheatSheetModalOpen(true)}
                variant="primary"
              >
                Generate
              </Button>
            </div>

            {/* Existing cheat sheets */}
            {existingCheatSheets.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-800 space-y-2">
                <p className="text-xs text-neutral-500 font-medium uppercase tracking-wider mb-2">
                  Previous Cheat Sheets
                </p>
                {existingCheatSheets.map((cs) => (
                  <CheatSheetCard
                    key={cs._id}
                    cheatSheet={cs}
                    compact
                    onDelete={handleDeleteCheatSheet}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary / Explain Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalTitle}
      >
        <MarkdownRenderer content={modalContent} />
      </Modal>

      {/* Cheat Sheet Mode Modal */}
      <CheatSheetModeModal
        isOpen={isCheatSheetModalOpen}
        onClose={() => setIsCheatSheetModalOpen(false)}
        documentId={documentId}
        onGenerated={fetchCheatSheets}
      />
    </>
  );
};

export default AIActions;
