import React from "react";
import { NotebookPen, Lock } from "lucide-react";

// Fallback Brand Icons (Lucide deprecated brand icons in recent versions)
const TwitterIcon = ({ size = 16, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const InstagramIcon = ({ size = 16, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const GithubIcon = ({ size = 16, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const SOCIALS = [
  { icon: TwitterIcon, label: "Twitter" },
  { icon: InstagramIcon, label: "Instagram" },
  { icon: GithubIcon, label: "GitHub" },
];

const COLUMNS = [
  { title: "Product", links: ["Features", "Security", "How it works"] },
  { title: "Company", links: ["About", "Contact"] },
  { title: "Legal", links: ["Privacy policy", "Terms of service"] },
];

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        background: "var(--paper-raised)",
      }}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <a href="#top" className="flex items-center gap-2">
              <span
                className="w-8 h-8 rounded-[7px] flex items-center justify-center"
                style={{ background: "var(--ink)" }}
              >
                <NotebookPen size={17} className="text-[var(--paper)]" />
              </span>
              <span
                className="font-display text-[20px]"
                style={{ color: "var(--ink)" }}
              >
                DryPad
              </span>
            </a>
            <p
              className="mt-4 text-[14px] leading-relaxed max-w-xs"
              style={{ color: "var(--text-muted)" }}
            >
              A private digital diary — written by you, encrypted for you,
              shared only when you say so.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {SOCIALS.map(({ icon: IconComp, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{
                    border: "1px solid var(--line)",
                    color: "var(--ink-soft)",
                  }}
                >
                  <IconComp size={16} />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4
                className="text-[13px] font-medium mb-4"
                style={{ color: "var(--ink)" }}
              >
                {col.title}
              </h4>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-[14px] link-underline"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-14 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]"
          style={{
            borderTop: "1px solid var(--line)",
            color: "var(--text-muted)",
          }}
        >
          <span>
            © 2026 DryPad. Made for people who still believe in privacy.
          </span>
          <span className="flex items-center gap-1.5">
            <Lock size={12} /> Encrypted end to end
          </span>
        </div>
      </div>
    </footer>
  );
}
