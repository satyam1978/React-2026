import { Edit2, RefreshCw, Star, Trash2 } from "lucide-react";
import { secureDecrypt } from "../../../utils/helpers";

export default function NoteCard({
  activeNoteId,
  handleOpenForm,
  handlePermanentDelete,
  handleRestore,
  handleSoftDelete,
  handleToggleImportant,
  note,
  pin,
  setActiveNoteId,
  view,
}) {
  return (
    <div
      onClick={() => view !== "trash" && setActiveNoteId(note.id)}
      className={`relative group h-[220px] overflow-hidden rounded-2xl border border-black/10 p-5 cursor-pointer transition-all duration-200 flex flex-col shadow-sm ${activeNoteId === note.id ? "ring-2 ring-pink-500" : "hover:border-pink-400"}`}
      style={{ backgroundColor: note.color, color: "#1f2937" }}
    >
      {note.isImportant && (
        <div className="absolute top-4 right-4 z-10">
          <Star size={16} className="text-yellow-700" fill="currentColor" />
        </div>
      )}
      <h3
        className={`mb-2 line-clamp-2 break-words text-lg font-bold leading-tight ${note.isImportant ? "pr-8" : "pr-2"}`}
      >
        {note.title}
      </h3>
      <p className="line-clamp-5 flex-grow overflow-hidden break-words whitespace-pre-wrap text-[13px] leading-relaxed text-gray-800">
        {secureDecrypt(note.content, note.isEncrypted, pin)}
      </p>
      <span className="text-[11px] font-semibold text-gray-500 mt-4 block pr-28">
        {note.date}
      </span>

      <div className="absolute bottom-4 right-4 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
        {view !== "trash" ? (
          <>
            <button
              onClick={(e) => handleToggleImportant(e, note.id)}
              className="flex h-10 w-10 items-center justify-center bg-white/80 hover:bg-white rounded-xl transition-colors cursor-pointer"
            >
              <Star
                size={14}
                className="text-gray-800"
                fill={note.isImportant ? "currentColor" : "none"}
              />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleOpenForm(note);
              }}
              className="flex h-10 w-10 items-center justify-center bg-white/80 hover:bg-white rounded-xl transition-colors cursor-pointer"
            >
              <Edit2 size={14} className="text-gray-800" />
            </button>
            <button
              onClick={(e) => handleSoftDelete(e, note.id)}
              className="flex h-10 w-10 items-center justify-center bg-white/80 hover:bg-white rounded-xl transition-colors text-red-600 cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={(e) => handleRestore(e, note.id)}
              className="flex h-10 w-10 items-center justify-center bg-white/80 hover:bg-white rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className="text-green-700" />
            </button>
            <button
              onClick={(e) => handlePermanentDelete(e, note.id)}
              className="flex h-10 w-10 items-center justify-center bg-white/80 hover:bg-white rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 size={14} className="text-red-600" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
