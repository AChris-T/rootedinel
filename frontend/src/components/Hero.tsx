"use client";

import type { CSSProperties } from "react";
import { ArchScene } from "./ArchScene";
import { InvitationText } from "./InvitationText";
import { Petals, type Motion } from "./Petals";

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
      className="hero relative isolate flex h-svh flex-col overflow-hidden side:block"
    >
      <div className="window-light" aria-hidden="true" />
      <Petals motion={motion} />

      {/* Changing the key remounts everything inside, replaying the opening. */}
      <div key={take} className="contents">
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

        <div className="relative mx-auto mt-8 min-h-0 short:mt-5 w-[min(72vw,26rem)] flex-1 side:absolute side:bottom-0 side:right-[4.5vw] side:mt-0 side:w-[min(38vw,73svh)]">
          <div className="arch-glow" aria-hidden="true" />
          <div className="relative h-[135%] side:h-auto">
            <ArchScene />
          </div>
        </div>
      </div>
    </section>
  );
}
