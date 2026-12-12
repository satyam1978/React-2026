import React from "react";
import { ArrowRight, BookOpenCheck, FileText, LockKeyhole, Sparkles } from "lucide-react";
import RouteLink from "../../shared/components/RouteLink";

export default function HomeScreen({
  onOpenAuth = () => {},
  onNavigate = () => {},
  authContent = null,
}) {
  return (
    <main className="drypad-welcome min-h-screen text-white">
      <div className="welcome-grid">
        <section className="welcome-story" aria-label="Welcome to DryPad">
          <a
            className="welcome-brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/");
            }}
          >
            <span className="text-[30px]">
              DryPad
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-2 w-2  rounded-full bg-[linear-gradient(145deg,#8364ff,#d83bbd_55%,#ff825d)]"
              />
            </span>
          </a>
          <button
            type="button"
            className="welcome-signin bg-pink-600 hover:bg-pink-700"
            onClick={onOpenAuth}
          >
            Sign in
          </button>
          <div className="story-content">
            <p className="story-eyebrow">A little space for your thoughts</p>
            <h1>
              Keep your ideas
              <br />
              close <span>and clear.</span>
            </h1>
            <p className="story-copy">
              Everyday notes, plans, and passing thoughts—all together in one
              calm, private place.
            </p>
            <div className="note-art" aria-hidden="true">
              <div className="note-card note-card-back">
                <span className="note-dot" />
                <span className="note-line wide" />
                <span className="note-line" />
                <span className="note-line short" />
                <div className="note-scribble">
                  ideas
                  <br />
                  for later
                </div>
              </div>
              <div className="note-card note-card-front">
                <div className="note-card-top">
                  <span className="note-dot" />
                  <span>MY NOTES</span>
                  <span>•••</span>
                </div>
                <div className="note-title">A fresh start</div>
                <span className="note-line wide" />
                <span className="note-line" />
                <span className="note-line short" />
                <div className="note-chip">
                  <LockKeyhole size={12} /> just for you
                </div>
              </div>
              <span className="art-sparkle">
                <Sparkles size={23} />
              </span>
              <span className="art-file">
                <FileText size={19} />
              </span>
            </div>
            <div className="story-points mt-1">
              <span>
                <LockKeyhole size={15} /> Private by design
              </span>
              <span>
                <Sparkles size={15} /> Simple to use
              </span>
            </div>
          </div>
        </section>

        <section className="welcome-panel" aria-label="Get started">
          {authContent ? (
            <div className="account-box account-box-auth">{authContent}</div>
          ) : (
            <div className="account-box">
              <div className="panel-icon">
                <img src="./vite.svg" alt="logo" />
              </div>
              <h2>
                Your thoughts deserve
                <br />a home.
              </h2>
              <p>
                Sign in to pick up where you left off, or create an account to
                start collecting your ideas.
              </p>
              <button className="welcome-primary bg-pink-600 hover:bg-pink-700" onClick={onOpenAuth}>
                Log in <ArrowRight size={17} />
              </button>
              <button
                className="welcome-secondary border border-pink-400 text-pink-400 hover:bg-pink-600"
                onClick={() => onNavigate("/register")}
              >
                Create new account
              </button>
              <div className="panel-divider">
                <span>YOUR PRIVATE WORKSPACE</span>
              </div>
              <div className="panel-promise">
                <LockKeyhole size={17} />
                <span>
                  Your notes stay yours. Access them securely from your account.
                </span>
              </div>
            </div>
          )}
          <div className="welcome-meta">
            Made for the things you want to remember.
          </div>
        </section>
      </div>
      <footer className="welcome-footer">
        <nav aria-label="Footer">
          <RouteLink to="/privacy-policy" onNavigate={onNavigate}>
            Privacy Policy
          </RouteLink>
          <RouteLink to="/terms-and-conditions" onNavigate={onNavigate}>
            Terms &amp; Conditions
          </RouteLink>
          <RouteLink to="/support" onNavigate={onNavigate}>
            Support
          </RouteLink>
          <RouteLink to="/security" onNavigate={onNavigate}>
            Security
          </RouteLink>
        </nav>
        <span>© {new Date().getFullYear()} DryPad. All rights reserved.</span>
      </footer>
    </main>
  );
}
