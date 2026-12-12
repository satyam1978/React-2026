import { useEffect, useState } from "react";
import {
  Check,
  Clock3,
  Copy,
  FileText,
  Link2,
  Mail,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

const EXPIRATION_OPTIONS = [
  { value: "1d", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "never", label: "No expiration" },
  { value: "custom", label: "Choose date and time" },
];

const dateTimeInputValue = (date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
};

export default function ShareNotesModal({
  isOpen,
  onClose,
  notes,
  accountEmail,
  isDark,
  apiCall,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [permission, setPermission] = useState("read");
  const [expiration, setExpiration] = useState("7d");
  const [customExpiration, setCustomExpiration] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedNotes = notes.filter((note) => selectedIds.includes(note.id));
  const visibleNotes = notes.filter((note) =>
    (note.title || "Untitled note")
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );
  const allVisibleSelected =
    visibleNotes.length > 0 &&
    visibleNotes.every((note) => selectedIds.includes(note.id));
  const customExpirationTimestamp = new Date(customExpiration).getTime();
  const isCustomExpirationValid =
    expiration !== "custom" ||
    (customExpiration && customExpirationTimestamp > now.getTime());
  const isRecipientEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    recipientEmail.trim(),
  );
  const minDateTime = dateTimeInputValue(new Date(now.getTime() + 60000));
  const borderColor = isDark ? "border-gray-800" : "border-gray-200";
  const mutedText = isDark ? "text-gray-400" : "text-gray-500";
  const inputStyle = `w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500 ${
    isDark
      ? "border-gray-700 bg-gray-900 text-white"
      : "border-gray-300 bg-white text-gray-900"
  }`;

  const invalidateLink = () => {
    setGeneratedLink("");
    setFeedback("");
  };

  const toggleNote = (noteId) => {
    invalidateLink();
    setSelectedIds((currentIds) =>
      currentIds.includes(noteId)
        ? currentIds.filter((id) => id !== noteId)
        : [...currentIds, noteId],
    );
  };

  const getExpiresAt = () => {
    if (expiration === "never") return null;
    if (expiration === "custom") return new Date(customExpiration).toISOString();

    const durationInDays = Number.parseInt(expiration, 10);
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + durationInDays);
    return expiryDate.toISOString();
  };

  const handleGenerateLink = async () => {
    if (!selectedNotes.length || !isCustomExpirationValid) return;

    setIsGenerating(true);
    setFeedback("");
    try {
      const result = await apiCall("create_share", {
        note_ids: selectedNotes.map((note) => note.id),
        permission,
        expires_at: getExpiresAt(),
        shared_notes: selectedNotes.map(({ id, content }) => ({ id, content })),
      });
      if (!result.success || !result.token) {
        setFeedback(result.error || "Could not create a share link.");
        return;
      }

      const params = new URLSearchParams({ token: result.token });
      setGeneratedLink(`${window.location.origin}/share?${params.toString()}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setFeedback("Link copied.");
    } catch (error) {
      console.error("Could not copy the share link:", error);
      setFeedback("Copy was blocked. Select the link above and copy it manually.");
    }
  };

  const emailHref = generatedLink
    ? `mailto:${recipientEmail.trim()}?${new URLSearchParams(
        {
          subject: `DryPad notes shared by ${accountEmail || "a DryPad user"}`,
          body: `Here is a link to the notes shared with you:\n\n${generatedLink}\n\nAccess: ${
            permission === "read" ? "Read only" : "Read and write"
          }`,
        },
      ).toString()}`
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-notes-title"
        className={`flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDark
            ? "border-gray-800 bg-[rgb(24,23,23)] text-white"
            : "border-gray-200 bg-white text-gray-900"
        }`}
      >
        <header
          className={`flex items-center justify-between border-b px-5 py-4 sm:px-7 ${borderColor} ${
            isDark ? "bg-gray-900/60" : "bg-gray-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#0177db]/15 p-2.5 text-[#0177db]">
              <Link2 size={20} />
            </div>
            <div>
              <h2 id="share-notes-title" className="text-xl font-semibold">
                Share your notes
              </h2>
              <p className={`mt-1 text-sm ${mutedText}`}>
                Select notes and choose how others can access them.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-2 transition-colors ${
              isDark
                ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                : "text-gray-500 hover:bg-gray-200 hover:text-gray-900"
            }`}
            aria-label="Close sharing dialog"
          >
            <X size={20} />
          </button>
        </header>

        <div className="grid flex-1 gap-5 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col gap-5">
            <section aria-labelledby="select-notes-title">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h3 id="select-notes-title" className="font-semibold">
                    Choose notes
                  </h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {selectedNotes.length} of {notes.length} selected
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!visibleNotes.length}
                  onClick={() => {
                    invalidateLink();
                    const visibleIds = visibleNotes.map((note) => note.id);
                    setSelectedIds((currentIds) =>
                      allVisibleSelected
                        ? currentIds.filter((id) => !visibleIds.includes(id))
                        : [...new Set([...currentIds, ...visibleIds])],
                    );
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#0177db] transition-colors hover:bg-[#0177db]/10 disabled:opacity-40"
                >
                  {allVisibleSelected ? "Clear visible" : "Select visible"}
                </button>
              </div>
              <div
                className={`overflow-hidden rounded-xl border ${
                  isDark
                    ? "border-gray-800 bg-gray-900/50"
                    : "border-gray-200 bg-gray-50/50"
                }`}
              >
                <div className={`border-b p-3 ${borderColor}`}>
                  <label
                    htmlFor="share-note-search"
                    className={`flex items-center gap-2 rounded-lg border px-3 ${
                      isDark
                        ? "border-gray-700 bg-gray-900"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <Search size={16} className={mutedText} />
                    <input
                      id="share-note-search"
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Find a note..."
                      className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-gray-500"
                    />
                  </label>
                </div>
                <div className="max-h-64 overflow-y-auto p-2">
                  {visibleNotes.length ? (
                    visibleNotes.map((note) => {
                      const checked = selectedIds.includes(note.id);
                      return (
                        <label
                          key={note.id}
                          className={`mb-1 flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors last:mb-0 ${
                            checked
                              ? "border-[#0177db]/50 bg-[#0177db]/10"
                              : `border-transparent ${
                                  isDark
                                    ? "hover:border-gray-700 hover:bg-gray-800/70"
                                    : "hover:border-gray-200 hover:bg-white"
                                }`
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleNote(note.id)}
                            aria-label={`Select ${note.title?.trim() || "Untitled note"}`}
                            className="h-4 w-4 shrink-0 accent-[#0177db]"
                          />
                          <div
                            className={`rounded-md p-2 ${
                              checked
                                ? "bg-[#0177db]/15 text-[#0177db]"
                                : `${isDark ? "bg-gray-800" : "bg-gray-200"} ${mutedText}`
                            }`}
                          >
                            <FileText size={16} />
                          </div>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {note.title?.trim() || "Untitled note"}
                            </span>
                            <span className={`mt-0.5 block text-xs ${mutedText}`}>
                              {note.date || "No date"}
                            </span>
                          </span>
                          {checked && (
                            <Check size={16} className="shrink-0 text-[#0177db]" />
                          )}
                        </label>
                      );
                    })
                  ) : (
                    <p className={`p-5 text-center text-sm ${mutedText}`}>
                      {notes.length
                        ? "No notes match your search."
                        : "You don’t have any notes to share yet."}
                    </p>
                  )}
                </div>
              </div>
              <p className={`mt-2 text-xs ${mutedText}`}>
                Only active notes are listed. Deleted notes can’t be shared.
              </p>
            </section>

            <fieldset
              className={`rounded-xl border p-4 ${borderColor} ${
                isDark ? "bg-gray-900/40" : "bg-gray-50"
              }`}
            >
              <legend className="px-1 font-semibold">Access permission</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    value: "read",
                    title: "Read only",
                    description: "Recipients can view, but not change notes.",
                  },
                  {
                    value: "write",
                    title: "Read and write",
                    description: "Recipients can view and edit the shared copies.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                      permission === option.value
                        ? "border-[#0177db] bg-[#0177db]/10"
                        : borderColor
                    }`}
                  >
                    <input
                      type="radio"
                      name="share-permission"
                      value={option.value}
                      checked={permission === option.value}
                      onChange={() => {
                        invalidateLink();
                        setPermission(option.value);
                      }}
                      className="mt-1 accent-[#0177db]"
                    />
                    <span>
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <ShieldCheck size={16} className="text-[#0177db]" />
                        {option.title}
                      </span>
                      <span className={`mt-1 block text-xs leading-5 ${mutedText}`}>
                        {option.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="flex flex-col gap-5">
            <section>
              <label
                htmlFor="share-expiration"
                className="mb-3 flex items-center gap-2 font-semibold"
              >
                <Clock3 size={17} className="text-[#0177db]" />
                Access duration
              </label>
              <select
                id="share-expiration"
                value={expiration}
                onChange={(event) => {
                  invalidateLink();
                  setExpiration(event.target.value);
                }}
                className={inputStyle}
              >
                {EXPIRATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {expiration === "custom" && (
                <div className="mt-3">
                  <label
                    htmlFor="custom-share-expiration"
                    className={`mb-1.5 block text-sm ${mutedText}`}
                  >
                    Link expires at
                  </label>
                  <input
                    id="custom-share-expiration"
                    type="datetime-local"
                    min={minDateTime}
                    value={customExpiration}
                    onChange={(event) => {
                      invalidateLink();
                      setNow(new Date());
                      setCustomExpiration(event.target.value);
                    }}
                    className={inputStyle}
                  />
                  {customExpiration && !isCustomExpirationValid && (
                    <p className="mt-1 text-xs text-red-400">
                      Choose a future date and time.
                    </p>
                  )}
                </div>
              )}
            </section>

            <section
              className={`rounded-xl border p-4 ${borderColor} ${
                isDark ? "bg-gray-900/40" : "bg-gray-50"
              }`}
            >
              <h3 className="mb-1 font-semibold">Send by email</h3>
              <p className={`mb-4 text-xs leading-5 ${mutedText}`}>
                Prepare an email with your generated link.
              </p>
              <label
                htmlFor="share-from-email"
                className={`mb-1.5 block text-xs font-medium ${mutedText}`}
              >
                From your account
              </label>
              <input
                id="share-from-email"
                type="email"
                value={accountEmail}
                readOnly
                placeholder="Account email unavailable"
                className={`${inputStyle} mb-3 cursor-not-allowed opacity-70`}
              />
              <label
                htmlFor="share-to-email"
                className={`mb-1.5 block text-xs font-medium ${mutedText}`}
              >
                Recipient email
              </label>
              <input
                id="share-to-email"
                type="email"
                value={recipientEmail}
                onChange={(event) => setRecipientEmail(event.target.value)}
                placeholder="name@example.com"
                className={inputStyle}
              />
              {recipientEmail && !isRecipientEmailValid && (
                <p className="mt-1.5 text-xs text-red-400">
                  Enter a valid email address.
                </p>
              )}
              <p className={`mt-2 text-xs leading-5 ${mutedText}`}>
                Your signed-in email is shown as the sharing account. Your email
                app will determine the sender address.
              </p>
            </section>

            <button
              type="button"
              onClick={handleGenerateLink}
              disabled={
                isGenerating ||
                selectedNotes.length === 0 ||
                !isCustomExpirationValid ||
                (expiration === "custom" && !customExpiration)
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-[#0177db] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0068c4] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Link2 size={17} />
              {isGenerating ? "Creating secure link..." : "Generate share link"}
            </button>
          </div>

          {generatedLink && (
            <section
              className={`rounded-xl border p-4 lg:col-span-2 ${
                isDark
                  ? "border-[#0177db]/30 bg-[#0177db]/5"
                  : "border-blue-200 bg-blue-50"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Share link ready</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {selectedNotes.length} note{selectedNotes.length === 1 ? "" : "s"} ·{" "}
                    {permission === "read" ? "Read only" : "Read and write"}
                  </p>
                </div>
                <span className="rounded-full bg-[#0177db]/15 px-2.5 py-1 text-xs font-medium text-[#0177db]">
                  Link generated
                </span>
              </div>
              <label
                htmlFor="generated-share-link"
                className="mb-2 block text-sm font-medium"
              >
                Copy and share this link
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="generated-share-link"
                  type="text"
                  readOnly
                  value={generatedLink}
                  onFocus={(event) => event.target.select()}
                  className={inputStyle}
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`flex shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${borderColor} hover:bg-gray-800`}
                >
                  <Copy size={16} />
                  Copy link
                </button>
                <button
                  type="button"
                  disabled={!isRecipientEmailValid}
                  onClick={() => {
                    window.location.href = emailHref;
                  }}
                  className={`flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium ${
                    isRecipientEmailValid
                      ? "bg-[#0177db] text-white hover:bg-[#0068c4]"
                      : "cursor-not-allowed bg-gray-800 text-gray-500 opacity-60"
                  }`}
                >
                  <Mail size={16} />
                  Send email
                </button>
              </div>
              {feedback && (
                <p className={`mt-2 text-sm ${mutedText}`} role="status">
                  {feedback}
                </p>
              )}
              <p
                className={`mt-3 rounded-lg border border-[#0177db]/20 bg-[#0177db]/5 px-3 py-2 text-xs leading-5 ${
                  isDark ? "text-blue-200" : "text-blue-800"
                }`}
              >
                Anyone with this link can access the selected notes using the
                permission and expiration settings above. “Send email” opens
                your email app with the link.
              </p>
            </section>
          )}
        </div>
      </section>
    </div>
  );
}
