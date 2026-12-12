import { Menu, X } from "lucide-react";
import React from "react";

export default function Navbar({
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  onOpenAuth,
  isDark,
}) {
  return (
    <header
      className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${
        isDark
          ? "bg-[#0E1018]/85 border-[#2B2E3A]"
          : "bg-[#FAF8F5]/85 border-[#E8E2D5]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#" className="flex  gap-.5">
         
            <img
              src="../vite.svg"
              alt="logo"
              className="w-11 h-11 rounded-xl flex items-center"
            />
         
          <span
            className={`text-2xl font-bold tracking-tight font-serif mt-2 ${
              isDark ? "text-[#F3EEDF]" : "text-[#1C2541]"
            }`}
          >
            DryPad<span className="text-[#0177db]">.</span>
          </span>
        </a>

        {/* Desktop Navigation Menu */}
        <nav className="hidden md:flex items-center lg:gap-8 md:gap-4 text-sm font-medium">
          <a
            href="#features"
            className="hover:text-[#0177db] transition-colors"
          >
            Features
          </a>
          <a
            href="#playground"
            className="hover:text-[#0177db] transition-colors"
          >
            Live Demo
          </a>
          <a
            href="#security"
            className="hover:text-[#0177db] transition-colors"
          >
            Security
          </a>
          <a
            href="#solutions"
            className="hover:text-[#0177db] transition-colors"
          >
            Solutions
          </a>
          <a href="#faq" className="hover:text-[#0177db] transition-colors">
            FAQ
          </a>
        </nav>

        {/* Sign In CTA */}
        <div className="hidden sm:flex items-center gap-4">
          <button
            onClick={onOpenAuth}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[#0177db] text-white hover:bg-[#24326B] shadow-sm hover:shadow transition-all cursor-pointer"
          >
            Sign in
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          className={`md:hidden px-6 py-6 border-b flex flex-col gap-4 ${
            isDark
              ? "bg-[#1B1E29] border-[#2B2E3A]"
              : "bg-white border-[#E8E2D5]"
          }`}
        >
          <a
            href="#features"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-sm font-medium"
          >
            Features
          </a>
          <a
            href="#playground"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-sm font-medium"
          >
            Live Demo
          </a>
          <a
            href="#security"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-sm font-medium"
          >
            Security
          </a>
          <a
            href="#solutions"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-sm font-medium"
          >
            Solutions
          </a>
          <a
            href="#faq"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-sm font-medium"
          >
            FAQ
          </a>

          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenAuth();
            }}
            className="w-full mt-2 py-3 rounded-full text-sm font-semibold bg-[#0177db] text-white text-center"
          >
            Sign in to DryPad
          </button>
        </div>
      )}
    </header>
  );
}
