"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A section that knows how far it has been scrolled, as --p from 0 to 1.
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
  mode: "pin" | "pass";
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      const p = mode === "pin" ? -top / Math.max(1, height - innerHeight) : (innerHeight - top) / height;
      el.style.setProperty("--p", clamp(p).toFixed(4));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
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
