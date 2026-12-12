import React from "react";
import { ArrowRight, BookOpenCheck, LockKeyhole } from "lucide-react";

export default function HomeScreen({ onOpenAuth = () => {}, onNavigate = () => {} }) {
  return (
    <main className="flex min-h-screen flex-col bg-[#181717] px-5 pb-8 pt-6 font-sans text-[#F3F4F6] sm:px-8 sm:pt-8">
      <header className="mx-auto flex w-full max-w-md items-center gap-3 sm:max-w-lg">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0177db]/15 text-[#55aaff]">
          <BookOpenCheck size={23} strokeWidth={2.1} />
        </span>
        <div>
          <p className="text-lg font-bold tracking-tight">DryPad</p>
          <p className="text-xs text-gray-500">Notes, made simpler</p>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10 sm:max-w-lg">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#202020] text-[#55aaff]">
          <LockKeyhole size={25} strokeWidth={1.8} />
        </div>
        <p className="text-sm font-semibold text-[#80bdff]">Your personal workspace</p>
        <h1 className="mt-3 text-[2.6rem] font-bold leading-[1.08] tracking-tight sm:text-5xl">
          Make room for
          <span className="block text-[#55aaff]">what matters.</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-gray-400">
          Keep your notes, plans, and ideas together in one calm, easy-to-use place.
        </p>

        <div className="mt-9 space-y-3">
          <button
            onClick={onOpenAuth}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#0177db] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/20 transition hover:bg-[#1688e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Sign in <ArrowRight size={17} />
          </button>
          <button
            onClick={() => onNavigate("/register")}
            className="flex min-h-[52px] w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-gray-100 transition hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Create account
          </button>
        </div>
        <p className="mt-5 text-center text-xs text-gray-500">
          Your notes stay organized and ready when you need them.
        </p>
      </section>

    </main>
  );
}
