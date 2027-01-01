import type { ReactNode } from "react";
import { stateOf, type State } from "@/lib/guestList";
import type { Guest } from "@/lib/types";

export function PageHeader({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-1.5 text-pretty text-[#4d5b7c]">{children}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function Card({ title, note, action, className = "", children }: { title: string; note?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`admin-card flex min-w-0 flex-col p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {note && <p className="text-[0.95rem] text-[#4d5b7c]">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const STATES: Record<State, { label: string; style: string; dot: string }> = {
  waiting: { label: "Waiting", style: "bg-[#fff2d9] text-[#7a4a00]", dot: "bg-[#d98a00]" },
  approved: { label: "Approved", style: "bg-[#e3eafc] text-[#1e3fae]", dot: "bg-[#2f57d4]" },
  declined: { label: "Declined", style: "bg-[#fbe7e1] text-[#8f2f15]", dot: "bg-[#b4472f]" },
  arrived: { label: "Checked in", style: "bg-[#ddf3e5] text-[#14603a]", dot: "bg-[#23925a]" },
};

export function StateBadge({ guest }: { guest: Guest }) {
  const { label, style, dot } = STATES[stateOf(guest)];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${style}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const words = name.split(/\s+/).filter((word) => /^\p{L}/u.test(word));
  const initials = [words[0], words.length > 1 ? words.at(-1) : ""].map((word) => [...(word ?? "")][0] ?? "").join("");
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-[#dcebfa] font-semibold text-royal uppercase ${large ? "size-14 text-xl" : "size-10 text-sm"}`}>
      {initials}
    </span>
  );
}
