import Image from "next/image";
import { wedding } from "@/lib/wedding";
import { Kinetic, Scene } from "./Scene";

/**
 * Branching roots, grown from a fixed seed so server and browser agree.
 * Roots of the same thickness share one path: a thousand separate ones made scrolling stutter.
 */
function growRoots() {
  let seed = 27;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const roots = new Map<number, string>();
  const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
    const bend = angle + (random() - 0.5) * 0.7;
    const midX = x + Math.cos(bend) * length * 0.5;
    const midY = y + Math.sin(bend) * length * 0.5;
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;
    const thickness = Math.max(1, Math.round(width));
    const line = `M${Math.round(x)} ${Math.round(y)}Q${Math.round(midX)} ${Math.round(midY)} ${Math.round(endX)} ${Math.round(endY)}`;
    roots.set(thickness, (roots.get(thickness) ?? "") + line);
    if (depth === 5) return;
    const branches = random() > 0.45 ? 2 : 1;
    grow(endX, endY, angle + (random() - 0.5) * 0.45, length * 0.86, width * 0.74, depth + 1);
    for (let i = 0; i < branches; i++) {
      const side = i === 0 ? 1 : -1;
      grow(endX, endY, angle + side * (0.35 + random() * 0.45), length * 0.7, width * 0.55, depth + 1);
    }
  };
  for (const [offset, angle, length] of [[-46, 2.95, 200], [-28, 2.5, 150], [-9, 1.85, 112], [9, 1.3, 112], [28, 0.64, 150], [46, 0.19, 200]]) {
    grow(720 + offset, 0, angle, length, 15, 0);
  }
  return [...roots];
}

const ROOTS = growRoots();

export function Footer() {
  return (
    <Scene mode="pass" className="ending" label="Closing">
      <footer>
        <div className="ending-photo">
          <Image
            src="/photos/traditional-wide.webp"
            alt="The couple seated and holding hands in traditional outfits, red gele and matching cap"
            fill
            sizes="(width >= 64rem) 100vw, 130vw"
            className="paced object-cover object-[45%_38%]"
          />
          <p className="ending-line font-script">
            <Kinetic text="We can't wait to see you" effect="wave" />
          </p>
        </div>
        <p className="ending-hashtag">
          <Kinetic text={wedding.hashtag} effect="sprout" />
        </p>
        <svg viewBox="0 -8 1440 528" preserveAspectRatio="xMidYMin slice" className="ending-roots paced" aria-hidden="true">
          {ROOTS.map(([thickness, d]) => (
            <path key={thickness} d={d} strokeWidth={thickness} />
          ))}
        </svg>
        <p className="ending-names">
          {wedding.partnerOne} and {wedding.partnerTwo}
          <br />
          {wedding.dateLabel}
        </p>
      </footer>
    </Scene>
  );
}
