import { Menu, Search, Send, BrainCogIcon, Bell, Trash2 } from "lucide-react";

export default function NotesHeader({
  isDark,
  searchQuery,
  setIsSidebarOpen,
  setSearchQuery,
  setView,
  themeClasses,
  view,
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4 flex-1">
          <button
            className={`md:hidden ${themeClasses.textPrimary}`}
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={28} />
          </button>

          {/* Search Section */}
          <div
            className={`flex items-center gap-2 ${themeClasses.inputField} max-w-md bg-transparent`}
          >
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none w-full text-sm"
            />
          </div>
        </div>

        <div className=" border b-gray-100 rounded-4xl">
          {/* AI compainion */}
          <button
            onClick={() => setView("trash")}
            className={`p-2.5 rounded-lg transition border cursor-pointer ${view === "trash" ? " text-red-500 bg-red-50" : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
            title="Assistant"
          >
            <BrainCogIcon size={20} />
          </button>

          {/* Send Notes */}
          <button
            onClick={() => setView("trash")}
            className={`p-2.5 rounded-lg transition border cursor-pointer ${view === "trash" ? " text-red-500 bg-red-50" : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
            title="Share"
          >
            <Send size={20} />
          </button>

          {/* Remainder */}
          <button
            onClick={() => setView("trash")}
            className={`p-2.5 rounded-lg transition border cursor-pointer ${view === "trash" ? "text-red-500 bg-red-50" : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
            title="Remind"
          >
            <Bell size={20} />
          </button>
        </div>

        {/* Trash Button */}
        <button
          onClick={() => setView("trash")}
          className={`p-2.5 rounded-lg transition border cursor-pointer ${view === "trash" ? "border-red-500 text-red-500 bg-red-50" : `${themeClasses.textSecondary} border-transparent hover:border-gray-200 ${isDark ? "hover:text-white" : "hover:text-gray-900"}`}`}
          title="Trash"
        >
          <Trash2 size={20} />
        </button>
      </div>

      <div className="mb-8">
        <h1
          className={`${themeClasses.textPrimary} text-3xl font-bold tracking-tight capitalize`}
        >
          {view === "active"
            ? "Notes"
            : view === "trash"
              ? "Trash"
              : "Important"}
        </h1>
      </div>
    </>
  );
}
