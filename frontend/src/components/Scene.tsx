"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

type Mode = "pin" | "pass";
const tracked = new Map<HTMLElement, { mode: Mode; last: string; paced: HTMLCollectionOf<Element> }>();
let frame = 0;

/** Reads every section before writing to any, so the page is laid out once a frame at most. */
function measure() {
  frame = 0;
  const changes: [HTMLCollectionOf<Element>, string][] = [];
  const live: [HTMLElement, boolean][] = [];
  for (const [el, state] of tracked) {
    const { top, bottom, height } = el.getBoundingClientRect();
    live.push([el, bottom > -100 && top < innerHeight + 100]);
    const p = state.mode === "pin" ? -top / Math.max(1, height - innerHeight) : (innerHeight - top) / height;
    const next = clamp(p).toFixed(3);
    if (next !== state.last) {
      state.last = next;
      changes.push([state.paced, next]);
    }
  }
  for (const [paced, value] of changes) {
    for (const el of paced) (el as HTMLElement | SVGElement).style.setProperty("--p", value);
  }
  for (const [el, on] of live) if (el.hasAttribute("data-live") !== on) el.toggleAttribute("data-live", on);
}

function schedule() {
  frame ||= requestAnimationFrame(measure);
}

function track(el: HTMLElement, mode: Mode) {
  if (tracked.size === 0) {
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
  }
  tracked.set(el, { mode, last: "", paced: el.getElementsByClassName("paced") });
  schedule();
  return () => {
    tracked.delete(el);
    if (tracked.size === 0) {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    }
  };
}

/**
 * A section that knows how far it has been scrolled, as --p from 0 to 1.
 * Only elements with the "paced" class receive it: handing it to the whole
 * section would restyle everything inside on every frame.
 * "pin": progress while its sticky child is held on screen.
 * "pass": progress from first entering the screen to being fully shown.
 * Without JavaScript --p stays 1, the finished state.
 */
export function Scene({
  id,
  mode,
  className = "",
  label,
  children,
}: {
  id?: string;
  mode: Mode;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (ref.current) return track(ref.current, mode);
  }, [mode]);

  return (
    <section ref={ref} id={id} aria-label={label} className={`scene ${className}`}>
      {children}
    </section>
  );
}

/**
 * Text that performs when it scrolls into view. Screen readers get the plain
 * sentence; the animated pieces are hidden from them.
 * lift: words swing up from behind a line. wave: letters ripple like cloth.
 * roll: digits spin into place. sprout: letters grow from their base.
 */
export function Kinetic({
  text,
  effect,
  className = "",
}: {
  text: string;
  effect: "lift" | "wave" | "roll" | "sprout";
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const words = text.split(/\s+/);
  const starts = words.map((_, w) => words.slice(0, w).reduce((sum, word) => sum + word.length, 0));

  return (
    <span ref={ref} className={`kinetic k-${effect} ${className}`} data-seen={seen || undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className="k-word">
              {effect === "lift" ? (
                <span className="k" style={{ "--i": w } as CSSProperties}>
                  {word}
                </span>
              ) : (
                [...word].map((letter, l) => (
                  <span key={l} className="k" style={{ "--i": starts[w] + l } as CSSProperties}>
                    {effect === "roll" && /\d/.test(letter) ? <Reel digit={Number(letter)} /> : letter}
                  </span>
                ))
              )}
            </span>{" "}
          </span>
        ))}
      </span>
    </span>
  );
}

/** A column of digits that spins once round and stops on the right one. */
function Reel({ digit }: { digit: number }) {
  return (
    <span className="reel">
      <span className="reel-size">{digit}</span>
      <span className="reel-strip" style={{ "--stop": digit + 10 } as CSSProperties}>
        {Array.from({ length: digit + 11 }, (_, n) => (
          <span key={n}>{n % 10}</span>
        ))}
      </span>
    </span>
  );
}
