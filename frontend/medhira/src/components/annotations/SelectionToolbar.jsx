import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion as Motion } from "framer-motion";
import { AlignLeft, Lightbulb, MessageCircle } from "lucide-react";

const MAX_LENGTH = 1200;
const WIDTH = 316;

const ACTIONS = [
  { label: "Explain", icon: Lightbulb, prompt: (text) => `Explain this passage in simple words: "${text}"`, send: true },
  { label: "Summarise", icon: AlignLeft, prompt: (text) => `Summarise this passage: "${text}"`, send: true },
  { label: "Ask AI", icon: MessageCircle, prompt: (text) => `About "${text}": `, send: false },
];

/** The text selected inside the container, and where it is on screen. */
const readSelection = (container) => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !container?.contains(selection.anchorNode)) return null;
  const text = selection.toString().replace(/\s+/g, " ").trim();
  if (text.length < 2) return null;
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  const above = rect.top > 130;
  return {
    text: text.slice(0, MAX_LENGTH),
    top: above ? rect.top - 56 : Math.min(rect.bottom + 10, window.innerHeight - 60),
    left: Math.min(Math.max(rect.left + rect.width / 2 - WIDTH / 2, 10), Math.max(window.innerWidth - WIDTH - 10, 10)),
  };
};

/* Appears above text selected in the document. onAsk receives { text, send }. */
const SelectionToolbar = ({ containerRef, onAsk }) => {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let timer;
    const update = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setSelected(readSelection(containerRef.current)), 200);
    };
    const hide = () => setSelected(null);

    document.addEventListener("selectionchange", update);
    window.addEventListener("scroll", hide, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("scroll", hide, true);
    };
  }, [containerRef]);

  if (!selected) return null;

  const run = ({ prompt, send }) => {
    onAsk({ text: prompt(selected.text), send });
    window.getSelection()?.removeAllRanges();
    setSelected(null);
  };

  return createPortal(
    <Motion.div
      role="toolbar"
      aria-label="Selected text"
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.16 }}
      // Keep the text selected while a button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      style={{ top: selected.top, left: selected.left, width: WIDTH }}
      className="fixed z-[70] flex justify-between p-1.5 rounded-xl bg-neutral-900 border border-primary/30 shadow-2xl shadow-black/50"
    >
      {ACTIONS.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => run(action)}
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium text-neutral-200 hover:bg-primary hover:text-on-primary transition-colors"
        >
          <action.icon size={15} />
          {action.label}
        </button>
      ))}
    </Motion.div>,
    document.body
  );
};

export default SelectionToolbar;
