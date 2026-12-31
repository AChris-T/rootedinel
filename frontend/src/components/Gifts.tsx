"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gift, monogram, wishlist } from "@/lib/wedding";
import { Flower } from "./Botanicals";
import { Kinetic, Scene } from "./Scene";

export function Gifts() {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  const wall = useRef<HTMLUListElement>(null);

  // Each photo rises into place once, as it comes into view.
  useEffect(() => {
    if (!wall.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-seen", "");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const item of wall.current.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(gift.accountNumber);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <Scene id="gifts" mode="pass" label="Gifts and support" className="gifts">
      <div>
        <h2 className="text-center font-script text-6xl text-bronze sm:text-7xl lg:text-8xl">
          <Kinetic text="Our wishlist" effect="wave" />
        </h2>
        <ul ref={wall} className="wishes">
          {wishlist.map(({ name, note, photos }) => {
            const wide = name === "Car" || name === "Smart TV";
            return (
              <li
                key={name}
                className={`wish ${wide ? "wish-wide" : ""}`}
              >
                {photos.map((src) => (
                  <span key={src} className="wish-photo">
                    <Image src={src} alt="" fill sizes={wide && photos.length === 1 ? "(width >= 64rem) 45vw, 92vw" : "(width >= 64rem) 23vw, 46vw"} />
                  </span>
                ))}
                <p className="wish-name">
                  {name}
                  {note && <small>{note}</small>}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="gift-side">
        <div className="gift-card paced">
          <div className="flex items-start justify-between">
            <p className="font-display text-2xl sm:text-3xl">{monogram}</p>
            <svg viewBox="-110 -110 220 220" className="size-14 sm:size-16" aria-hidden="true">
              <Flower at={[0, 0]} size={100} petals={[0, 72, 144, 216, 288]} />
            </svg>
          </div>
          <p className="gift-number">
            <Kinetic text={gift.accountNumber} effect="roll" />
          </p>
          <div className="flex items-end justify-between gap-4">
            <p className="text-lg sm:text-xl">{gift.accountName}</p>
            <p className="font-display text-2xl sm:text-3xl">{gift.bank}</p>
          </div>
        </div>
        <div className="gift-note">
        <p className="font-display text-3xl leading-tight text-balance lg:text-5xl">
          <Kinetic text="To bless us with a cash gift, send it to this account." effect="lift" />
        </p>
        <button type="button" onClick={copy} className="button button-choco mt-8">
          {copied === "yes" ? "Copied" : "Copy account number"}
        </button>
        <p role="status" className="mt-3 min-h-6">
          {copied === "failed" && "Couldn't copy. Press and hold the number to copy it."}
        </p>
        </div>
      </div>
    </Scene>
  );
}
