import type { CSSProperties } from "react";
import { dateParts, wedding } from "@/lib/wedding";

const { weekday, day, month, year } = dateParts;
const after = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

/** The wording of the invitation, set like a printed card. */
export function InvitationText() {
  return (
    <>
      <p className="enter text-base text-paper short:hidden sm:text-lg" style={after(0.2)}>
        Together with their families
      </p>

      <h1 className="mt-3 font-display text-[min(11.6vw,4.4rem)] leading-[1.08] text-silver short:mt-0 side:text-[min(5.2vw,9.2svh,6rem)]">
        <span className="block">
          <span className="word" style={after(0.35)}>
            {wedding.partnerOne}
          </span>
        </span>{" "}
        <span className="enter flex items-center justify-center gap-[0.35em]" style={after(0.65)}>
          <span className="rule" />
          <span className="font-script text-[0.72em] leading-none text-paper">and</span>
          <span className="rule rule-right" />
        </span>{" "}
        <span className="block">
          <span className="word" style={after(0.8)}>
            {wedding.partnerTwo}
          </span>
        </span>
      </h1>

      <p className="enter mt-3 text-base text-paper sm:text-lg side:mt-4" style={after(1.1)}>
        invite you to celebrate their wedding
      </p>

      <p
        className="enter mt-4 flex items-center justify-center text-base text-paper sm:text-lg side:mt-5"
        style={after(1.25)}
      >
        <span className="date-side">{weekday}</span>
        <span className="mx-4 border-x border-silver/70 px-5 font-display text-5xl leading-none text-silver short:text-4xl sm:mx-6 sm:px-7 side:text-[min(4rem,8svh)]">
          {day}
        </span>
        <span className="date-side">
          {month} {year}
        </span>
      </p>

      <p className="enter mt-4 text-base text-paper sm:text-lg side:mt-5" style={after(1.4)}>
        {wedding.venue}, {wedding.town}
        <span className="mt-0.5 block font-medium text-silver">{wedding.hashtag}</span>
      </p>
    </>
  );
}
