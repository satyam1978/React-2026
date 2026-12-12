import { useState } from "react";
import { Menu, Search, Send, BrainCogIcon, Bell } from "lucide-react";

export default function NotesHeader({
  isDark,
  searchQuery,
  setIsSidebarOpen,
  setSearchQuery,
  themeClasses,
  view,
  onOpenAssistant,
  onOpenShare,
  onOpenReminders,
}) {
  const [activeControl, setActiveControl] = useState(null);
  const controlClass = (control) => [
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/60 sm:h-10 sm:w-10",
    activeControl === control
      ? "bg-pink-500/15 text-pink-300"
      : isDark ? "text-gray-400 hover:bg-pink-500/10 hover:text-pink-200" : "text-gray-500 hover:bg-pink-50 hover:text-pink-700",
  ].join(" ");

  return (
    <>
      <div className="mb-6 space-y-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-700 text-gray-200 md:hidden ${isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open notes menu"
          >
            <Menu size={22} />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <label className="flex h-10 min-w-0 flex-1 basis-0 items-center gap-2 rounded-xl border border-gray-700 bg-gray-800 px-2 focus-within:border-pink-400 focus-within:ring-1 focus-within:ring-pink-400/40 sm:gap-2.5 sm:px-3">
              <Search size={17} className="shrink-0 text-gray-400" />
              <input
                type="search"
                placeholder="Search your notes"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
              />
            </label>
            <div className="flex shrink-0 items-center gap-0.5 rounded-xl border border-white/[0.08] bg-gray-900/60 p-1">
              <button type="button" onClick={() => { setActiveControl("assistant"); onOpenAssistant(); }} className={controlClass("assistant")} title="Assistant" aria-label="Open assistant">
                <BrainCogIcon size={19} />
              </button>
              <button type="button" onClick={() => { setActiveControl("share"); onOpenShare(); }} className={controlClass("share")} title="Share notes" aria-label="Share notes">
                <Send size={18} />
              </button>
              <button type="button" onClick={() => { setActiveControl("reminder"); onOpenReminders(); }} className={controlClass("reminder")} title="Reminders" aria-label="Open reminders">
                <Bell size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-pink-300/70">Your workspace</p>
          <h1 className={`${themeClasses.textPrimary} text-2xl font-bold tracking-tight capitalize sm:text-3xl`}>
            {view === "active" ? "Notes" : view === "trash" ? "Trash" : "Important"}
          </h1>
        </div>
        <span className="mb-1 hidden text-xs text-gray-500 sm:inline">{view === "trash" ? "Deleted notes" : view === "important" ? "Saved for later" : "All your thoughts in one place"}</span>
      </div>
    </>
  );
}
