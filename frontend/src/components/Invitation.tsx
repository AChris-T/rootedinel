"use client";

import { useEffect, useRef, useState } from "react";
import { BotanicalDefs } from "./Botanicals";
import { Details } from "./Details";
import { Envelope } from "./Envelope";
import { Footer } from "./Footer";
import { Gifts } from "./Gifts";
import { Hero } from "./Hero";
import { Moments } from "./Moments";
import { Navbar } from "./Navbar";
import type { Motion } from "./Petals";
import { RegistrationForm } from "./RegistrationForm";
import { Story } from "./Story";

type Phase = "sealed" | "opening" | "revealing" | "open";

export function Invitation() {
  const [phase, setPhase] = useState<Phase>("sealed");
  // "auto" follows the device setting; opening the seal or pressing play is
  // an explicit request for motion, and skipping is a request for none.
  const [motion, setMotion] = useState<Motion>("auto");
  const [take, setTake] = useState(0);
  const content = useRef<HTMLElement>(null);

  useEffect(() => {
    if (phase === "opening") {
      const timer = setTimeout(() => {
        setTake((n) => n + 1);
        setPhase("revealing");
      }, 1900);
      return () => clearTimeout(timer);
    }
    if (phase === "revealing") {
      const timer = setTimeout(() => setPhase("open"), 800);
      return () => clearTimeout(timer);
    }
    if (phase === "open") content.current?.focus({ preventScroll: true });
  }, [phase]);

  return (
    <div data-motion={motion}>
      <main ref={content} tabIndex={-1} inert={phase !== "open"} className="relative outline-none">
        <BotanicalDefs />
        <Navbar />
        <Hero
          take={take}
          motion={motion}
          onReplay={() => {
            setMotion("on");
            setTake(take + 1);
          }}
        />
        <Story />
        <Details />
        <Gifts />
        <RegistrationForm />
        <Moments motion={motion} />
        <Footer />
      </main>
      {phase !== "open" && (
        <Envelope
          phase={phase}
          onOpen={() => {
            setMotion("on");
            setPhase("opening");
          }}
          onSkip={() => {
            setMotion("off");
            setPhase("open");
          }}
        />
      )}
      <noscript>
        <style>{".envelope-screen{display:none}"}</style>
      </noscript>
    </div>
  );
}
