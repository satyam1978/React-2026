import React from "react";
import RouteLink from "../shared/components/RouteLink";

const pageLinks = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-and-conditions", label: "Terms & Conditions" },
  { to: "/support", label: "Support" },
  { to: "/security", label: "Security" },
];

export default function PageLayout({
  title,
  description,
  onNavigate,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#0E1018] text-[#EDE9DC]">
      <header className="border-b border-[#2B2E3A] bg-[#0E1018]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <RouteLink
            to="/"
            onNavigate={onNavigate}
            className="font-serif text-2xl font-bold flex"
          >
            <img src="./vite.svg" alt="logo" className="w-9 h-9"/>
            DryPad<span className="text-[#0177db]">.</span>
          </RouteLink>
          <nav
            aria-label="Site pages"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
          >
            {pageLinks.map((link) => (
              <RouteLink
                key={link.to}
                to={link.to}
                onNavigate={onNavigate}
                className="text-gray-300 transition-colors hover:text-[#0177db]"
              >
                {link.label}
              </RouteLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <RouteLink
          to="/"
          onNavigate={onNavigate}
          className="text-sm font-medium text-[#0177db] hover:underline"
        >
          &larr; Back to home
        </RouteLink>
        <h1 className="mt-6 font-serif text-3xl font-bold sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-gray-400">{description}</p>
        <div className="mt-8 space-y-8 rounded-2xl border border-[#2B2E3A] bg-[#1B1E29] p-6 leading-7 shadow-sm sm:p-8">
          {children}
        </div>
      </main>

      <footer className="border-t border-[#2B2E3A] bg-[#0E1018]">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-6 py-6 text-center text-xs text-gray-500 sm:flex-row sm:justify-between">
          <span>
            &copy; {new Date().getFullYear()} DryPad. All rights reserved.
          </span>
          <RouteLink
            to="/support"
            onNavigate={onNavigate}
            className="hover:text-[#0177db]"
          >
            Contact Support
          </RouteLink>
        </div>
      </footer>
    </div>
  );
}
