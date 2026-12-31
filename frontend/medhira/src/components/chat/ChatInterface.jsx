import React, { useState, useEffect, useRef, useCallback } from "react";
import { Send, Sparkles, RotateCcw } from "lucide-react";
import { useParams } from "react-router-dom";
import aiService from "../../services/aiService";
import AnimatedIcon from "../common/AnimatedIcon";
import Spinner from "../common/Spinner";
import MarkdownRenderer from "../common/MarkdownRenderer";

// ─── Typing Indicator Component ──────────────────────────────────────────────
const TypingIndicator = () => (
  <div className="flex items-start gap-3 my-4 animate-fadeIn">
    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
      <Sparkles className="w-4 h-4 text-on-primary" />
    </div>
    <div className="px-5 py-4 rounded-2xl bg-neutral-800">
      <div className="flex items-center gap-1.5">
        <span
          className="w-2 h-2 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "0ms", animationDuration: "1s" }}
        />
        <span
          className="w-2 h-2 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "150ms", animationDuration: "1s" }}
        />
        <span
          className="w-2 h-2 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "300ms", animationDuration: "1s" }}
        />
        <span className="ml-2 text-xs text-neutral-500">Analyzing document...</span>
      </div>
    </div>
  </div>
);

// ─── Suggested Questions Component ───────────────────────────────────────────
const SUGGESTED_QUESTIONS = [
  "What is this document about?",
  "Summarize the key points",
  "What problem does this solve?",
  "What are the main conclusions?",
];

const SuggestedQuestions = ({ onSelect }) => (
  <div className="min-h-full flex flex-col items-center justify-center text-center py-4">
    <span className="icon-tile w-14 h-14 rounded-2xl mb-4">
      <AnimatedIcon name="chat" size={26} ambient />
    </span>
    <h3 className="font-bold text-ink">Ask about this document</h3>
    <p className="text-sm text-neutral-400 mt-1 mb-6 max-w-xs">
      Pick a question, type your own, or select text in the document.
    </p>
    <div className="grid gap-2 w-full max-w-sm">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => onSelect(question)}
          className="px-4 py-3 rounded-xl border border-neutral-800 text-sm text-left text-neutral-300 hover:text-ink hover:border-primary/40 hover:bg-primary/5 transition-colors"
        >
          {question}
        </button>
      ))}
    </div>
  </div>
);

// ─── Main Chat Interface ─────────────────────────────────────────────────────
/* request: { text, send } from the document. send: true asks it, false puts it in the box to finish. */
const ChatInterface = ({ request }) => {
  const { id: documentId } = useParams();

  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [failedMessage, setFailedMessage] = useState(null); // Track failed messages for retry

  const inputRef = useRef(null);
  const handledRequest = useRef(null);
  const messagesContainerRef = useRef(null);

  // Smooth scroll to bottom, but only when new messages arrive
  const scrollToBottom = useCallback(() => {
    // Scroll the message list only, so the page around it stays put.
    const list = messagesContainerRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const fetchInitialHistory = async () => {
      try {
        setInitialLoading(true);
        const response = await aiService.getChatHistory(documentId);
        setHistory(response.data);
      } catch (error) {
        console.error("Failed to fetch chat history:", error);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchInitialHistory();
  }, [documentId]);

  useEffect(() => {
    scrollToBottom();
  }, [history, loading, scrollToBottom]);

  // ── Send message handler ────────────────────────────────────────────────
  const sendMessage = async (content) => {
    if (!content.trim()) return;

    const userMessage = {
      role: "user",
      content: content,
      timestamp: new Date(),
    };

    setHistory((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);
    setFailedMessage(null);

    try {
      const response = await aiService.chat(documentId, userMessage.content);

      const assistantMessage = {
        role: "assistant",
        content: response.data.answer,
        timestamp: new Date(),
      };

      setHistory((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setFailedMessage(content); // Store for retry

      const errorMessage = {
        role: "assistant",
        content:
          "Sorry, I encountered an error processing your question. Please try again.",
        timestamp: new Date(),
        isError: true,
      };

      setHistory((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!request || initialLoading || loading || handledRequest.current === request) return;
    handledRequest.current = request;
    if (request.send) {
      sendMessage(request.text);
    } else {
      setMessage(request.text);
      inputRef.current?.focus();
    }
    // sendMessage is recreated on every render; the ref above makes each request run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, initialLoading, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!loading) sendMessage(message);
  };

  // ── Handle suggested question click ─────────────────────────────────────
  const handleSuggestedQuestion = (questionText) => {
    sendMessage(questionText);
  };

  // ── Handle retry ────────────────────────────────────────────────────────
  const handleRetry = () => {
    if (failedMessage) {
      // Remove the last error message from history
      setHistory((prev) => prev.slice(0, -1));
      sendMessage(failedMessage);
    }
  };

  // ── Render individual message ───────────────────────────────────────────
  const renderMessage = (msg, index) => {
    const isUser = msg.role === "user";
    const isError = msg.isError;
    const isLatest = index === history.length - 1;

    return (
      <div
        key={index}
        className={`flex items-start gap-3 my-4 w-full ${
          isUser ? "justify-end" : ""
        } animate-fadeIn`}
        style={{ animationDelay: isLatest ? "0ms" : "0ms" }}
      >
        {!isUser && (
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isError
                ? "bg-red-500/10 border border-red-500/30"
                : "bg-primary"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${isError ? "text-red-400" : "text-on-primary"}`} />
          </div>
        )}

        <div
          className={`max-w-[85%] min-w-0 break-words px-4 py-3 rounded-2xl ${
            isUser
              ? "bg-primary text-on-primary"
              : isError
              ? "bg-red-500/10 border border-red-500/30 text-red-300"
              : "bg-neutral-800 text-neutral-200"
          }`}
        >
          {isUser ? (
            <p className="text-sm">{msg.content}</p>
          ) : (
            <MarkdownRenderer content={msg.content} />
          )}

          {/* Retry button for error messages */}
          {isError && isLatest && failedMessage && (
            <button
              onClick={handleRetry}
              className="mt-3 flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Retry
            </button>
          )}
        </div>

      </div>
    );
  };

  // ── Loading state ───────────────────────────────────────────────────────
  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Messages area */}
      <div ref={messagesContainerRef} className="flex-1 min-h-0 p-4 overflow-y-auto">
        {history.length === 0 ? (
          <SuggestedQuestions onSelect={handleSuggestedQuestion} />
        ) : (
          history.map(renderMessage)
        )}

        {loading && <TypingIndicator />}

      </div>

      {/* Input area */}
      <div className="p-3 border-t border-neutral-800">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            ref={inputRef}
            aria-label="Your question"
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about this document..."
            className="flex-1 min-w-0 h-11 px-4 border border-neutral-800 bg-neutral-950 text-ink placeholder-neutral-600 rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          />

          <button
            type="submit"
            aria-label="Send"
            disabled={!message.trim() || loading}
            className="w-11 h-11 flex items-center justify-center bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed text-on-primary rounded-xl transition-all duration-200"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
