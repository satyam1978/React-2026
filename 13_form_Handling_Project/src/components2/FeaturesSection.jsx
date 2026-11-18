import React from "react";
import {
  PenLine,
  Share2,
  BellRing,
  TimerOff,
  Eye,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { WordReveal, Reveal, useReveal } from "./Reveal.jsx";

const ICONS = {
  "pen-line": PenLine,
  "share-2": Share2,
  "bell-ring": BellRing,
  "timer-off": TimerOff,
  eye: Eye,
  "shield-check": ShieldCheck,
  lock: Lock,
};

function FeatureRow({ icon, title, desc, index }) {
  const [ref, inView] = useReveal();
  const IconComp = ICONS[icon];
  return (
    <div
      ref={ref}
      className={`feature-row reveal ${inView ? "in-view" : ""} py-7 flex gap-5 sm:gap-7 items-start`}
      style={{ transitionDelay: `${(index % 4) * 70}ms` }}
    >
      <div
        className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center"
        style={{ background: "var(--paper-raised)", border: "1px solid var(--line)" }}
      >
        <IconComp size={19} className="text-[var(--accent)]" />
      </div>
      <div>
        <h3 className="font-display text-[19px] sm:text-[20px]" style={{ color: "var(--ink)" }}>
          {title}
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed max-w-md" style={{ color: "var(--text-muted)" }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  const everyday = [
    {
      icon: "pen-line",
      title: "Write & edit without friction",
      desc: "Capture a thought in seconds and refine it whenever you like. Every entry saves itself as you type.",
    },
    {
      icon: "share-2",
      title: "Share one entry, not your whole diary",
      desc: "Send a single page over WhatsApp, Gmail, or any app you use. Nothing else you've written is ever exposed.",
    },
    {
      icon: "bell-ring",
      title: "Reminders that find you",
      desc: "Attach a date to any entry and DryPad emails you before it matters — birthdays, deadlines, appointments.",
    },
  ];

  const guarded = [
    {
      icon: "timer-off",
      title: "Links that expire on your terms",
      desc: "Decide how long a shared link stays alive when you send it. When time's up, it's gone for both of you.",
    },
    {
      icon: "eye",
      title: "View or edit — your choice",
      desc: "Let a recipient read an entry, or invite them to edit it alongside you. You set the permission per link.",
    },
    {
      icon: "shield-check",
      title: "Two-factor authentication",
      desc: "A second step at login means your diary stays yours, even on the day your password doesn't.",
    },
    {
      icon: "lock",
      title: "End-to-end encryption",
      desc: "Entries are encrypted the moment you stop typing. Not even the people who built DryPad can read them.",
    },
  ];

  return (
    <section id="features" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="grid lg:grid-cols-2 gap-16">
        <div>
          <WordReveal
            text="Your diary, wherever you need it"
            className="font-display text-[30px] sm:text-[34px] leading-tight block max-w-sm"
          />
          <Reveal delay={80}>
            <p className="mt-4 text-[15px] max-w-sm" style={{ color: "var(--text-muted)" }}>
              The everyday parts of keeping a diary, made to actually keep up with you.
            </p>
          </Reveal>
          <div className="mt-4">
            {everyday.map((f, i) => (
              <FeatureRow key={f.title} index={i} {...f} />
            ))}
          </div>
        </div>

        <div id="security">
          <WordReveal
            text="Privacy is the default, not a setting"
            className="font-display text-[30px] sm:text-[34px] leading-tight block max-w-sm"
          />
          <Reveal delay={80}>
            <p className="mt-4 text-[15px] max-w-sm" style={{ color: "var(--text-muted)" }}>
              Every safeguard below is on from the moment you sign up.
            </p>
          </Reveal>
          <div className="mt-4">
            {guarded.map((f, i) => (
              <FeatureRow key={f.title} index={i} {...f} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
