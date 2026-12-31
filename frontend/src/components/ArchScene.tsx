import type { CSSProperties } from "react";
import { archPhotos, wedding } from "@/lib/wedding";
import { Berries, Flower, Layer, Leaf, Stem } from "./Botanicals";

const OPENING = "M28 846V392A359.5 359.5 0 0 1 747 392V846Z";

export function ArchScene() {
  return (
    <svg
      viewBox="0 0 774 845"
      preserveAspectRatio="xMidYMin meet"
      className="block size-full overflow-visible side:h-auto"
      role="img"
      aria-label={`${wedding.partnerOne} and ${wedding.partnerTwo}, framed by an arch of gold flowers`}
    >
      <defs>
        <clipPath id="arch-opening">
          <path d={OPENING} />
        </clipPath>
      </defs>

      <Layer depth={-10}>
        <Leaf base={[42, 30]} tip={[-130, -151]} width={0.34} delay={1.1} />
        <Stem d="M800 190Q790 150 737 134M800 190Q786 140 770 94" delay={0.9} />
        <Leaf base={[737, 134]} tip={[557, 39]} width={0.38} delay={1.3} />
        <Leaf base={[770, 94]} tip={[717, -26]} width={0.46} delay={1.45} />
        <Leaf base={[862, 180]} tip={[850, 10]} width={0.4} delay={1.5} />
        <Leaf base={[866, 344]} tip={[802, 144]} width={0.4} delay={1.6} />
      </Layer>

      <g clipPath="url(#arch-opening)">
        <g className="reveal">
          {archPhotos.map(({ src, x, y, width }, i) => (
            <image
              key={src}
              href={src}
              x={x}
              y={y}
              width={width}
              height={width * 1.5}
              preserveAspectRatio="xMidYMid slice"
              className={i > 0 ? "slide" : undefined}
              style={{ "--delay": `${i * 5}s` } as CSSProperties}
            />
          ))}
        </g>
      </g>

      <path
        className="draw draw-slow"
        pathLength={1}
        d="M0 846V387A387 387 0 0 1 774 387V846"
        fill="none"
        stroke="#fbf3e4"
        strokeWidth="3"
      />

      <Layer depth={14}>
        <Berries at={[-30, 135]} delay={1.4} />
        <Flower at={[77, 124]} size={128} delay={1} />
      </Layer>

      <Layer depth={10}>
        <Stem d="M-143 850Q-122 790-98 752M-98 752Q-52 650-43 581Q-44 545-45 516M-43 581Q-26 540-1 512" delay={0.6} />
        <Leaf base={[-45, 516]} tip={[-103, 336]} width={0.4} delay={1.1} />
        <Leaf base={[-1, 512]} tip={[62, 404]} width={0.46} delay={1.25} />
        <Leaf base={[-98, 752]} tip={[-8, 567]} width={0.4} delay={0.95} />
      </Layer>

      <Layer depth={20}>
        <Stem d="M-10 850Q50 810 87 776M20 799L8 838M84 764Q70 800 20 835M66 740Q54 790 14 838" delay={0.8} />
        <Leaf base={[66, 740]} tip={[50, 516]} width={0.3} delay={1.2} />
        <Leaf base={[84, 764]} tip={[164, 609]} width={0.34} delay={1.35} />
        <Leaf base={[20, 799]} tip={[-30, 664]} width={0.32} delay={1.3} />
        <Leaf base={[87, 788]} tip={[232, 719]} width={0.32} delay={1.45} />
        <Berries at={[30, 808]} rotate={118} scale={0.85} delay={1.6} />
      </Layer>

      <Layer depth={16}>
        <Stem d="M762 781Q735 720 727 669M735 715Q690 690 650 676M762 781Q800 700 792 610" delay={0.9} />
        <Leaf base={[727, 669]} tip={[720, 504]} width={0.26} delay={1.4} />
        <Leaf base={[748, 690]} tip={[800, 606]} width={0.32} delay={1.5} />
        <Flower at={[650, 676]} size={62} petals={[-72, -38]} delay={1.7} />
        <Flower at={[792, 600]} size={78} petals={[-70, -22, 26]} delay={1.6} />
        <Flower at={[762, 781]} size={116} petals={[8, 66, 124, 186, 246, 308]} delay={1.3} />
      </Layer>
    </svg>
  );
}
