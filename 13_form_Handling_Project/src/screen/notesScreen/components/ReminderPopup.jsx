import { useMemo, useState } from "react";
import { Bell, CalendarPlus, Clock3, Plus, X } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toLocalDateTimeValue(date) {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

function getDefaultReminderTime(preset) {
  const date = new Date();

  if (preset === "hour") {
    date.setHours(date.getHours() + 1);
  } else if (preset === "week") {
    date.setDate(date.getDate() + 7);
    date.setHours(9, 0, 0, 0);
  } else {
    date.setDate(date.getDate() + 1);
    date.setHours(9, 0, 0, 0);
  }

  return toLocalDateTimeValue(date);
}

function toGoogleCalendarUrl(reminder) {
  const start = new Date(reminder.scheduledAt);
  const end = new Date(start.getTime() + 30 * 60_000);
  const formatDate = (date) =>
    date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: reminder.emailSubject,
    dates: `${formatDate(start)}/${formatDate(end)}`,
    details: "Open DryPad to review the note for this reminder.",
  });

  return `https://calendar.google.com/calendar/render?${params}`;
}

function formatReminderDate(dateValue) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateValue));
}

export default function ReminderPopup({
  isOpen,
  onClose,
  notes,
  reminders,
  onSaveReminder,
  onDeleteReminder,
  themeClasses,
  isDark,
}) {
  const availableNotes = useMemo(
    () => notes.filter((note) => !note.isDeleted),
    [notes],
  );
  const [selectedNoteIdState, setSelectedNoteId] = useState("");
  const [preset, setPreset] = useState("tomorrow");
  const [scheduledAt, setScheduledAt] = useState(() =>
    getDefaultReminderTime("tomorrow"),
  );
  const [emailInput, setEmailInput] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const selectedNoteId = availableNotes.some(
    (note) => String(note.id) === String(selectedNoteIdState),
  )
    ? selectedNoteIdState
    : availableNotes[0]
      ? String(availableNotes[0].id)
      : "";

  const selectedNote = availableNotes.find(
    (note) => String(note.id) === String(selectedNoteId),
  );
  const selectedDate = scheduledAt ? new Date(scheduledAt) : null;
  const selectedDay =
    selectedDate && !Number.isNaN(selectedDate.getTime())
      ? new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(
          selectedDate,
        )
      : "";

  if (!isOpen) return null;

  const addRecipients = () => {
    const enteredEmails = emailInput
      .split(/[,\s;]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    if (enteredEmails.length === 0) return;

    const invalidEmail = enteredEmails.find(
      (email) => !EMAIL_PATTERN.test(email),
    );
    if (invalidEmail) {
      setError(`Enter a valid email address: ${invalidEmail}`);
      return;
    }

    setRecipients((currentRecipients) => [
      ...new Set([...currentRecipients, ...enteredEmails]),
    ]);
    setEmailInput("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!selectedNote) {
      setError("Create or select an active note first.");
      return;
    }

    if (recipients.length === 0) {
      setError("Add at least one email recipient.");
      return;
    }

    const reminderDate = new Date(scheduledAt);
    if (!scheduledAt || Number.isNaN(reminderDate.getTime())) {
      setError("Choose a valid reminder date and time.");
      return;
    }

    if (reminderDate <= new Date()) {
      setError("Choose a date and time in the future.");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSaveReminder({
        noteId: selectedNote.id,
        recipients,
        scheduledAt: reminderDate.toISOString(),
      });
      if (!saved) {
        setError("Could not save this reminder. Please try again.");
        return;
      }
      setRecipients([]);
      setEmailInput("");
      setError("");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePresetChange = (event) => {
    const nextPreset = event.target.value;
    setPreset(nextPreset);
    if (nextPreset !== "custom") {
      setScheduledAt(getDefaultReminderTime(nextPreset));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="reminder-title"
        className={`${isDark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"} max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-5 shadow-2xl`}
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <Bell size={20} />
            </div>
            <div>
              <h2
                id="reminder-title"
                className={`font-semibold ${themeClasses.textPrimary}`}
              >
                Note reminder
              </h2>
              <p className={`text-xs ${themeClasses.textSecondary}`}>
                Schedule a note and prepare email recipients.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reminders"
            className={`rounded-lg p-2 ${themeClasses.textSecondary} hover:bg-gray-800`}
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reminder-note"
              className={themeClasses.inputLabel}
            >
              Note
            </label>
            <select
              id="reminder-note"
              value={selectedNoteId}
              onChange={(event) => setSelectedNoteId(event.target.value)}
              className={themeClasses.inputField}
              disabled={availableNotes.length === 0}
            >
              {availableNotes.length === 0 ? (
                <option value="">No active notes available</option>
              ) : (
                availableNotes.map((note) => (
                  <option key={note.id} value={String(note.id)}>
                    {note.title || "Untitled note"}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="reminder-preset"
              className={themeClasses.inputLabel}
            >
              Date and time
            </label>
            <select
              id="reminder-preset"
              value={preset}
              onChange={handlePresetChange}
              className={themeClasses.inputField}
            >
              <option value="hour">In 1 hour</option>
              <option value="tomorrow">Tomorrow at 9:00 AM</option>
              <option value="week">In 1 week at 9:00 AM</option>
              <option value="custom">Choose custom date and time</option>
            </select>
            <div className="mt-2 flex items-center gap-2">
              <input
                aria-label="Custom reminder date and time"
                type="datetime-local"
                min={toLocalDateTimeValue(new Date())}
                value={scheduledAt}
                onChange={(event) => {
                  setPreset("custom");
                  setScheduledAt(event.target.value);
                }}
                className={themeClasses.inputField}
                required
              />
              {selectedDay && (
                <span
                  className={`flex shrink-0 items-center gap-1 text-xs ${themeClasses.textSecondary}`}
                >
                  <Clock3 size={14} />
                  {selectedDay}
                </span>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="reminder-emails"
              className={themeClasses.inputLabel}
            >
              Email recipients
            </label>
            <div className="flex gap-2">
              <input
                id="reminder-emails"
                type="email"
                multiple
                value={emailInput}
                onChange={(event) => setEmailInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addRecipients();
                  }
                }}
                placeholder="Add email addresses"
                className={themeClasses.inputField}
              />
              <button
                type="button"
                onClick={addRecipients}
                aria-label="Add email recipients"
                className="rounded-lg border border-gray-700 px-3 text-gray-300 hover:bg-gray-800"
              >
                <Plus size={18} />
              </button>
            </div>
            {recipients.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2">
                {recipients.map((recipient) => (
                  <li
                    key={recipient}
                    className="flex items-center gap-1 rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-200"
                  >
                    {recipient}
                    <button
                      type="button"
                      onClick={() =>
                        setRecipients((current) =>
                          current.filter((email) => email !== recipient),
                        )
                      }
                      aria-label={`Remove ${recipient}`}
                      className="ml-1 text-gray-400 hover:text-white"
                    >
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className={`mt-2 text-xs ${themeClasses.textSecondary}`}>
              Separate addresses with Enter, commas, or semicolons.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className={themeClasses.primaryBtn}
          >
            {isSaving ? "Saving reminder..." : "Set reminder"}
          </button>
        </form>

        <div className="mt-5 border-t border-gray-800 pt-4">
          <h3
            className={`mb-3 text-sm font-semibold ${themeClasses.textPrimary}`}
          >
            Scheduled reminders
          </h3>
          {reminders.length === 0 ? (
            <p className={`text-xs ${themeClasses.textSecondary}`}>
              Your scheduled reminders will appear here.
            </p>
          ) : (
            <ul className="space-y-3">
              {reminders
                .slice()
                .sort(
                  (first, second) =>
                    new Date(first.scheduledAt) - new Date(second.scheduledAt),
                )
                .map((reminder) => (
                  <li
                    key={reminder.id}
                    className="rounded-xl border border-gray-800 bg-gray-950/50 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-medium ${themeClasses.textPrimary}`}
                        >
                          {reminder.noteTitle}
                        </p>
                        <p className={`mt-1 text-xs ${themeClasses.textSecondary}`}>
                          {formatReminderDate(reminder.scheduledAt)}
                        </p>
                        <p
                          className={`mt-2 text-xs ${
                            reminder.emailStatus === "failed"
                              ? "text-red-400"
                              : reminder.emailStatus === "sent"
                                ? "text-emerald-400"
                                : "text-blue-400"
                          }`}
                        >
                          {{
                            scheduled: "Email scheduled",
                            sending: "Sending email...",
                            sent: "Email sent",
                            failed: "Email delivery failed",
                            "local-only": "Saved locally; email is disabled",
                          }[reminder.emailStatus] || reminder.emailStatus}
                        </p>
                        {reminder.recipients?.length > 0 && (
                          <p
                            className={`mt-1 break-words text-xs ${themeClasses.textSecondary}`}
                          >
                            To: {reminder.recipients.join(", ")}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(reminder.id)}
                        className="text-xs text-gray-400 hover:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                    <a
                      href={toGoogleCalendarUrl(reminder)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      <CalendarPlus size={14} />
                      Add to Google Calendar
                    </a>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
