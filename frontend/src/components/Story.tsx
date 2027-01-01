"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useWeddingData } from "@/lib/store";
import { Kinetic, Scene } from "./Scene";

/** Up to about this length, the story is lit word by word over the photo. */
const SHORT = 260;

export function Story() {
  const { story } = useWeddingData();
  const short = story.text.length <= SHORT;
  const words = story.text.split(/\s+/);

  return (
    <>
      <Scene id="story" mode="pin" label="Our story" className="story">
        <div className="story-stage paced">
          <div className="story-photo">
            <Image src="/photos/roses-wide.webp" alt="" fill sizes="(width >= 64rem) 100vw, 160vw" className="paced object-cover object-[56%_30%]" />
          </div>
          <div className="story-text">
            <h2 className="font-script text-6xl text-silver sm:text-7xl lg:text-8xl">Our story</h2>
            {short && (
              <blockquote className="mt-6 lg:mt-8">
                <p className="font-display text-[clamp(1.75rem,min(4.3vw,7.4svh),4.25rem)] leading-[1.22] text-balance">
                  <span className="sr-only">{story.text}</span>
                  <span aria-hidden="true">
                    {words.map((word, i) => (
                      <span key={i} className="lit paced" style={{ "--at": (0.36 + (i / words.length) * 0.46).toFixed(3) } as CSSProperties}>
                        {word}{" "}
                      </span>
                    ))}
                  </span>
                </p>
                <footer className="lit paced mt-6 text-lg text-silver lg:text-xl" style={{ "--at": 0.84 } as CSSProperties}>
                  {story.reference}
                </footer>
              </blockquote>
            )}
          </div>
        </div>
      </Scene>
      {!short && (
        <div className="bg-royal-deep px-6 py-24 text-paper">
          <div className="mx-auto max-w-3xl space-y-8 text-xl leading-relaxed lg:text-2xl lg:leading-relaxed">
            {story.text.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i} className="text-pretty whitespace-pre-line">
                <Kinetic text={paragraph} effect="lift" />
              </p>
            ))}
            {story.reference && <p className="text-silver">{story.reference}</p>}
          </div>
        </div>
      )}
    </>
  );
}
