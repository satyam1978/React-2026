import { Archive, BookOpenCheck, Home, Plus, Settings, Star } from "lucide-react";
import { THEME_COLORS } from "../../../utils/helpers";

export default function NotesSidebar({
  handleOpenForm,
  handleColorChange,
  isSidebarOpen,
  setShowSettings,
  setView,
  selectedColor,
  themeClasses,
  view,
}) {
  const navClass = (active) => [
    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition md:w-11 md:justify-center md:px-0",
    active ? "bg-pink-500/15 text-pink-200" : "text-gray-400 hover:bg-pink-500/10 hover:text-pink-100",
  ].join(" ");

  return (
    <aside
      className={`absolute left-0 top-0 z-40 flex h-full w-72 min-w-72 flex-col border-r py-5 shadow-2xl transition-transform duration-300 ease-in-out md:relative md:w-24 md:min-w-24 md:items-center md:shadow-none ${themeClasses.sidebar} ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      aria-label="Notes navigation"
    >
      <div className="mb-7 flex w-full items-center gap-3 px-5 md:justify-center md:px-1">
        <h2 className={` font-black tracking-tight text-[17px] md:text-center ${themeClasses.textPrimary}`}>
          DryPad<span className="ml-0.5 text-2xl leading-none text-pink-400">.</span>
        </h2>
      </div>

      <div className="px-4 md:px-0">
        <button
          type="button"
          onClick={() => handleOpenForm()}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-pink-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-700 md:h-11 md:w-11 md:min-h-0 md:px-0"
          title="Create note"
        >
          <Plus size={20} strokeWidth={2.5} />
          <span className="md:hidden">New note</span>
        </button>
      </div>

      <nav className="mt-6 flex w-full flex-col gap-1 px-4 md:items-center md:px-0" aria-label="Note folders">
        <button type="button" onClick={() => setView("active")} className={navClass(view === "active")} title="All notes">
          <Home size={19} /><span className="md:hidden">All notes</span>
        </button>
        <button type="button" onClick={() => setView("important")} className={navClass(view === "important")} title="Important notes">
          <Star size={19} fill={view === "important" ? "currentColor" : "none"} /><span className="md:hidden">Important</span>
        </button>
        <button type="button" onClick={() => setView("trash")} className={navClass(view === "trash")} title="Trash">
          <Archive size={19} /><span className="md:hidden">Trash</span>
        </button>
      </nav>

      <div className="mt-7 border-t border-white/[0.08] px-5 pt-5 md:border-0 md:px-0 md:pt-0">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500 md:text-center">Note color</p>
        <div className="flex items-center gap-3 md:flex-col md:gap-3">
          {THEME_COLORS.map((theme) => (
            <button
              key={theme.name}
              type="button"
              onClick={() => handleColorChange(theme.code)}
              aria-label={`${theme.name} note color`}
              title={`${theme.name} note color`}
              className={`h-7 w-7 shrink-0 rounded-full border border-black/15 transition hover:scale-110 ${selectedColor === theme.code ? "ring-2 ring-pink-400 ring-offset-2 ring-offset-gray-900" : ""}`}
              style={{ backgroundColor: theme.code }}
            />
          ))}
        </div>
      </div>

      <div className="flex-1" />
      <div className="w-full px-4 md:flex md:justify-center md:px-0">
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-gray-400 transition hover:bg-gray-800 hover:text-white md:w-11 md:justify-center md:px-0"
          title="Settings"
        >
          <Settings size={19} /><span className="md:hidden">Settings</span>
        </button>
      </div>
    </aside>
  );
}
