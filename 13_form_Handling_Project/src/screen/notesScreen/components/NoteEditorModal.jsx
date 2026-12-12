import { Star, X } from "lucide-react";

export default function NoteEditorModal({
  content,
  currentNoteId,
  handleCloseForm,
  handleSaveNote,
  isDark,
  isImportant,
  setContent,
  setIsImportant,
  setTitle,
  selectedColor,
  showForm,
  themeClasses,
  title,
}) {
  if (!showForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] w-full items-center justify-center bg-black/80 backdrop-blur-sm">
      <div
        className={`${isDark ? "bg-gray-950 border-pink-500/20" : "bg-white"} h-full w-full max-w-none overflow-hidden border-0 shadow-2xl flex flex-col`}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-4 sm:px-8 ${isDark ? "border-pink-500/15" : "border-gray-100"}`}
        >
          <h2 className={`text-base font-bold ${themeClasses.textPrimary}`}>
            {currentNoteId ? "Edit Note" : "Create Note"}
          </h2>
          <button
            type="button"
            onClick={handleCloseForm}
            aria-label="Close note editor"
            className={`${themeClasses.textSecondary} cursor-pointer rounded-lg p-2 transition hover:bg-pink-500/10 hover:text-pink-300`}
          >
            <X size={20} />
          </button>
        </div>
        <form
          onSubmit={handleSaveNote}
          className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5 py-6 sm:px-10 sm:py-8 lg:px-16"
          style={{ backgroundColor: selectedColor }}
        >
          <input
            autoFocus
            className="mb-5 w-full bg-transparent text-2xl font-bold text-gray-900 outline-none placeholder-gray-500 sm:text-3xl"
            type="text"
            placeholder="Note Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Start typing..."
            className="min-h-[40vh] w-full flex-1 resize-none bg-transparent text-base text-gray-800 outline-none placeholder-gray-500"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          ></textarea>
          <div className="sticky bottom-0 mt-5 flex items-center justify-between border-t border-black/10 bg-inherit pt-4">
            <button
              type="button"
              onClick={() => setIsImportant(!isImportant)}
              className={`rounded-lg p-2.5 transition-colors cursor-pointer ${isImportant ? "bg-yellow-400 text-yellow-900" : "bg-pink-500/10 text-pink-700 hover:bg-pink-500/20"}`}
            >
              <Star size={18} fill={isImportant ? "currentColor" : "none"} />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg border border-black/10 bg-white/50 px-4 py-2.5 text-sm font-medium text-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-pink-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pink-700 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
