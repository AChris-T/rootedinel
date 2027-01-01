"use client";

import type { CSSProperties } from "react";
import { ArchScene } from "./ArchScene";
import { HeroDecor } from "./HeroDecor";
import { InvitationText } from "./InvitationText";
import { Petals, type Motion } from "./Petals";

// left, top, size in rem, delay and length of the twinkle in seconds
const SPARKLES = [
  [53, 24, 1.5, 0, 5], [60, 44, 0.9, 1.7, 4], [72, 13, 1.1, 3.1, 6], [84, 17, 1.7, 0.9, 5.5], [96, 30, 1.2, 2.4, 4.5],
  [97, 52, 0.8, 4, 5], [50, 66, 1.1, 2.9, 6], [8, 20, 1.2, 3.6, 5.5], [44, 14, 0.8, 1.2, 4.5], [5, 74, 1, 0.5, 6],
];

export function Hero({
  take,
  motion,
  onReplay,
}: {
  take: number;
  motion: Motion;
  onReplay: () => void;
}) {
  return (
    <section
      id="home"
      className="hero relative isolate flex min-h-svh flex-col overflow-hidden side:block side:h-svh"
    >
      <div className="silk" aria-hidden="true">
        <div />
        <div />
      </div>
      <Petals motion={motion} />
      <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
        {SPARKLES.map(([left, top, size, delay, time]) => (
          <span
            key={`${left}-${top}`}
            className="sparkle"
            style={{ left: `${left}%`, top: `${top}%`, width: `${size}rem`, animationDelay: `${delay}s`, animationDuration: `${time}s` }}
          />
        ))}
      </div>

      {/* Changing the key remounts everything inside, replaying the opening. */}
      <div key={take} className="contents">
        <HeroDecor />
        <div className="relative z-10 px-6 pt-28 text-center short:pt-28 sm:px-10 sm:pt-36 side:flex side:h-full side:w-[54%] side:flex-col side:justify-center side:pb-8 side:pl-[6vw] side:pr-0 side:pt-28">
          <InvitationText />
          <div
            className="enter mt-5 flex items-center justify-center gap-5 side:mt-7"
            style={{ "--delay": "1.6s" } as CSSProperties}
          >
            <a href="#rsvp" className="rsvp-button">
              RSVP
            </a>
            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay the opening animation"
              title="Replay the opening"
              className="circle-button"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 5.5v13l10-6.5Z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="relative mx-auto mt-auto w-[min(88vw,40rem)] pt-12 side:absolute side:pt-0 side:bottom-0 side:right-[4.5vw] side:mt-0 side:w-[min(38vw,73svh)]">
          <div className="arch-glow" aria-hidden="true" />
          <div className="relative">
            <ArchScene />
          </div>
        </div>
      </div>
    </section>
  );
}
