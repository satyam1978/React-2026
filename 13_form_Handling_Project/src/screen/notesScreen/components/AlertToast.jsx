export default function AlertToast({ message }) {
  if (!message) return null;

  return (
    <div className="fixed inset-x-4 top-4 sm:top-8 z-[100] flex justify-center animate-in slide-in-from-top-4 fade-in duration-300 pointer-events-none">
      <div className="max-w-full rounded-2xl sm:rounded-full bg-[#18181b] border border-gray-700 text-white px-4 sm:px-6 py-3 shadow-2xl flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm font-medium">
        <div className="w-2 h-2 bg-[#0177db] rounded-full animate-pulse"></div>
        <span className="text-gray-400 font-normal">DryPad says:</span>
        <span className="[overflow-wrap:anywhere]">{message}</span>
      </div>
    </div>
  );
}
