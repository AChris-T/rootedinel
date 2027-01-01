import type { CSSProperties } from "react";
import { Berries, Flower, Leaf, Stem } from "./Botanicals";

// side, distance from that edge in %, length in svh, seconds per sway, shown on phones
const STRANDS = [
  ["left", 1.6, 44, 7, true], ["left", 4.2, 27, 6, false],
  ["right", 1.4, 36, 6.5, true], ["right", 3.9, 21, 5.5, false],
] as const;

/** A string of pearls with a flower at its end. */
function Strand({ length, delay }: { length: number; delay: number }) {
  const end = length * 10;
  const pearls = Math.floor((end - 26) / 13);
  return (
    <svg viewBox={`0 0 40 ${end + 30}`} className="strand-pearls" style={{ "--length": `${length}svh` } as CSSProperties}>
      <path d={`M20 0V${end}`} stroke="#d9e0ea" strokeWidth="1" opacity="0.6" />
      {Array.from({ length: pearls }, (_, i) => (
        <circle key={i} cx="20" cy={8 + i * 13} r={i % 5 === 4 ? 6 : 3.4} fill="url(#berry)" />
      ))}
      <Flower at={[20, end]} size={26} delay={delay} />
    </svg>
  );
}

/** Pearls hung from the top corners. */
export function Pearls() {
  return STRANDS.map(([side, offset, length, time, phone], i) => (
    <div
      key={`${side}-${offset}`}
      className={`strand ${phone ? "" : "hidden side:block"}`}
      style={{ [side]: `${offset}%`, "--delay": `${0.3 + i * 0.18}s`, "--time": `${time}s` } as CSSProperties}
    >
      <Strand length={length} delay={1.4 + i * 0.18} />
    </div>
  ));
}

/** Flowers growing out of a bottom corner; `mirrored` is the right-hand one. */
export function Bouquet({ mirrored = false, className = "" }: { mirrored?: boolean; className?: string }) {
  return (
    <div className={`bouquet ${mirrored ? "right-0 -scale-x-100" : "left-0"} ${className}`}>
      <svg viewBox="0 0 400 400">
        <Stem d="M-10 410Q60 300 70 190M-10 410Q120 340 215 300M-10 410Q150 390 270 385" delay={0.6} />
        <Leaf base={[62, 235]} tip={[22, 92]} width={0.36} delay={1.1} />
        <Leaf base={[70, 200]} tip={[118, 70]} width={0.34} delay={1.2} />
        <Leaf base={[130, 330]} tip={[205, 205]} width={0.34} delay={1.3} />
        <Leaf base={[205, 304]} tip={[325, 258]} width={0.32} delay={1.4} />
        <Leaf base={[230, 384]} tip={[372, 356]} width={0.28} delay={1.5} />
        <Berries at={[120, 300]} rotate={125} scale={0.9} delay={1.5} />
        <Flower at={[62, 296]} size={104} delay={1.3} />
        <Flower at={[178, 372]} size={74} delay={1.6} />
      </svg>
    </div>
  );
}

/** Wedding dressing for the hero: hanging pearls and a corner bouquet. */
export function HeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <Pearls />

      <Bouquet className="hidden side:block" />
    </div>
  );
}
