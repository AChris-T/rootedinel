import type { CSSProperties } from "react";
import { monogram, wedding } from "@/lib/wedding";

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
      <p className="envelope-text font-display text-3xl text-gold sm:text-4xl">You are invited</p>

      <div className="envelope">
        <div className="envelope-back" />
        <div className="envelope-card">
          <span className="font-display text-center text-[clamp(1.3rem,5.4vw,2.2rem)] leading-[1.1] text-choco">
            {wedding.partnerOne}
            <br />& {wedding.partnerTwo}
          </span>
          <span className="mt-1 text-sm text-choco sm:text-base">{wedding.dateLabel}</span>
        </div>
        <svg viewBox="0 0 300 200" className="envelope-front" aria-hidden="true">
          <path d="M0 6L142 106Q150 112 158 106L300 6V190Q300 200 290 200H10Q0 200 0 190Z" fill="#d3aa6b" />
          <path d="M0 194L132 98M300 194L168 98" stroke="#a97c3f" strokeWidth="1.2" />
          <path d="M0 6L142 106Q150 112 158 106L300 6" fill="none" stroke="#f6e3bd" strokeWidth="1.5" />
        </svg>
        <svg viewBox="0 0 300 130" className="envelope-flap" aria-hidden="true">
          <path d="M4 0H296Q300 0 298 4L160 119Q150 127 140 119L2 4Q0 0 4 0Z" fill="#e3bf82" stroke="#f6e3bd" strokeWidth="1.5" />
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
        <p className="text-lg text-ivory">Tap the seal to open</p>
        <p className="motion-note max-w-xs text-center text-sm text-ivory/80">
          Your device asks for less motion. The seal plays a full animation; skip it to see everything still.
        </p>
        <button type="button" onClick={onSkip} disabled={phase !== "sealed"} className="cursor-pointer px-3 py-2 text-ivory underline decoration-gold underline-offset-4 hover:text-gold">
          Skip the animation
        </button>
      </div>
    </div>
  );
}
