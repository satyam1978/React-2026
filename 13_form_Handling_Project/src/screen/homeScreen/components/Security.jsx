import {
  Briefcase,
  Building2,
  FileCode,
  KeyRound,
  LockKeyhole,
  ShieldAlert,
  Stethoscope,
  Timer,
} from "lucide-react";
import React from "react";

export default function Security({ isDark }) {
  return (
    <>
      {/* Security Architecture */}
      <section
        id="security"
        className={`py-20 border-t ${
          isDark ? "bg-[#0E1018] border-[#2B2E3A]" : "bg-white border-[#E8E2D5]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0177db] mb-2 block">
              Data Sovereignty
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif">
              Security Built From the Ground Up
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 text-sm sm:text-base">
              Unlike traditional note apps that index your content for ads and
              machine learning, DryPad isolates your thoughts at the device
              level.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              className={`p-6 rounded-3xl border ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-[#FAF8F5] border-[#E8E2D5]"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-[#0177db] flex items-center justify-center mb-6">
                <LockKeyhole size={22} />
              </div>
              <h3 className="text-lg font-bold font-serif mb-2">
                Zero-Knowledge
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Your encryption keys stay on your local device. Not even the
                team behind DryPad can read your stored notes.
              </p>
            </div>

            <div
              className={`p-6 rounded-3xl border ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-[#FAF8F5] border-[#E8E2D5]"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-6">
                <KeyRound size={22} />
              </div>
              <h3 className="text-lg font-bold font-serif mb-2">
                PIN Scrambler
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Set a local device PIN to scramble notes in local browser
                storage, protecting data if physical access is lost.
              </p>
            </div>

            <div
              className={`p-6 rounded-3xl border ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-[#FAF8F5] border-[#E8E2D5]"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-6">
                <Timer size={22} />
              </div>
              <h3 className="text-lg font-bold font-serif mb-2">
                Time Erasers
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Configure self-destruct timers for shared entries. Once the
                clock runs out, the note vanishes for all recipients.
              </p>
            </div>

            <div
              className={`p-6 rounded-3xl border ${
                isDark
                  ? "bg-[#1B1E29] border-[#2B2E3A]"
                  : "bg-[#FAF8F5] border-[#E8E2D5]"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-6">
                <ShieldAlert size={22} />
              </div>
              <h3 className="text-lg font-bold font-serif mb-2">
                2FA &amp; Auto-Lock
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Two-factor authentication protects account access, while
                automatic 30-second inactivity locking and tab-close protection
                secure idle screens.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Use Cases */}
      <section
        id="solutions"
        className={`py-20 border-t ${
          isDark
            ? "bg-[#1B1E29] border-[#2B2E3A]"
            : "bg-[#FAF8F5] border-[#E8E2D5]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0177db] mb-2 block">
              Industry Solutions
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif">
              Tailored for High-Consequence Sectors
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 text-sm sm:text-base">
              Discover how regulated teams and privacy-conscious professionals
              use DryPad daily.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div
              className={`p-8 rounded-3xl border ${
                isDark
                  ? "bg-[#0E1018] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="p-3 rounded-2xl bg-blue-500/10 text-[#0177db]">
                  <Building2 size={22} />
                </span>
                <h3 className="text-xl font-bold font-serif">
                  Legal &amp; Compliance
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Attorney-client privilege requires untamperable documentation.
                Legal teams use DryPad to draft sensitive litigation strategies
                and share read-only case notes with self-destruct deadlines.
              </p>
            </div>

            <div
              className={`p-8 rounded-3xl border ${
                isDark
                  ? "bg-[#0E1018] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <Stethoscope size={22} />
                </span>
                <h3 className="text-xl font-bold font-serif">
                  Healthcare &amp; Clinical Notes
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Medical practitioners store patient consultation summaries using
                local PIN device locks, ensuring compliance with strict HIPAA
                privacy rules while maintaining instant retrieval.
              </p>
            </div>

            <div
              className={`p-8 rounded-3xl border ${
                isDark
                  ? "bg-[#0E1018] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
                  <FileCode size={22} />
                </span>
                <h3 className="text-xl font-bold font-serif">
                  Software &amp; DevOps Engineers
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Developers paste API secrets, server credentials, and
                architectural diagrams without fear of unencrypted cloud
                scraping or accidental public indexing.
              </p>
            </div>

            <div
              className={`p-8 rounded-3xl border ${
                isDark
                  ? "bg-[#0E1018] border-[#2B2E3A]"
                  : "bg-white border-[#E8E2D5]"
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="p-3 rounded-2xl bg-purple-500/10 text-purple-500">
                  <Briefcase size={22} />
                </span>
                <h3 className="text-xl font-bold font-serif">
                  Executive &amp; Board Communications
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                C-suite leaders prepare M&amp;A proposals and strategic board
                decks with two-factor login protection and granular view
                permissions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
