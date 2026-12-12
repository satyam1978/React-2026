import { useEffect, useState } from "react";
import { API_URL } from "../../../utils/helpers";

export default function SharedNotesPage({ token }) {
  const [notes, setNotes] = useState([]);
  const [permission, setPermission] = useState("read");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSharedNotes = async () => {
      if (!token) {
        setError("This share link is invalid or has expired.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get_shared_notes", token }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || "Could not load shared notes.");
        }
        if (active) {
          setNotes(result.notes);
          setPermission(result.permission);
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSharedNotes();
    return () => {
      active = false;
    };
  }, [token]);

  const beginEditing = (note) => {
    setEditingId(note.id);
    setDraftTitle(note.title || "");
    setDraftContent(note.content || "");
    setFeedback("");
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_shared_note",
          token,
          note_id: editingId,
          title: draftTitle,
          content: draftContent,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Could not save this shared note.");
      }
      setNotes(result.notes);
      setEditingId(null);
      setFeedback("Changes saved.");
    } catch (saveError) {
      setFeedback(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[rgb(24,23,23)] px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 border-b border-gray-800 pb-5">
          <a href="/" className="text-xl font-black tracking-tight">
            DryPad<span className="text-[#0177db]">.</span>
          </a>
          <h1 className="mt-5 text-2xl font-bold">Shared notes</h1>
          {!loading && !error && (
            <p className="mt-2 text-sm text-gray-400">
              {permission === "write"
                ? "You can view and edit these shared copies."
                : "Read-only access."}
            </p>
          )}
        </header>

        {loading && <p className="text-gray-400">Loading shared notes...</p>}
        {error && (
          <p role="alert" className="rounded-lg border border-red-900 bg-red-950/40 p-4 text-red-200">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="grid gap-4 sm:grid-cols-2">
            {notes.map((note) => (
              <article
                key={note.id}
                className="rounded-xl border border-gray-800 p-5 text-gray-900 shadow-lg"
                style={{ backgroundColor: note.color || "#fef08a" }}
              >
                {editingId === note.id ? (
                  <form onSubmit={saveEdit} className="flex flex-col gap-3">
                    <input
                      value={draftTitle}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      maxLength={255}
                      aria-label="Note title"
                      className="rounded-md border border-black/20 bg-white/70 px-3 py-2 font-semibold outline-none"
                    />
                    <textarea
                      value={draftContent}
                      onChange={(event) => setDraftContent(event.target.value)}
                      aria-label="Note content"
                      rows={8}
                      className="resize-y rounded-md border border-black/20 bg-white/70 px-3 py-2 text-sm outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        disabled={saving}
                        className="rounded-md border border-black/20 px-3 py-2 text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h2 className="break-words text-lg font-semibold">
                      {note.title?.trim() || "Untitled note"}
                    </h2>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                      {note.content}
                    </p>
                    {permission === "write" && (
                      <button
                        type="button"
                        onClick={() => beginEditing(note)}
                        className="mt-4 rounded-md border border-black/20 px-3 py-2 text-sm font-medium hover:bg-black/5"
                      >
                        Edit note
                      </button>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        )}
        {feedback && (
          <p role="status" className="mt-4 text-sm text-blue-200">
            {feedback}
          </p>
        )}
      </div>
    </main>
  );
}
