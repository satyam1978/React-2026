import { Check, Copy, Eye, EyeOff, LockIcon, Timer } from "lucide-react";
import React, { useState } from "react";

export default function LivePlayground({ isDark }) {
  const [demoInput, setDemoInput] = useState(
    "Secret API Key: sk_live_98240a1b89ef23",
  );
  const [demoScrambled, setDemoScrambled] = useState(false);
  const [demoTimer, setDemoTimer] = useState(null);
  const [demoTimeLeft, setDemoTimeLeft] = useState(0);
  const [demoCopied, setDemoCopied] = useState(false);

  const scrambleText = (text) => {
    const chars = "█▓▒░#$&*@%!?~";
    return text
      .split("")
      .map((c) =>
        c === " " ? " " : chars[Math.floor(Math.random() * chars.length)],
      )
      .join("");
  };

  const handleStartDemoTimer = (seconds) => {
    setDemoTimeLeft(seconds);
    if (demoTimer) clearInterval(demoTimer);

    const interval = setInterval(() => {
      setDemoTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setDemoInput("[NOTE SELF-DESTRUCTED: ENTRY ERASED]");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setDemoTimer(interval);
  };

  const fallbackCopyText = (text) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
      setDemoCopied(true);
      setTimeout(() => setDemoCopied(false), 2000);
    } catch (err) {
      console.error("Fallback copy failed:", err);
    }
  };

  const handleCopyDemo = () => {
    const textToCopy = demoScrambled ? scrambleText(demoInput) : demoInput;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          setDemoCopied(true);
          setTimeout(() => setDemoCopied(false), 2000);
        })
        .catch(() => {
          fallbackCopyText(textToCopy);
        });
    } else {
      fallbackCopyText(textToCopy);
    }
  };

  return (
    <section
      id="playground"
      className={`py-20 border-t ${
        isDark
          ? "bg-[#1B1E29] border-[#2B2E3A]"
          : "bg-[#FAF8F5] border-[#E8E2D5]"
      }`}
    >
      <div className="max-w-5xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0177db] mb-2 block">
            Interactive Sandbox
          </span>
          <h2 className="text-3xl font-bold font-serif">
            Test Scrambler &amp; Eraser Live
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Type any note below to experience local client-side scrambling and
            self-destruct timers directly inside your browser.
          </p>
        </div>

        <div
          className={`p-6 sm:p-8 rounded-3xl border shadow-xl ${
            isDark
              ? "bg-[#0E1018] border-[#2B2E3A]"
              : "bg-white border-[#E8E2D5]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
              <LockIcon size={14} className="text-[#0177db]" /> Interactive Note
              Buffer
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDemoScrambled(!demoScrambled)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                  demoScrambled
                    ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                }`}
              >
                {demoScrambled ? <EyeOff size={13} /> : <Eye size={13} />}
                {demoScrambled ? "Scrambled" : "Scramble Data"}
              </button>

              <button
                onClick={handleCopyDemo}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 flex items-center gap-1.5 cursor-pointer"
              >
                {demoCopied ? (
                  <Check size={13} className="text-emerald-500" />
                ) : (
                  <Copy size={13} />
                )}
                {demoCopied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <textarea
              value={demoScrambled ? scrambleText(demoInput) : demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
              readOnly={demoScrambled}
              rows={4}
              className={`w-full p-4 rounded-2xl font-mono text-sm border outline-none transition-all ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A] text-gray-200"
                  : "bg-gray-50 border-gray-200 text-gray-900"
              }`}
              placeholder="Type your sensitive note here..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500">
                Trigger Time Eraser:
              </span>
              <button
                onClick={() => handleStartDemoTimer(5)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition cursor-pointer"
              >
                5s Self-Destruct
              </button>
              <button
                onClick={() => handleStartDemoTimer(10)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition cursor-pointer"
              >
                10s Self-Destruct
              </button>
            </div>

            {demoTimeLeft > 0 && (
              <div className="flex items-center gap-2 text-xs font-bold font-mono text-amber-500 animate-pulse">
                <Timer size={14} /> Erasing in {demoTimeLeft}s...
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
