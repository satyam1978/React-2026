import { useEffect, useRef, useState } from "react";
import { ArrowUp, BrainCog, Trash2, X } from "lucide-react";

function formatMessageTime(message) {
  const date = new Date(message.createdAt);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(message.locale || undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: message.timeZone || undefined,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function createNoteContext(notes) {
  const context = [];
  let totalCharacters = 0;
  for (const note of notes) {
    if (context.length >= 50 || totalCharacters >= 4000) break;
    const remaining = 4000 - totalCharacters;
    const text = String(note.content || "").slice(0, remaining);
    context.push({ id: note.id, content: text });
    totalCharacters += text.length;
  }
  return context;
}

export default function NotesAssistant({
  isOpen,
  onClose,
  isDark,
  apiCall,
  notes,
  isDemoMode,
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    inputRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (isDemoMode) {
      setMessages([]);
      setError("");
      return undefined;
    }

    let active = true;
    setIsLoadingHistory(true);
    setError("");
    const loadHistory = async () => {
      const result = await apiCall("get_ai_history");
      if (!active) return;
      if (result.success) {
        setMessages(result.messages);
      } else {
        setError(result.error || "Could not load your saved assistant history.");
      }
      setIsLoadingHistory(false);
    };
    loadHistory();

    return () => {
      active = false;
    };
    // Load once whenever the assistant is opened or the account mode changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isDemoMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isSending || isLoadingHistory) return;
    if (isDemoMode) {
      setError("AI chat is unavailable in local demo mode.");
      return;
    }

    setQuestion("");
    setError("");
    setIsSending(true);
    try {
      const result = await apiCall("ask_ai", {
        message: trimmedQuestion,
        notes: createNoteContext(notes),
        time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        locale: navigator.language || "en",
      });
      if (!result.success) {
        setQuestion(trimmedQuestion);
        setError(result.error || "The assistant could not answer. Please try again.");
        return;
      }
      setMessages((currentMessages) => [...currentMessages, ...result.messages]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearHistory = async () => {
    if (isSending || isLoadingHistory || messages.length === 0) return;
    if (!window.confirm("Permanently delete your saved AI chat history?")) return;
    setError("");
    const result = await apiCall("clear_ai_history");
    if (result.success) {
      setMessages([]);
    } else {
      setError(result.error || "Could not delete the saved chat history.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="notes-assistant-title"
        className={`flex h-full w-full max-w-md flex-col border-l shadow-2xl ${
          isDark
            ? "border-gray-800 bg-gray-950 text-white"
            : "border-gray-200 bg-white text-gray-900"
        }`}
      >
        <header
          className={`flex items-center justify-between border-b px-5 py-4 ${
            isDark ? "border-gray-800" : "border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <BrainCog size={20} />
            </div>
            <div>
              <h2 id="notes-assistant-title" className="font-semibold">
                Notes assistant
              </h2>
              <p className="text-xs text-gray-400">
                Saved history · timezone-aware timestamps
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={isSending || isLoadingHistory || messages.length === 0}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-800 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Delete saved assistant history"
              title="Delete chat history"
            >
              <Trash2 size={18} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-800 hover:text-white"
              aria-label="Close notes assistant"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-5"
          aria-live="polite"
        >
          {isLoadingHistory ? (
            <p className="m-auto text-sm text-gray-400">Loading saved chat...</p>
          ) : messages.length === 0 ? (
            <div className="m-auto max-w-xs text-center">
              <div className="mx-auto mb-4 w-fit rounded-2xl bg-blue-500/10 p-4 text-blue-400">
                <BrainCog size={28} />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Your notes, in focus</h3>
              <p className="text-sm leading-6 text-gray-400">
                Ask questions about your active notes. Successful chats are
                saved to your account and appear here when you return.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id}>
                <div
                  className={`ml-auto max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "ml-auto rounded-br-md bg-blue-600 text-white"
                      : `mr-auto ml-0 rounded-bl-md ${
                          isDark
                            ? "bg-gray-800 text-gray-200"
                            : "bg-gray-100 text-gray-800"
                        }`
                  }`}
                >
                  {message.text}
                </div>
                <p
                  className={`mt-1 px-1 text-[10px] text-gray-500 ${
                    message.role === "user" ? "text-right" : "text-left"
                  }`}
                  title={`${message.timeZone || "UTC"} · ${message.locale || "en"}`}
                >
                  {formatMessageTime(message)}
                  {message.timeZone ? ` · ${message.timeZone}` : ""}
                </p>
              </div>
            ))
          )}
          {isSending && (
            <p className="mr-auto rounded-2xl rounded-bl-md bg-gray-800 px-4 py-3 text-sm text-gray-300">
              Thinking...
            </p>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className={`border-t p-4 ${
            isDark ? "border-gray-800" : "border-gray-200"
          }`}
        >
          {error && (
            <p role="alert" className="mb-3 text-sm text-red-400">
              {error}
            </p>
          )}
          <label htmlFor="notes-assistant-input" className="sr-only">
            Ask a question about your notes
          </label>
          <div
            className={`flex items-end gap-2 rounded-2xl border p-2 ${
              isDark
                ? "border-gray-700 bg-gray-900"
                : "border-gray-200 bg-gray-50"
            }`}
          >
            <textarea
              ref={inputRef}
              id="notes-assistant-input"
              rows={1}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form.requestSubmit();
                }
              }}
              placeholder="Ask about your notes..."
              maxLength={8000}
              disabled={isSending || isLoadingHistory}
              className="max-h-32 min-h-10 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-gray-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!question.trim() || isSending || isLoadingHistory}
              className="rounded-xl bg-blue-600 p-2.5 text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send question"
            >
              <ArrowUp size={18} />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-gray-500">
            Questions and active-note context are sent to Gemini. Your chat
            history, timestamps, timezone, and locale are saved to your account.
          </p>
        </form>
      </section>
    </div>
  );
}
