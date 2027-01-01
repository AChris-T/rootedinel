import type { CSSProperties } from "react";
import { monogram, wedding } from "@/lib/wedding";
import { Bouquet, Pearls } from "./HeroDecor";

export function Envelope({
  phase,
  onOpen,
  onSkip,
}: {
  phase: "sealed" | "opening" | "revealing";
  onOpen: () => void;
  onSkip: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Wedding invitation from ${wedding.partnerOne} and ${wedding.partnerTwo}`}
      data-phase={phase}
      className="envelope-screen"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="silk">
          <div />
          <div />
        </div>
        <Pearls />
        <Bouquet />
        <Bouquet mirrored />
      </div>

      <div className="envelope-text text-center">
        <p className="font-script text-[clamp(2.5rem,min(4vw+1.9rem,10svh),5.5rem)] leading-none text-paper">You are invited</p>
        <p className="mt-3 font-display text-[clamp(1.05rem,2.2svh+0.3rem,1.6rem)] leading-snug text-balance text-silver">
          to the wedding of {wedding.partnerOne} and {wedding.partnerTwo}
        </p>
      </div>

      <div className="envelope">
        <div className="envelope-back" />
        <div className="envelope-card">
          <span className="envelope-names">
            {wedding.partnerOne}
            <span className="font-script">and</span>
            {wedding.partnerTwo}
          </span>
          <span className="envelope-date">{wedding.dateLabel}</span>
        </div>
        <svg viewBox="0 0 300 200" className="envelope-front" aria-hidden="true">
          <defs>
            <linearGradient id="fold" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#dce4ee" />
            </linearGradient>
          </defs>
          <path d="M0 1L150 112V200H8Q0 200 0 192Z" fill="#e9eef5" />
          <path d="M300 1L150 112V200H292Q300 200 300 192Z" fill="#e1e8f1" />
          <path d="M2 197L139 99Q150 91 161 99L298 197Q296 200 292 200H8Q4 200 2 197Z" fill="url(#fold)" stroke="#c3cddb" strokeWidth="0.8" />
        </svg>
        <svg viewBox="0 0 300 130" className="envelope-flap" aria-hidden="true">
          <path d="M6 0H294Q302 0 297 5L160 119Q150 127 140 119L3 5Q-2 0 6 0Z" stroke="#c3cddb" strokeWidth="0.8" />
          <path className="flap-line" d="M15 5H285L157 112Q150 117 143 112Z" fill="none" strokeWidth="0.9" />
        </svg>
        <button type="button" autoFocus onClick={onOpen} disabled={phase !== "sealed"} aria-label="Open the invitation" className="seal">
          {["left", "right"].map((half) => (
            <span key={half} className={`seal-half seal-${half}`} aria-hidden="true">
              <span className="font-display">{monogram}</span>
            </span>
          ))}
        </button>
        {phase !== "sealed" &&
          Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className="spark"
              aria-hidden="true"
              style={{ "--turn": `${i * 47}deg`, "--reach": `${110 + ((i * 53) % 190)}px` } as CSSProperties}
            />
          ))}
      </div>

      <div className="envelope-text flex flex-col items-center gap-3">
        <p className="text-lg text-paper lg:text-xl">Tap the seal to open</p>
        <p className="motion-note max-w-xs sm:max-w-xl text-center text-sm text-paper/80">
          Your device asks for less motion. The seal plays a full animation; skip it to see everything still.
        </p>
        <button type="button" onClick={onSkip} disabled={phase !== "sealed"} className="cursor-pointer px-3 py-2 text-paper underline decoration-silver underline-offset-4 hover:text-silver">
          Skip the animation
        </button>
      </div>
    </div>
  );
}
