import React, { useState, useEffect, useCallback, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  PanelLeft,
  PenTool,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import toast from "react-hot-toast";

import AnnotationCanvas from "./AnnotationCanvas";
import AnnotationToolbar from "./AnnotationToolbar";
import PageThumbnails from "./PageThumbnails";
import SelectionToolbar from "./SelectionToolbar";
import annotationService from "../../services/annotationService";
import Spinner from "../common/Spinner";

// Configure pdf.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFAnnotationViewer = ({ pdfUrl, documentId, onAsk }) => {
  // PDF state
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageWidth, setPageWidth] = useState(0);
  const [pageRatio, setPageRatio] = useState(0); // height / width of the current page
  const [isWide, setIsWide] = useState(() => window.innerWidth >= 768); // matches the md: breakpoint
  const [showPages, setShowPages] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);
  const [scale, setScale] = useState(1.0);

  // Annotation state
  const [annotationMode, setAnnotationMode] = useState(false);
  const [isToolbarOpen, setIsToolbarOpen] = useState(false);
  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#3b82f6");
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [saving, setSaving] = useState(false);

  // Per-page annotations: { [pageNumber]: Line[] }
  const [pageAnnotations, setPageAnnotations] = useState({});
  const [redoStacks, setRedoStacks] = useState({});

  // Current drawing line
  const [currentLine, setCurrentLine] = useState(null);

  const containerRef = useRef(null);
  const pageContainerRef = useRef(null);
  const scrollRef = useRef(null);

  // Load saved annotations on mount
  useEffect(() => {
    const loadAnnotations = async () => {
      try {
        const response = await annotationService.getAnnotations(documentId);
        if (response.data && Array.isArray(response.data)) {
          const loaded = {};
          response.data.forEach((page) => {
            loaded[page.pageNumber] = page.lines || [];
          });
          setPageAnnotations(loaded);
        }
      } catch (error) {
        console.error("Failed to load annotations:", error);
      }
    };

    if (documentId) {
      loadAnnotations();
    }
  }, [documentId]);

  // Measure container width for responsive sizing
  useEffect(() => {
    // Follows the panel itself, so it also reacts to the sidebar and page list.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) return; // hidden behind another tab
      setIsWide(window.innerWidth >= 768);
      setPageWidth(Math.max(entry.contentRect.width - 48, 240));
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const onDocumentLoadSuccess = useCallback(({ numPages: total }) => {
    setNumPages(total);
    setPdfLoading(false);
    setPdfError(false);
  }, []);

  const onDocumentLoadError = useCallback(() => {
    setPdfLoading(false);
    setPdfError(true);
  }, []);

  const onPageRenderSuccess = useCallback((page) => {
    setPageRatio(page.height / page.width);
  }, []);

  // --- Page Navigation ---
  const goToPage = (page) => {
    if (!page) return;
    const p = Math.min(Math.max(1, page), numPages);
    setCurrentPage(p);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  // --- Annotation Handlers ---
  const getCurrentLines = () => pageAnnotations[currentPage] || [];
  const getCurrentRedoStack = () => redoStacks[currentPage] || [];

  const handleDrawStart = useCallback(
    (pos) => {
      const newLine = {
        tool,
        points: [pos.x, pos.y],
        color: tool === "highlighter" ? color : color,
        strokeWidth: tool === "highlighter" ? strokeWidth * 3 : strokeWidth,
        opacity: tool === "highlighter" ? 0.3 : 1,
      };
      setCurrentLine(newLine);
    },
    [tool, color, strokeWidth]
  );

  const handleDrawMove = useCallback(
    (pos) => {
      if (!currentLine) return;
      setCurrentLine((prev) => ({
        ...prev,
        points: [...prev.points, pos.x, pos.y],
      }));
    },
    [currentLine]
  );

  const handleDrawEnd = useCallback(() => {
    if (!currentLine) return;

    // Only add if the line has enough points
    if (currentLine.points.length >= 4) {
      setPageAnnotations((prev) => ({
        ...prev,
        [currentPage]: [...(prev[currentPage] || []), currentLine],
      }));
      // Clear redo stack on new draw
      setRedoStacks((prev) => ({
        ...prev,
        [currentPage]: [],
      }));
    }

    setCurrentLine(null);
  }, [currentLine, currentPage]);

  const handleErase = useCallback(
    (pos) => {
      const lines = pageAnnotations[currentPage] || [];
      const eraserRadius = strokeWidth * 2;

      const remaining = lines.filter((line) => {
        // Check if any point in the line is within eraser radius
        for (let i = 0; i < line.points.length; i += 2) {
          const dx = line.points[i] - pos.x;
          const dy = line.points[i + 1] - pos.y;
          if (Math.sqrt(dx * dx + dy * dy) < eraserRadius) {
            return false;
          }
        }
        return true;
      });

      if (remaining.length !== lines.length) {
        const removed = lines.filter((l) => !remaining.includes(l));
        setPageAnnotations((prev) => ({
          ...prev,
          [currentPage]: remaining,
        }));
        setRedoStacks((prev) => ({
          ...prev,
          [currentPage]: [...(prev[currentPage] || []), ...removed],
        }));
      }
    },
    [pageAnnotations, currentPage, strokeWidth]
  );

  const handleUndo = useCallback(() => {
    const lines = pageAnnotations[currentPage] || [];
    if (lines.length === 0) return;

    const lastLine = lines[lines.length - 1];
    setPageAnnotations((prev) => ({
      ...prev,
      [currentPage]: lines.slice(0, -1),
    }));
    setRedoStacks((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), lastLine],
    }));
  }, [pageAnnotations, currentPage]);

  const handleRedo = useCallback(() => {
    const stack = redoStacks[currentPage] || [];
    if (stack.length === 0) return;

    const lastRedo = stack[stack.length - 1];
    setRedoStacks((prev) => ({
      ...prev,
      [currentPage]: stack.slice(0, -1),
    }));
    setPageAnnotations((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), lastRedo],
    }));
  }, [redoStacks, currentPage]);

  const handleClearPage = useCallback(() => {
    const lines = pageAnnotations[currentPage] || [];
    if (lines.length === 0) return;

    setRedoStacks((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] || []), ...lines],
    }));
    setPageAnnotations((prev) => ({
      ...prev,
      [currentPage]: [],
    }));
  }, [pageAnnotations, currentPage]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Convert pageAnnotations to array format for backend
      const pages = Object.entries(pageAnnotations)
        .filter(([_, lines]) => lines.length > 0)
        .map(([pageNumber, lines]) => ({
          pageNumber: Number(pageNumber),
          lines,
        }));

      await annotationService.saveAnnotations(documentId, pages);
      toast.success("Annotations saved!");
    } catch (error) {
      toast.error(error.message || "Failed to save annotations");
    } finally {
      setSaving(false);
    }
  };

  const toggleAnnotationMode = () => {
    if (annotationMode) {
      setAnnotationMode(false);
      setIsToolbarOpen(false);
    } else {
      setAnnotationMode(true);
      setIsToolbarOpen(true);
    }
  };

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.15, 2.5));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.15, 0.5));

  // Lines to render = saved lines + current drawing line
  const visibleLines = [
    ...getCurrentLines(),
    ...(currentLine ? [currentLine] : []),
  ];

  const pagesWidth = showPages && !isToolbarOpen && numPages > 1 && isWide ? 144 : 0;
  const scaledWidth = Math.max(pageWidth - pagesWidth, 240) * scale;
  const scaledHeight = scaledWidth * pageRatio;
  const annotatedPages = new Set(
    Object.keys(pageAnnotations).filter((page) => pageAnnotations[page].length > 0).map(Number)
  );

  return (
    <div className="surface h-full flex flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 min-h-14 px-3 border-b border-neutral-800 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPages(!showPages)}
            aria-pressed={showPages}
            aria-label="Page list"
            title="Page list"
            className={`hidden md:flex w-9 h-9 items-center justify-center rounded-lg transition-colors ${
              showPages ? "bg-primary/15 text-primary" : "text-neutral-400 hover:text-ink hover:bg-neutral-800"
            }`}
          >
            <PanelLeft size={17} />
          </button>

          {numPages > 0 && (
            <span className="text-xs text-neutral-500 bg-neutral-800 px-2 py-0.5 rounded-md">
              {currentPage} / {numPages}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleZoomOut}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-all duration-200"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
            <span className="text-xs text-neutral-500 font-mono min-w-[3rem] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-all duration-200"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>

          {/* Annotation toggle */}
          <button
            onClick={toggleAnnotationMode}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
              ${annotationMode
                ? "bg-primary/20 text-primary ring-1 ring-primary/40"
                : "text-neutral-400 hover:text-ink hover:bg-neutral-800"
              }
            `}
          >
            {annotationMode ? (
              <>
                <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                Exit Annotate
              </>
            ) : (
              <>
                <PenTool className="w-3.5 h-3.5" strokeWidth={2} />
                Annotate
              </>
            )}
          </button>

          {/* Open in new tab */}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open in new tab"
            title="Open in new tab"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-colors"
          >
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      {/* Main content area */}
      <div className="relative flex flex-1 min-h-0">
        {/* Annotation Toolbar */}
        <AnnotationToolbar
          tool={tool}
          setTool={setTool}
          color={color}
          setColor={setColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onSave={handleSave}
          onClearPage={handleClearPage}
          canUndo={getCurrentLines().length > 0}
          canRedo={getCurrentRedoStack().length > 0}
          saving={saving}
          isOpen={isToolbarOpen}
          onClose={() => setIsToolbarOpen(false)}
        />

        {/* PDF + Canvas area */}
        <div ref={containerRef} className={`flex-1 min-w-0 bg-neutral-950 ${isToolbarOpen ? "ml-56" : ""}`}>
          {pdfLoading && (
            <div className="flex items-center justify-center h-full">
              <Spinner />
            </div>
          )}

          {pdfError && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <p className="text-neutral-400 text-sm">Failed to load PDF</p>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary text-sm hover:underline"
              >
                Try opening in a new tab
              </a>
            </div>
          )}

          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading=""
            className={pdfLoading || pdfError ? "hidden" : "h-full flex"}
          >
            {showPages && !isToolbarOpen && numPages > 1 && (
              <nav aria-label="Pages" className="hidden md:block w-36 shrink-0 h-full bg-sidebar border-r border-neutral-800">
                <PageThumbnails
                  numPages={numPages}
                  currentPage={currentPage}
                  annotatedPages={annotatedPages}
                  onSelect={goToPage}
                />
              </nav>
            )}
            <div ref={scrollRef} className="flex-1 min-w-0 h-full overflow-auto">
            <div className="flex flex-col items-center p-4 w-fit min-w-full">
              {/* Page container with annotation overlay */}
              <div
                ref={pageContainerRef}
                className="relative shadow-2xl shadow-black/10"
                style={{ width: scaledWidth, height: scaledHeight || "auto" }}
              >
                <Page
                  pageNumber={currentPage}
                  width={scaledWidth}
                  onRenderSuccess={onPageRenderSuccess}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  loading=""
                />

                {/* Annotation canvas overlay */}
                {pageRatio > 0 && (
                  <AnnotationCanvas
                    width={scaledWidth}
                    height={scaledHeight}
                    lines={visibleLines}
                    tool={tool}
                    color={color}
                    strokeWidth={strokeWidth}
                    annotationMode={annotationMode}
                    onDrawStart={handleDrawStart}
                    onDrawMove={handleDrawMove}
                    onDrawEnd={handleDrawEnd}
                    onErase={handleErase}
                  />
                )}
              </div>

              {/* Page navigation */}
              {numPages > 1 && (
                <div className="flex items-center gap-3 mt-4 py-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                  </button>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={currentPage}
                      onChange={(e) => goToPage(Number(e.target.value))}
                      min={1}
                      max={numPages}
                      className="w-12 h-8 text-center bg-neutral-800 border border-neutral-700 rounded-lg text-ink text-sm font-medium focus:outline-none focus:border-neutral-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-sm text-neutral-500">
                      / {numPages}
                    </span>
                  </div>

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= numPages}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:text-ink hover:bg-neutral-800 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>
            </div>
          </Document>
        </div>
      </div>

      {!annotationMode && onAsk && <SelectionToolbar containerRef={pageContainerRef} onAsk={onAsk} />}
    </div>
  );
};

export default PDFAnnotationViewer;
