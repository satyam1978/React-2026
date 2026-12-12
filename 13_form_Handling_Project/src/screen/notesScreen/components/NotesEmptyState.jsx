import { Ghost, SearchX } from "lucide-react";

export default function NotesEmptyState({
  isDark,
  searchQuery,
  themeClasses,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center h-[50vh] ${themeClasses.textSecondary} text-center px-4 animate-in fade-in zoom-in duration-500`}
    >
      {searchQuery ? (
        <>
          <div
            className={`p-6 rounded-full mb-5 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
          >
            <SearchX
              size={48}
              strokeWidth={1.5}
              className="text-pink-400 opacity-75"
            />
          </div>
          <h3 className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}>
            No matches found
          </h3>
          <p className="text-sm">
            We couldn't find any notes matching "{searchQuery}".
          </p>
        </>
      ) : (
        <>
          <div
            className={`p-6 rounded-full mb-5 transform -rotate-6 transition-transform hover:rotate-0 duration-300 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
          >
            <Ghost
              size={48}
              strokeWidth={1.5}
              className="text-pink-400 opacity-75"
            />
          </div>
          <h3 className={`text-xl font-bold mb-1 ${themeClasses.textPrimary}`}>
            Your notes start here
          </h3>
          <p className="text-sm">
            Capture a thought, a plan, or an idea you want to keep.
            <br />
            Tap the <strong className="text-pink-300">+</strong> button to start.
          </p>
        </>
      )}
    </div>
  );
}
