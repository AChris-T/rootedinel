import { shortDate } from "@/lib/guestList";

/** Whole-number gridlines: 0, and two or so above it. */
function ticks(highest: number) {
  const step = Math.max(1, [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((size) => size * 4 >= highest) ?? Math.ceil(highest / 4));
  return Array.from({ length: Math.max(2, Math.ceil(highest / step)) + 1 }, (_, i) => i * step);
}

/** Replies per day. Each column answers to the pointer, a tap and the keyboard. */
export function RepliesChart({ days }: { days: { date: Date; count: number }[] }) {
  const lines = ticks(Math.max(...days.map((d) => d.count)));
  const top = lines.at(-1)!;
  return (
    <div className="mt-6 flex grow flex-col">
      <div className="relative min-h-52 grow pl-8">
        {lines.map((value) => (
          <div key={value} className="absolute right-0 left-8 border-t border-[#e6ebf3]" style={{ bottom: `${(value / top) * 100}%` }}>
            <span className="absolute -top-2.5 -left-8 w-6 text-right text-sm text-[#5b6b8c] tabular-nums">{value}</span>
          </div>
        ))}
        <ul className="relative flex h-full" aria-label="Replies on each of the last 14 days">
          {days.map(({ date, count }, i) => (
            <li key={date.toDateString()} className="chart-day" tabIndex={0} aria-label={`${shortDate(date)}: ${count} ${count === 1 ? "reply" : "replies"}`}>
              <span className="chart-column" style={{ height: `${(count / top) * 100}%` }} />
              <span className={`chart-tip ${i < 2 ? "left-0" : i > days.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`} aria-hidden="true">
                <strong>{count}</strong> {count === 1 ? "reply" : "replies"}
                <span className="block">{shortDate(date)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-2 flex pl-8 text-sm text-[#5b6b8c]" aria-hidden="true">
        {days.map(({ date }, i) => (
          <span key={i} className="flex-1 text-center whitespace-nowrap">
            <span className="-mx-4">{(days.length - 1 - i) % 3 === 0 && shortDate(date)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** One bar split into the decisions made so far; the list below names and counts each part. */
export function DecisionsBar({ approved, waiting, declined }: { approved: number; waiting: number; declined: number }) {
  const total = approved + waiting + declined;
  const parts = [
    { name: "Approved", count: approved, color: "#2f57d4" },
    { name: "Waiting", count: waiting, color: "#5fb0e6" },
    { name: "Declined", count: declined, color: "#b4472f" },
  ];
  return (
    <>
      <div className="mt-5 flex h-4 gap-0.5" aria-hidden="true">
        {total === 0 && <span className="w-full rounded bg-[#e6ebf3]" />}
        {parts.map(({ name, count, color }) => count > 0 && <span key={name} title={`${name}: ${count}`} className="min-w-1.5 first:rounded-l last:rounded-r" style={{ flex: count, background: color }} />)}
      </div>
      <dl className="mt-4 grid gap-2.5">
        {parts.map(({ name, count, color }) => (
          <div key={name} className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-sm" style={{ background: color }} aria-hidden="true" />
            <dt>{name}</dt>
            <dd className="ml-auto font-semibold tabular-nums">{count}</dd>
            <dd className="w-12 text-right text-[#5b6b8c] tabular-nums">{total ? Math.round((count / total) * 100) : 0}%</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function RankedBars({ rows, empty }: { rows: { name: string; count: number }[]; empty: string }) {
  const most = Math.max(1, ...rows.map((row) => row.count));
  if (!rows.length) return <p className="mt-5 text-[#4d5b7c]">{empty}</p>;
  return (
    <dl className="mt-5 grid gap-3.5">
      {rows.map(({ name, count }) => (
        <div key={name} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
          <dt className="truncate" title={name}>{name}</dt>
          <dd className="font-semibold tabular-nums">{count}</dd>
          <dd className="col-span-2 h-2" aria-hidden="true">
            <span className={`block h-full rounded-r ${name === "Others" ? "bg-[#a9b6cc]" : "bg-[#2f57d4]"}`} style={{ width: `${(count / most) * 100}%` }} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
