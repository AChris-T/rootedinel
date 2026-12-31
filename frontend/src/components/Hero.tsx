"use client";

import type { CSSProperties, PointerEvent } from "react";
import { ArchScene } from "./ArchScene";
import { BotanicalDefs, Leaf, Stem } from "./Botanicals";
import { Butterfly } from "./Butterfly";
import { InvitationText } from "./InvitationText";
import { Petals, type Motion } from "./Petals";

// Fixed positions so the server and browser render the same dust.
const DUST = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  size: `${2 + (i % 4)}px`,
  delay: `${-((i * 13) % 17)}s`,
  time: `${12 + ((i * 5) % 9)}s`,
}));

function trackPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--mx", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
  el.style.setProperty("--my", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
}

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
      onPointerMove={trackPointer}
      className="hero relative isolate flex h-svh flex-col overflow-hidden side:block"
    >
      <BotanicalDefs />
      <div className="window-light" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />
      <Petals motion={motion} take={take} />

      {/* Changing the key remounts everything inside, replaying the opening. */}
      <div key={take} className="contents">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {DUST.map((d, i) => (
            <span
              key={i}
              className="dust"
              style={{ left: d.left, width: d.size, height: d.size, animationDelay: d.delay, animationDuration: d.time }}
            />
          ))}
          <svg viewBox="0 0 200 130" className="drift absolute left-[41%] top-[6%] hidden w-[7vw] overflow-visible opacity-80 side:block">
            <Leaf base={[195, 122]} tip={[8, 14]} width={0.42} delay={0.8} />
          </svg>
          <svg viewBox="0 0 120 300" className="absolute bottom-0 left-0 hidden h-[29%] overflow-visible side:block">
            <Stem d="M58 250Q54 210 52 172M58 250Q30 200 8 172M58 250L66 310" delay={0.6} />
            <Leaf base={[52, 172]} tip={[82, 2]} width={0.42} delay={0.9} />
            <Leaf base={[8, 172]} tip={[-14, 84]} width={0.4} delay={1} />
            <Leaf base={[110, 310]} tip={[20, 224]} width={0.36} delay={1.1} />
          </svg>
        </div>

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
          <div className="tilt h-[135%] side:h-auto">
            <ArchScene />
          </div>
        </div>

        <Butterfly className="left-[44%] top-[52%] w-11 side:left-[47%] side:top-[24%] side:w-14" />
        <Butterfly className="left-[78%] top-[50%] w-8 side:left-[72%] side:top-[17%] side:w-10" delay={-6} />
      </div>
    </section>
  );
}
