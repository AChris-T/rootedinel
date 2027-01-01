"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useWeddingData } from "@/lib/store";
import { wedding } from "@/lib/wedding";
import type { Motion } from "./Petals";
import { Kinetic } from "./Scene";

const lessMotion = (motion: Motion) =>
  motion === "off" || (motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);

const SPEED = 55; // pixels a second
const REST = 1200; // ms to wait after someone scrolls the reel themselves

/** A reel of photos that glides by itself in an endless loop. */
export function Moments({ motion }: { motion: Motion }) {
  const { photos } = useWeddingData();
  const track = useRef<HTMLUListElement>(null);
  const step = useRef<(direction: 1 | -1) => void>(() => {});
  const [choice, setChoice] = useState<boolean | null>(null);
  const [near, setNear] = useState(false);
  const playing = choice ?? motion !== "off";
  const count = photos.length;
  // Enough repeats that the loop never shows its end, even with few photos.
  const copies = count ? Math.ceil(12 / count) + 1 : 0;

  // Photos waiting off to the side would otherwise arrive blank.
  useEffect(() => {
    if (!track.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    observer.observe(track.current);
    return () => observer.disconnect();
  }, [count]);

  useEffect(() => {
    const el = track.current;
    if (!el || !count) return;
    const calm = lessMotion(motion);
    const drifting = choice ?? !calm;
    const items = [...el.children] as HTMLElement[];
    let frame = 0;
    let before = 0;
    let position = el.scrollLeft;
    let written = position;
    let target: number | null = null;
    let restUntil = 0;
    let touching = false;

    // Sizes are read once, not every frame.
    let boxes: { left: number; width: number }[] = [];
    let view = 0;
    let turned = new Set<number>();
    const survey = () => {
      view = el.clientWidth;
      boxes = items.map((item) => ({ left: item.offsetLeft, width: item.offsetWidth }));
    };
    survey();
    const loop = () => boxes[count].left - boxes[0].left;
    // Photos on screen face you in the middle and turn away at the edges. The
    // browser scrolls in whole pixels, so `rest` adds the fraction to keep the glide even.
    const turn = (rest: number) => {
      if (calm && !choice) return;
      const seen = new Set<number>();
      boxes.forEach(({ left, width }, i) => {
        const away = (left + width / 2 - position - view / 2) / ((view + width) / 2);
        if (Math.abs(away) > 1.05) return;
        seen.add(i);
        const depth = Math.abs(away);
        items[i].style.transform = `translateX(${rest.toFixed(2)}px) perspective(1100px) rotateY(${(away * 48).toFixed(2)}deg) scale(${(1 - depth * 0.26).toFixed(4)})`;
        items[i].style.opacity = (1 - depth * 0.45).toFixed(3);
      });
      for (const i of turned) if (!seen.has(i)) items[i].style.transform = items[i].style.opacity = "";
      turned = seen;
    };
    const write = () => {
      const whole = Math.floor(position);
      el.scrollLeft = whole;
      written = el.scrollLeft;
      turn(whole - position);
    };
    const wrap = () => {
      const length = loop();
      const shift = position < 1 ? length : position >= length + 1 ? -length : 0;
      if (!shift) return;
      position += shift;
      if (target !== null) target += shift;
      write();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const seconds = Math.min(0.05, (now - before) / 1000);
      before = now;
      if (Math.abs(el.scrollLeft - written) > 1) {
        position = written = el.scrollLeft;
        turn(0);
        target = null;
        restUntil = now + REST;
      }
      if (target !== null) {
        position += (target - position) * (1 - Math.exp(-seconds * 6));
        if (Math.abs(target - position) < 0.5) {
          position = target;
          target = null;
          restUntil = now + REST;
        }
        write();
      } else if (drifting && !touching && now > restUntil && !el.matches(":focus-visible")) {
        position += SPEED * seconds;
        write();
      }
      if (!touching) wrap();
    };

    step.current = (direction) => {
      // Make room behind first, so "previous" never meets the start.
      if (position < loop() / 2) {
        position += loop();
        write();
      }
      const from = target ?? position;
      const stops = boxes.map(({ left, width }) => left + width / 2 - view / 2);
      const distances = stops.map((stop) => Math.abs(stop - from));
      const nearest = distances.indexOf(Math.min(...distances));
      target = stops[Math.min(stops.length - 1, Math.max(0, nearest + direction))];
      if (calm) {
        position = target;
        target = null;
        write();
      }
    };

    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") touching = true;
    };
    const release = () => {
      touching = false;
      restUntil = performance.now() + REST;
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      survey();
      turn(0);
      before = performance.now();
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    const sizes = new ResizeObserver(survey);
    for (const item of [el, ...items]) sizes.observe(item);
    el.addEventListener("pointerdown", press);
    el.addEventListener("touchend", release);
    el.addEventListener("touchcancel", release);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      for (const item of items) item.style.transform = item.style.opacity = "";
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
    };
  }, [motion, choice, count]);

  if (photos.length === 0) return null;

  return (
    <section id="moments" aria-label="Photo moments" className="moments">
      <p className="moments-ribbon" aria-hidden="true">
        <span>{`${wedding.hashtag}   `.repeat(6)}</span>
        <span>{`${wedding.hashtag}   `.repeat(6)}</span>
      </p>
      <div className="relative flex flex-wrap items-end justify-between gap-6 px-6 lg:px-[6vw]">
        <h2 className="font-script text-6xl text-royal sm:text-7xl lg:text-8xl">
          <Kinetic text="Our moments" effect="wave" />
        </h2>
        <div className="flex gap-3">
          <button type="button" onClick={() => step.current(-1)} aria-label="Previous photo" className="circle-button">
            <Icon d="M15 5l-7 7 7 7" />
          </button>
            <button type="button" onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"} className="circle-button">
              <Icon d={playing ? "M9 6v12M15 6v12" : "M8 5.5v13l10-6.5Z"} />
            </button>
          <button type="button" onClick={() => step.current(1)} aria-label="Next photo" className="circle-button">
            <Icon d="M9 5l7 7-7 7" />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Photos of the couple"
        className="reel-track"
      >
        {Array.from({ length: copies }, (_, copy) => photos.map(({ id, src, alt, width, height }) => (
          <li key={`${copy}-${id}`} aria-hidden={copy > 0 || undefined} className="reel-item">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading={near ? "eager" : "lazy"}
              unoptimized={src.startsWith("data:")}
              sizes="(width >= 64rem) 32rem, 78vw"
              className="reel-photo"
            />
          </li>
        )))}
      </ul>
    </section>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
