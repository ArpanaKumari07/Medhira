import React, { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import documentService from "../../services/documentService";
import Spinner from "../../components/common/Spinner";
import toast from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import Tabs from "../../components/common/Tabs";
import AssistantPanel from "../../components/documents/AssistantPanel";
import EmptyState from "../../components/common/EmptyState";
import FlashCardManager from "../../components/flashcards/FlashCardManager";
import QuizManager from "../../components/quizzes/QuizManager";
import PDFAnnotationViewer from "../../components/annotations/PDFAnnotationViewer";

const DocumentDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState(null);
  const [mobileView, setMobileView] = useState("document");
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get("tab");
    if (tabParam === "flashcards") return "Flashcards";
    if (tabParam === "quizzes") return "Quizzes";
    return "Content";
  });

  useEffect(() => {
    const fetchDocumentDetails = async () => {
      try {
        const response = await documentService.getDocumentById(id);
        setDocument(response.data);
      } catch (error) {
        console.error("ERROR:", error);
        toast.error("Failed to fetch document details");
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentDetails();
  }, [id]);

  const getPdfUrl = () => {
    if (!document || !document.filePath) return null;

    if (
      document.filePath.startsWith("http://") ||
      document.filePath.startsWith("https://")
    ) {
      return document.filePath;
    }

    const baseUrl =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

    return `${baseUrl}${document.filePath}`;
  };

  const pdfUrl = getPdfUrl();

  const handleAsk = (question) => {
    setRequest(question);
    setMobileView("assistant");
  };

  const workspace = (
    <>
      {/* Below xl there is room for one panel at a time */}
      <div role="group" aria-label="Workspace view" className="xl:hidden flex rounded-xl bg-neutral-800 p-1 mb-4 text-sm font-medium">
        {[["document", "Document"], ["assistant", "Assistant"]].map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={mobileView === key}
            onClick={() => setMobileView(key)}
            className={`flex-1 h-9 rounded-lg transition-colors ${
              mobileView === key ? "bg-primary text-on-primary" : "text-neutral-400 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[minmax(0,1fr)] gap-5 h-[calc(100dvh-18rem)] min-h-[520px]">
        <div className={`h-full min-w-0 ${mobileView === "document" ? "" : "hidden xl:block"}`}>
          {pdfUrl ? (
            <PDFAnnotationViewer pdfUrl={pdfUrl} documentId={id} onAsk={handleAsk} />
          ) : (
            <EmptyState icon="documents" title="PDF not available" description="The file for this document is missing." />
          )}
        </div>
        <div className={`h-full min-w-0 ${mobileView === "assistant" ? "" : "hidden xl:block"}`}>
          <AssistantPanel request={request} />
        </div>
      </div>
    </>
  );

  const tabs = [
    { name: "Content", label: "Study", content: workspace },
    { name: "Flashcards", label: "Flashcards", content: <FlashCardManager documentId={id} /> },
    { name: "Quizzes", label: "Quizzes", content: <QuizManager documentId={id} /> },
  ];

  if (loading) return <Spinner />;
  if (!document) return <div className="text-center p-8 text-neutral-400">Not found</div>;

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <Link
          to="/documents"
          aria-label="Back to Documents"
          title="Back to Documents"
          className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl border border-neutral-800 text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-2xl font-bold text-ink truncate" title={document.title}>{document.title}</h1>
      </div>
      <Tabs tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default DocumentDetailPage;
