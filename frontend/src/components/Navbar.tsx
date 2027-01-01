"use client";

import { useEffect, useState } from "react";
import { calendarHref, monogram } from "@/lib/wedding";
import { Flower } from "./Botanicals";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#story", label: "Our Story" },
  { href: "#details", label: "Details" },
  { href: "#gifts", label: "Gifts" },
  { href: "#rsvp", label: "RSVP" },
  { href: "#moments", label: "Moments" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    let last = scrollY;
    const update = () => {
      const past = scrollY > innerHeight * 0.6;
      setScrolled(past);
      // Step aside while reading down; come back on the way up.
      // The reply card needs the whole screen, so stay away from it both ways.
      const card = document.querySelector(".reply-card")?.getBoundingClientRect();
      const onCard = card && card.top < 100 && card.bottom > innerHeight * 0.7;
      if (onCard) setAway(true);
      else if (!past || Math.abs(scrollY - last) > 6) setAway(past && scrollY > last);
      if (onCard || Math.abs(scrollY - last) > 6) last = scrollY;
      // The section crossing the middle of the screen is the current one.
      const passed = LINKS.filter(({ href }) => {
        const section = document.querySelector(href);
        return section && section.getBoundingClientRect().top <= innerHeight / 2;
      });
      setActive(passed.at(-1)?.href ?? "#home");
    };
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <header data-scrolled={scrolled || open || undefined} data-away={(away && !open) || undefined} className="site-header">
      <nav
        aria-label="Main"
        className="enter mx-auto flex items-center justify-between px-6 py-4 sm:px-10 lg:px-[6vw]"
      >
        <a href="#home" className="flex items-center gap-3 font-display text-3xl text-silver lg:text-4xl">
          <svg viewBox="-110 -110 220 220" className="size-11 lg:size-12" aria-hidden="true">
            <Flower at={[0, 0]} size={100} petals={[0, 72, 144, 216, 288]} />
          </svg>
          {monogram}
        </a>

        <div className="flex items-center gap-3 md:gap-8 lg:gap-12">
          <ul
            id="site-menu"
            className={`${open ? "flex" : "hidden"} absolute inset-x-6 top-22 flex-col gap-1 rounded-2xl border border-silver/30 bg-royal-deep p-4 text-lg shadow-2xl md:static md:flex md:flex-row md:gap-5 md:border-0 md:bg-transparent md:p-0 md:shadow-none lg:gap-12`}
          >
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active === href ? "location" : undefined}
                  className="nav-link block px-3 py-2 text-paper md:px-0 md:py-1"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={calendarHref}
            download="wedding.ics"
            aria-label="Add the wedding to your calendar"
            title="Add to calendar"
            className="circle-button"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
              <path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm5 16.2 3.6-3.5a2.3 2.3 0 0 0-3.6-2.8 2.3 2.3 0 0 0-3.6 2.8L12 18.2Z" />
            </svg>
          </a>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="circle-button md:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
