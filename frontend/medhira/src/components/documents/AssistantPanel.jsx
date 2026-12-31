import { useState } from "react";
import { MessageCircle, Wand2 } from "lucide-react";
import AIActions from "../ai/AIActions";
import ChatInterface from "../chat/ChatInterface";
import AnimatedIcon from "../common/AnimatedIcon";

const VIEWS = [
  { key: "chat", label: "Chat", icon: MessageCircle },
  { key: "tools", label: "Tools", icon: Wand2 },
];

/* The right-hand side of the document workspace. `request` is a question sent from the document. */
const AssistantPanel = ({ request }) => {
  const [view, setView] = useState("chat");
  const [seenRequest, setSeenRequest] = useState(request);

  // A new question from the document always opens the chat.
  if (request !== seenRequest) {
    setSeenRequest(request);
    setView("chat");
  }

  return (
    <section aria-label="Assistant" className="surface h-full flex flex-col overflow-hidden">
      <header className="flex items-center justify-between gap-3 h-14 pl-4 pr-3 border-b border-neutral-800 shrink-0">
        <h2 className="flex items-center gap-2.5 font-bold text-ink">
          <AnimatedIcon name="sparkles" size={18} ambient className="text-primary" />
          Assistant
        </h2>
        <div role="group" aria-label="Assistant view" className="flex rounded-xl bg-neutral-800 p-1 text-sm font-medium">
          {VIEWS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={view === item.key}
              onClick={() => setView(item.key)}
              className={`flex items-center gap-1.5 px-3 h-8 rounded-lg transition-colors ${
                view === item.key ? "bg-primary text-on-primary" : "text-neutral-400 hover:text-ink"
              }`}
            >
              <item.icon size={14} />
              {item.label}
            </button>
          ))}
        </div>
      </header>
      {/* Both stay mounted, so a half-written question or a loading summary survives switching. */}
      <div className={`flex-1 min-h-0 ${view === "chat" ? "" : "hidden"}`}>
        <ChatInterface request={request} />
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${view === "tools" ? "" : "hidden"}`}>
        <AIActions />
      </div>
    </section>
  );
};

export default AssistantPanel;
