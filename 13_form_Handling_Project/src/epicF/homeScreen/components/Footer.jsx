import { ChevronDown, ShieldCheck } from "lucide-react";
import React, { useState } from "react";
import RouteLink from "../../../shared/components/RouteLink";

export default function Footer({ onOpenAuth, onNavigate, isDark }) {
  const [openFaq, setOpenFaq] = useState(null);

  const faqData = [
    {
      q: "How does client-side scrambling work?",
      a: "When you enable a local device PIN, DryPad applies AES encryption scrambling to your notes before storing them in browser local storage or IndexedDB. Without your PIN, stored text appears as scrambled noise.",
    },
    {
      q: "What happens when a Time Eraser link expires?",
      a: "Once the designated timer lapses, access to the share link is permanently disabled. The link cannot be reopened by recipients or third parties.",
    },
    {
      q: "Does DryPad train AI models on my private notes?",
      a: 'No. The "Ask Note AI" contextual assistant operates strictly on active local note buffers. Your private documents are never logged or fed into public LLM training datasets.',
    },
    {
      q: "Can I use DryPad without an account?",
      a: "Yes. DryPad offers local client-side offline storage for quick drafts without registration. For multi-device syncing, 2FA protection, and share link management, a free account can be created.",
    },
  ];

  return (
    <>
      {/* FAQ Accordion */}
      <section
        id="faq"
        className={`py-20 border-t ${
          isDark ? "bg-[#0E1018] border-[#2B2E3A]" : "bg-white border-[#E8E2D5]"
        }`}
      >
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0177db] mb-2 block">
              Clear Answers
            </span>
            <h2 className="text-3xl font-bold font-serif">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqData.map((faq, index) => (
              <div
                key={index}
                className={`rounded-2xl border transition-all ${
                  isDark
                    ? "bg-[#1B1E29] border-[#2B2E3A]"
                    : "bg-[#FAF8F5] border-[#E8E2D5]"
                }`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-6 text-left font-bold font-serif text-base flex justify-between items-center gap-4 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={18}
                    className={`transition-transform ${
                      openFaq === index
                        ? "rotate-180 text-[#0177db]"
                        : "text-gray-400"
                    }`}
                  />
                </button>

                {openFaq === index && (
                  <div className="px-6 pb-6 text-xs sm:text-sm text-gray-500 dark:text-gray-300 leading-relaxed border-t pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div
          className={`p-10 sm:p-16 rounded-3xl border text-center relative overflow-hidden ${
            isDark
              ? "bg-[#1B1E29] border-[#2B2E3A]"
              : "bg-[#1C2541] text-[#FAF8F5]"
          }`}
        >
          <span className="p-1  inline-block mb-1">
            <img src="../vite.svg" alt="logo" className="w-11 h-11"/>
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold font-serif mb-4 text-white">
            Ready for True Note Privacy?
          </h2>
          <p className="text-gray-300 max-w-xl mx-auto text-sm sm:text-base mb-8">
            Join 50+ privacy-conscious beta testers taking back control of their
            digital diary and workplace documentation.
          </p>
          <button
            onClick={onOpenAuth}
            className="px-8 py-4 rounded-full text-sm font-semibold bg-[#0177db] text-white hover:bg-[#24326B] shadow-lg hover:shadow-xl transition-all cursor-pointer"
          >
            Start Writing Free
          </button>
        </div>
      </section>

      {/* Enterprise Footer */}
      <footer
        className={`py-12 border-t transition-colors ${
          isDark
            ? "bg-[#0E1018] border-[#2B2E3A]"
            : "bg-[#FAF8F5] border-[#E8E2D5]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2">
              <a href="#" className="flex items-center gap-1 mb-4">
                <span className="w-8 h-8 rounded-xl flex items-center justify-center ">
                  <img src="./vite.svg" alt="logo" />
                </span>
                <span className="text-xl font-bold font-serif">
                  DryPad
                  <span className="text-[#0177db]">.</span>
                </span>
              </a>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs leading-relaxed mb-4">
                A private digital diary and secure note-taking platform —
                written by you, encrypted for you, shared only when you say so.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                System Operational • 50+ Active Beta Testers
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">
                Product
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
                <li>
                  <a href="#features" className="hover:underline">
                    Client Scrambler
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:underline">
                    Time Eraser
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:underline">
                    Ask Note AI
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:underline">
                    2FA Protection
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">
                Company
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
                <li>
                  <a href="#security" className="hover:underline">
                    Security
                  </a>
                </li>
                <li>
                  <a href="#solutions" className="hover:underline">
                    Use Cases
                  </a>
                </li>
                <li>
                  <RouteLink
                    to="/support"
                    onNavigate={onNavigate}
                    className="hover:underline"
                  >
                    Support
                  </RouteLink>
                </li>
                <li>
                  <a
                    href="mailto:satyamtripathipm@gmail.com"
                    className="hover:underline"
                  >
                    Founder Contact
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:underline">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-4">
                Legal
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
                <li>
                  <RouteLink
                    to="/privacy-policy"
                    onNavigate={onNavigate}
                    className="hover:underline"
                  >
                    Privacy Policy
                  </RouteLink>
                </li>
                <li>
                  <RouteLink
                    to="/terms-and-conditions"
                    onNavigate={onNavigate}
                    className="hover:underline"
                  >
                    Terms &amp; Conditions
                  </RouteLink>
                </li>
                <li>
                  <a href="#" className="hover:underline">
                    GDPR Compliance
                  </a>
                </li>
                <li>
                  <RouteLink
                    to="/security"
                    onNavigate={onNavigate}
                    className="hover:underline"
                  >
                    Security Whitepaper
                  </RouteLink>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div>
              &copy; 2026 DryPad Inc. All rights reserved. Made for people who
              believe in privacy.
            </div>
            <div className="flex items-center gap-4">
              <span>satyamtripathipm@gmail.com</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
