import type { Guest } from "./types";

export type State = "waiting" | "approved" | "declined" | "arrived";

/** What the admin page calls a guest's status. Arriving counts as its own step. */
export const stateOf = (guest: Guest): State =>
  guest.checkedInAt ? "arrived" : guest.status === "pending" ? "waiting" : guest.status;

export function summarise(guests: Guest[], now: number) {
  const week = now - 7 * 86_400_000;
  const count = (test: (guest: Guest) => boolean) => guests.filter(test).length;
  return {
    replies: guests.length,
    thisWeek: count((g) => Date.parse(g.registeredAt) >= week),
    waiting: count((g) => g.status === "pending"),
    approved: count((g) => g.status === "approved"),
    declined: count((g) => g.status === "declined"),
    arrived: count((g) => Boolean(g.checkedInAt)),
    notSent: count((g) => g.status === "approved" && !g.invitationSentAt),
  };
}

/** Replies on each of the last `days` days, oldest first, with quiet days as zero. */
export function repliesByDay(guests: Guest[], now: number, days = 14) {
  const totals = new Map<string, number>();
  for (const { registeredAt } of guests) {
    const day = new Date(registeredAt).toDateString();
    totals.set(day, (totals.get(day) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (days - 1 - i));
    return { date, count: totals.get(date.toDateString()) ?? 0 };
  });
}

/** The commonest answers to one question, with the rest gathered under "Others". */
export function topValues(guests: Guest[], key: "invitedBy" | "relationship", limit = 5) {
  const totals = new Map<string, { name: string; count: number }>();
  for (const guest of guests) {
    const name = guest[key].trim();
    // "Oluwaferanmi" and "oluwaferanmi " are one person.
    const entry = totals.get(name.toLowerCase()) ?? { name, count: 0 };
    totals.set(name.toLowerCase(), { ...entry, count: entry.count + 1 });
  }
  const all = [...totals.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (all.length <= limit + 1) return all;
  return [...all.slice(0, limit), { name: "Others", count: all.slice(limit).reduce((sum, { count }) => sum + count, 0) }];
}

export const shortDate = (value: string | Date) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const timeOf = (value: string | number) => new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
export const fullDate = (value: string) => `${new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, ${timeOf(value)}`;

/** "0803 123 4567" and "+234 803 123 4567" both become a WhatsApp chat link. */
export function whatsAppLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}`;
}

const COLUMNS: [string, (guest: Guest) => string][] = [
  ["Name", (g) => g.fullName],
  ["Phone", (g) => g.phone],
  ["Email", (g) => g.email],
  ["Invited by", (g) => g.invitedBy],
  ["Relationship", (g) => g.relationship],
  ["Status", stateOf],
  ["Code", (g) => g.code ?? ""],
  ["Replied", (g) => fullDate(g.registeredAt)],
  ["Checked in", (g) => (g.checkedInAt ? fullDate(g.checkedInAt) : "")],
  ["Message", (g) => g.message],
];

/** Downloads the guests as a file Excel and Google Sheets can open. */
export function exportGuests(guests: Guest[]) {
  // A leading apostrophe stops a spreadsheet running a guest's text as a formula.
  const cell = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
  const rows = [COLUMNS.map(([name]) => name), ...guests.map((guest) => COLUMNS.map(([, read]) => read(guest)))];
  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "Wedding guests.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
