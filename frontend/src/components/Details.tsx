import Image from "next/image";
import { calendarHref, dateParts, mapHref, outfits, wedding } from "@/lib/wedding";
import { Berries, Flower, Leaf, Stem } from "./Botanicals";
import { Kinetic, Scene } from "./Scene";

export function Details() {
  return (
    <>
      <Scene id="details" mode="pass" label="The wedding day" className="day">
        <div className="day-date">
          <p className="font-script text-5xl text-choco lg:text-6xl">
            <Kinetic text={dateParts.weekday} effect="wave" />
          </p>
          <p className="day-number">
            <Kinetic text={dateParts.day} effect="roll" />
          </p>
          <p className="font-display text-4xl lg:text-5xl">
            <Kinetic text={`${dateParts.month} ${dateParts.year}`} effect="lift" />
          </p>
        </div>

        <div className="day-photo">
          <div className="overflow-hidden rounded-t-full">
            <Image
              src="/photos/together.webp"
              alt="The couple smiling at each other, surrounded by rose petals, candles and heart balloons"
              width={1200}
              height={1801}
              sizes="(width >= 64rem) 32vw, 80vw"
              className="day-image h-auto w-full"
            />
          </div>
          <svg viewBox="0 0 400 600" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <Stem d="M-30 600Q-34 540-8 486M-8 486Q-24 430-52 396" />
            <Leaf base={[-8, 486]} tip={[28, 380]} width={0.4} />
            <Leaf base={[-52, 396]} tip={[-84, 300]} width={0.4} />
            <Leaf base={[-28, 560]} tip={[-124, 500]} width={0.36} />
            <Berries at={[-20, 520]} rotate={62} scale={0.7} />
            <Flower at={[-14, 566]} size={74} />
            <Leaf base={[366, 70]} tip={[404, -30]} width={0.38} />
            <Leaf base={[366, 70]} tip={[290, -14]} width={0.34} />
            <Flower at={[366, 84]} size={48} petals={[10, 70, 130, 190, 250, 310]} />
          </svg>
        </div>

        <div className="day-place">
          <h2 className="font-display text-5xl leading-none lg:text-6xl">
            <Kinetic text={wedding.venue} effect="lift" />
          </h2>
          <address className="mt-6 max-w-sm text-xl leading-relaxed not-italic">
            <Kinetic text={wedding.address} effect="lift" />
          </address>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="button button-choco">
              Get directions
            </a>
            <a href={calendarHref} download="wedding.ics" className="button button-outline">
              Add to calendar
            </a>
          </div>
        </div>
      </Scene>

      <Scene mode="pass" label="Outfit of the day" className="outfits">
        <h2 className="outfits-title font-script">
          <Kinetic text="What to wear" effect="wave" />
        </h2>
        {outfits.map(({ name, fabric }, i) => (
          <div key={name} className={`outfit ${i === 0 ? "outfit-left text-gold" : "outfit-right text-choco-deep"}`}>
            <div className="outfit-cloth" style={{ backgroundImage: `url(${fabric})` }} />
            <p className="relative font-display text-[clamp(3rem,7.4vw,7.5rem)] leading-[0.98]">
              <Kinetic text={name} effect="wave" />
            </p>
          </div>
        ))}
      </Scene>
    </>
  );
}
