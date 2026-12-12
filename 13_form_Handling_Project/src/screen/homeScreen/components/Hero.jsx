import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  LockIcon,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
  Timer,
  Users,
} from "lucide-react";
import React, { useEffect, useState } from "react";

export default function Hero({ onOpenAuth, isDark }) {
  const [selectedPersona, setSelectedPersona] = useState("developers");
  const [heroTimer, setHeroTimer] = useState(45);
  const [heroIsScrambled, setHeroIsScrambled] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroTimer((prev) => (prev > 1 ? prev - 1 : 60));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const personas = {
    developers: {
      label: "Developers",
      icon: Terminal,
      title: "A privacy-first diary that secures every line of code",
      subtext:
        "Keep API keys, environment configs, and architecture drafts off unencrypted cloud servers with client-side scrambling and auto-expiring links.",
    },
    professionals: {
      label: "Professionals",
      icon: Briefcase,
      title: "A privacy-first diary that protects confidential briefs",
      subtext:
        "Share sensitive client proposals, meeting logs, and financial models with granular read or write permissions that expire on your terms.",
    },
    researchers: {
      label: "Researchers",
      icon: GraduationCap,
      title: "A privacy-first diary that powers your knowledge base",
      subtext:
        "Query your private research notes with an integrated AI assistant without exposing your proprietary data corpus to public model training.",
    },
    teams: {
      label: "Teams",
      icon: Users,
      title: "A privacy-first diary that connects your organization",
      subtext:
        "Collaborate safely with two-factor authentication, local device PIN locks, and zero plaintext server logging.",
    },
  };

  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-8 pb-16 lg:pt-14 lg:pb-24">
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Audience Switcher & Copy */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="mb-8">
            <div
              className={`inline-flex flex-wrap items-center p-1.5 rounded-full border shadow-sm gap-1 ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              {Object.keys(personas).map((key) => {
                const P = personas[key];
                const IconComponent = P.icon;
                const active = selectedPersona === key;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedPersona(key)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[#1C2541] text-[#FAF8F5] shadow dark:bg-[#F3EEDF] dark:text-[#0E1018]"
                        : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    <IconComponent size={14} />
                    {P.label}
                  </button>
                );
              })}
            </div>
          </div>

          <h1
            className={`text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] font-serif mb-6 ${
              isDark ? "text-[#F3EEDF]" : "text-[#1C2541]"
            }`}
          >
            {
              personas[selectedPersona].title
                .split("protects")[0]
                .split("secures")[0]
                .split("powers")[0]
                .split("connects")[0]
            }
            <span className="relative inline-block text-[#0177db] underline decoration-[#0177db]/40 underline-offset-8 ">
              {selectedPersona === "developers" && "secures"}
              {selectedPersona === "professionals" && "protects"}
              {selectedPersona === "researchers" && "powers"}
              {selectedPersona === "teams" && "connects"}
            </span>
            {personas[selectedPersona].title.replace(
              /^.*?(secures|protects|powers|connects)/,
              "",
            )}
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-300 max-w-xl mb-8">
            {personas[selectedPersona].subtext} DryPad is built as an all-in-one
            private diary and notes application that delivers client-side data
            protection, automated self-destruct mechanisms, and intelligent note
            querying.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-10 w-full sm:w-auto">
            <button
              onClick={onOpenAuth}
              className="px-8 py-3.5 rounded-full text-sm font-semibold bg-[#0177db] text-white hover:bg-[#24326B] shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Writing Free
              <ArrowRight size={16} />
            </button>

            <a
              href="#playground"
              className={`px-7 py-3.5 rounded-full text-sm font-semibold border transition-all text-center ${
                isDark
                  ? "border-[#2B2E3A] hover:bg-[#1B1E29] text-[#EDE9DC]"
                  : "border-[#E8E2D5] hover:bg-white text-[#1C2541]"
              }`}
            >
              Test Scrambler Live
            </a>
          </div>

          <div
            className={`p-2.5 rounded-2xl border inline-flex whitespace-nowarp flex-wrap items-center gap-2 ${
              isDark
                ? "bg-[#1B1E29]/60 border-[#2B2E3A]"
                : "bg-white/80 border-[#E8E2D5]"
            }`}
          >
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold whitespace-nowrap ">
              <ShieldCheck size={14} /> SOC2 Type II Certified
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold whitespace-nowrap">
              <LockIcon size={14} /> Zero-Knowledge E2EE
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold whitespace-nowrap">
              <Timer size={14} /> Time Eraser Ready
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-semibold whitespace-nowrap">
              <Sparkles size={14} /> GDPR &amp; HIPAA Compliant
            </div>
          </div>
        </div>

        {/* Right Column: Bento Cards */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between h-52 transition-all hover:shadow-md ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                  <Timer size={18} />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                  Auto Eraser
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-amber-500 mb-1">
                  00:{heroTimer < 10 ? `0${heroTimer}` : heroTimer}
                </div>
                <h3 className="text-sm font-bold">Time Eraser</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Notes self-destruct after specified duration.
                </p>
              </div>
            </div>

            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between h-52 transition-all hover:shadow-md ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                  <LockIcon size={18} />
                </span>
                <button
                  onClick={() => setHeroIsScrambled(!heroIsScrambled)}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-gray-50 dark:bg-gray-800 dark:border-gray-700 cursor-pointer"
                >
                  {heroIsScrambled ? "Scrambled" : "Plaintext"}
                </button>
              </div>
              <div>
                <div className="p-2 rounded-xl bg-gray-900 text-gray-200 font-mono text-[10px] break-all mb-2">
                  {heroIsScrambled
                    ? "░▒▓█•◆_SECRET_LOCKED"
                    : "sk_live_9942a0b12f8a"}
                </div>
                <h3 className="text-sm font-bold">Local PIN Lock</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  AES client-side storage scrambling.
                </p>
              </div>
            </div>

            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between h-52 transition-all hover:shadow-md ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                  <Sparkles size={18} />
                </span>
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                  Native AI
                </span>
              </div>
              <div>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-700 dark:text-purple-300 text-[11px] font-medium mb-2 border border-purple-500/20">
                  "Summarize meeting action points"
                </div>
                <h3 className="text-sm font-bold">Ask Note AI</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Query your private documents instantly.
                </p>
              </div>
            </div>

            <div
              className={`p-5 rounded-3xl border flex flex-col justify-between h-52 transition-all hover:shadow-md ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Share2 size={18} />
                </span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Read / Edit
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-2">
                  <CheckCircle2 size={14} /> Granular Link Sharing
                </div>
                <h3 className="text-sm font-bold">Granular Access</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Designate view or edit access per link.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
