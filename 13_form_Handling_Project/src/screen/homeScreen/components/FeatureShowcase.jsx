import {
  CheckCircle2,
  FileText,
  LockIcon,
  Share2,
  Sparkles,
  Timer,
} from "lucide-react";
import React, { useState } from "react";

export default function FeatureShowcase({ isDark }) {
  const [activeFeatureTab, setActiveFeatureTab] = useState("security");

  return (
    <section
      id="features"
      className={`py-20 border-t ${
        isDark ? "bg-[#0E1018] border-[#2B2E3A]" : "bg-white border-[#E8E2D5]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0177db] mb-2 block">
            Core Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif">
            Engineered for Absolute Sovereignty
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-3 text-sm sm:text-base">
            Every feature in DryPad is designed to keep your personal diary and
            workplace documentation safe, private, and actionable.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-10 overflow-x-auto pb-2">
          <div
            className={`p-1.5 rounded-full border flex gap-2 ${
              isDark
                ? "bg-[#1B1E29] border-[#2B2E3A]"
                : "bg-[#FAF8F5] border-[#E8E2D5]"
            }`}
          >
            {[
              {
                id: "security",
                label: "Security & Encryption",
                icon: LockIcon,
              },
              { id: "ai", label: "Ask Note AI", icon: Sparkles },
              {
                id: "collaboration",
                label: "Smart Collaboration",
                icon: Share2,
              },
              { id: "media", label: "Files & Reminders", icon: FileText },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeFeatureTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFeatureTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#0177db] text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
                >
                  <TabIcon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Panels */}
        <div
          className={`p-8 lg:p-12 rounded-3xl border ${
            isDark
              ? "bg-[#1B1E29] border-[#2B2E3A]"
              : "bg-[#FAF8F5] border-[#E8E2D5]"
          }`}
        >
          {activeFeatureTab === "security" && (
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="p-3 rounded-2xl bg-blue-500/10 text-[#0177db] inline-block mb-4">
                  <LockIcon size={24} />
                </span>
                <h3 className="text-2xl font-bold font-serif mb-3">
                  Zero-Knowledge Architecture
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                  DryPad encrypts your notes before they leave your browser.
                  With our device PIN scramble feature, even raw database dumps
                  are unreadable without your local hardware key.
                </p>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Client-side AES encryption scrambling
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Mandatory 2FA OTP verification
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Automatic 30-second inactivity lock and tab-close protection
                  </li>
                </ul>
              </div>
              <div
                className={`p-6 rounded-2xl border font-mono text-xs ${
                  isDark
                    ? "bg-[#0E1018] border-[#2B2E3A] text-emerald-400"
                    : "bg-white border-[#E8E2D5] text-gray-800"
                }`}
              >
                <div className="text-gray-400 mb-2">
                  // DryPad Local Storage Payload Inspection
                </div>
                <div className="text-purple-400">{"{"}</div>
                <div className="pl-4">
                  <span className="text-blue-400">"id"</span>:{" "}
                  <span className="text-amber-400">"note_98412"</span>,
                </div>
                <div className="pl-4">
                  <span className="text-blue-400">"title"</span>:{" "}
                  <span className="text-emerald-400">
                    "Q4 System Architecture"
                  </span>
                  ,
                </div>
                <div className="pl-4">
                  <span className="text-blue-400">"encrypted_content"</span>:{" "}
                  <span className="text-rose-400">
                    "U2FsdGVkX19G4A/8jL93K...░▒▓█"
                  </span>
                  ,
                </div>
                <div className="pl-4">
                  <span className="text-blue-400">"isEncrypted"</span>:{" "}
                  <span className="text-amber-400">true</span>,
                </div>
                <div className="pl-4">
                  <span className="text-blue-400">"timeEraserSec"</span>:{" "}
                  <span className="text-amber-400">300</span>
                </div>
                <div className="text-purple-400">{"}"}</div>
              </div>
            </div>
          )}

          {activeFeatureTab === "ai" && (
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="p-3 rounded-2xl bg-purple-500/10 text-purple-500 inline-block mb-4">
                  <Sparkles size={24} />
                </span>
                <h3 className="text-2xl font-bold font-serif mb-3">
                  Ask Note AI Assistant
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                  Query your private notes directly inside your browser. Our
                  local context parser allows you to summarize long meeting
                  minutes, extract action items, and find key figures instantly.
                </p>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-purple-500" />{" "}
                    Private context parsing without model training exposure
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-purple-500" />{" "}
                    Automatic action point extraction
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-purple-500" />{" "}
                    Natural language Q&amp;A over encrypted note history
                  </li>
                </ul>
              </div>
              <div
                className={`p-6 rounded-2xl border ${
                  isDark
                    ? "bg-[#0E1018] border-[#2B2E3A]"
                    : "bg-white border-[#E8E2D5]"
                }`}
              >
                <div className="flex items-center gap-2 pb-4 mb-4 border-b text-xs font-semibold text-purple-500">
                  <Sparkles size={16} /> DryPad Assistant Drawer
                </div>
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-800 dark:text-purple-200">
                    <strong>You:</strong> "What are the deadline dates for our
                    security compliance audit?"
                  </div>
                  <div className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 leading-relaxed">
                    <strong>DryPad AI:</strong> Based on your active note{" "}
                    <em>"Q4 Audit Checklist"</em>, the initial SOC2 audit is due
                    on November 15th, and final review is scheduled for December
                    1st.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeFeatureTab === "collaboration" && (
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 inline-block mb-4">
                  <Share2 size={24} />
                </span>
                <h3 className="text-2xl font-bold font-serif mb-3">
                  Granular Share Permissions
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                  Never lose control over shared data. Specify exact read or
                  edit permissions per link, attach password protection, or
                  trigger Time Eraser self-destruct timers.
                </p>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Explicit View-Only or Co-Edit permission levels
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Self-destruct timers for single-read links
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    Instant access revocation anytime
                  </li>
                </ul>
              </div>
              <div
                className={`p-6 rounded-2xl border space-y-4 ${
                  isDark
                    ? "bg-[#0E1018] border-[#2B2E3A]"
                    : "bg-white border-[#E8E2D5]"
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Link Access Settings
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl border">
                  <div>
                    <div className="text-xs font-bold">
                      Collaborator Permission
                    </div>
                    <div className="text-[11px] text-gray-400">
                      Can view but cannot modify content
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                    Read Only
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl border">
                  <div>
                    <div className="text-xs font-bold">
                      Time Eraser Expiration
                    </div>
                    <div className="text-[11px] text-gray-400">
                      Destroys link access after duration
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full bg-amber-500/10 text-amber-600 font-bold">
                    24 Hours
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeFeatureTab === "media" && (
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <span className="p-3 rounded-2xl bg-amber-500/10 text-amber-500 inline-block mb-4">
                  <FileText size={24} />
                </span>
                <h3 className="text-2xl font-bold font-serif mb-3">
                  Multi-Format Files &amp; Reminders
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
                  Paste images directly from your clipboard, attach PDFs or code
                  snippets, and set automated email reminders so you never miss
                  an important milestone.
                </p>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-amber-500" />{" "}
                    Instant image copy-pasting &amp; file attachments
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-amber-500" />{" "}
                    Automated email alerts for dated note reminders
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 size={16} className="text-amber-500" /> Direct
                    email note dispatch via secure SMTP
                  </li>
                </ul>
              </div>
              <div
                className={`p-6 rounded-2xl border space-y-3 ${
                  isDark
                    ? "bg-[#0E1018] border-[#2B2E3A]"
                    : "bg-white border-[#E8E2D5]"
                }`}
              >
                <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
                    <Timer size={16} /> Reminder Scheduled
                  </div>
                  <span>Tomorrow at 09:00 AM</span>
                </div>
                <div className="p-4 rounded-xl border text-xs text-gray-500">
                  <div className="font-bold text-gray-800 dark:text-gray-200 mb-1">
                    Attached Files (2)
                  </div>
                  <div>• system_architecture_diagram.png (2.4 MB)</div>
                  <div>• security_audit_report.pdf (1.1 MB)</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
