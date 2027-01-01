"use client";

import { exportGuests, repliesByDay, shortDate, summarise, topValues } from "@/lib/guestList";
import { useAdmin } from "@/lib/store";
import { wedding } from "@/lib/wedding";
import { DecisionsBar, RankedBars, RepliesChart } from "./charts";
import { Icon, type IconName } from "./Icon";
import { Avatar, Card, PageHeader } from "./ui";
import { useGuestStatus } from "./useGuestStatus";

const WEDDING_DAY = new Date(+wedding.date.slice(0, 4), +wedding.date.slice(4, 6) - 1, +wedding.date.slice(6));

function countdown(now: number) {
  const days = Math.round((WEDDING_DAY.getTime() - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days > 1) return { big: String(days), small: "days to go" };
  if (days === 1) return { big: "1", small: "day to go" };
  return days === 0 ? { big: "Today", small: "is the day" } : { big: "Married", small: "Congratulations!" };
}

export function OverviewPanel() {
  const { guests, updatedAt } = useAdmin();
  const { busy, change } = useGuestStatus();
  const sum = summarise(guests, updatedAt);
  const waiting = guests.filter((g) => g.status === "pending");
  const messages = guests.filter((g) => g.message).slice(0, 4);
  const { big, small } = countdown(updatedAt);

  const figures: { label: string; value: number; note: string; icon: IconName }[] = [
    { label: "Total replies", value: sum.replies, note: `${sum.thisWeek} in the last 7 days`, icon: "guests" },
    { label: "Waiting for approval", value: sum.waiting, note: sum.waiting ? "Need your decision" : "All caught up", icon: "clock" },
    { label: "Approved", value: sum.approved, note: `${sum.notSent} not emailed`, icon: "approve" },
    { label: "Checked in", value: sum.arrived, note: `of ${sum.approved} approved`, icon: "checkIn" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        actions={
          <>
            <button type="button" onClick={() => exportGuests(guests)} disabled={!guests.length} className="admin-button">
              <Icon name="download" className="size-5" />
              Export guests
            </button>
            <a href="#check-in" className="admin-button admin-primary">
              <Icon name="checkIn" className="size-5" />
              Check in a guest
            </a>
          </>
        }
      >
        Replies, approvals and arrivals for {wedding.partnerOne} and {wedding.partnerTwo}.
      </PageHeader>

      <dl className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {figures.map(({ label, value, note, icon }) => (
          <div key={label} className="admin-card p-4 sm:p-5">
            <dt className="flex items-start justify-between gap-2 font-medium text-[#4d5b7c]">
              {label}
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e9effb] text-royal max-sm:hidden">
                <Icon name={icon} className="size-5" />
              </span>
            </dt>
            <dd className="mt-1 text-4xl font-semibold tabular-nums">{value}</dd>
            <dd className="mt-1.5 text-[0.95rem] text-[#4d5b7c]">{note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 grid gap-3 sm:mt-5 sm:gap-5 xl:grid-cols-3">
        <Card title="Replies" note="Each of the last 14 days" className="xl:col-span-2">
          <RepliesChart days={repliesByDay(guests, updatedAt)} />
        </Card>

        <section className="relative isolate flex min-h-64 flex-col justify-between overflow-hidden rounded-2xl bg-royal-deep bg-[linear-gradient(rgb(12_26_82/0.55),rgb(12_26_82/0.8)),url(/satin-royal.webp)] bg-cover p-6 text-paper">
          <h2 className="text-lg font-semibold">The wedding day</h2>
          <p>
            <span className="font-display text-7xl leading-none">{big}</span>
            <span className="ml-3 text-xl">{small}</span>
          </p>
          <p>
            <span className="block font-semibold">{wedding.dateLabel}</span>
            <span className="text-silver">{wedding.venue}, {wedding.town}</span>
          </p>
        </section>

        <Card
          title="Waiting for approval"
          note={waiting.length ? "Newest first" : undefined}
          className="xl:col-span-2"
          action={waiting.length > 0 && <a href="#guests" className="font-semibold text-royal hover:underline">See all {waiting.length}</a>}
        >
          {waiting.length === 0 ? (
            <div className="m-auto py-10 text-center">
              <Icon name="approve" className="mx-auto size-10 text-[#8fa3c7]" />
              <p className="mt-3 font-semibold">Nobody is waiting</p>
              <p className="text-[#4d5b7c]">New replies appear here by themselves.</p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#e6ebf3]">
              {waiting.slice(0, 5).map((guest) => (
                <li key={guest.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5">
                  <Avatar name={guest.fullName} />
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold break-words">{guest.fullName}</p>
                    <p className="text-[0.95rem] break-words text-[#4d5b7c]">{guest.relationship}, invited by {guest.invitedBy}</p>
                  </div>
                  <p className="text-[0.95rem] text-[#4d5b7c] max-sm:hidden">{shortDate(guest.registeredAt)}</p>
                  <div className="flex gap-2">
                    <button type="button" disabled={busy === guest.id} onClick={() => change(guest, "approved")} aria-label={`Approve ${guest.fullName}`} className="admin-button admin-primary">Approve</button>
                    <button type="button" disabled={busy === guest.id} onClick={() => change(guest, "declined")} aria-label={`Decline ${guest.fullName}`} className="admin-button">Decline</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Messages to the couple" note="The latest few">
          {messages.length === 0 ? (
            <p className="mt-5 text-[#4d5b7c]">Messages appear with the first replies.</p>
          ) : (
            <ul className="mt-4 grid gap-4">
              {messages.map((guest) => (
                <li key={guest.id}>
                  <p className="line-clamp-3 break-words">“{guest.message}”</p>
                  <p className="text-[0.95rem] text-[#4d5b7c]">{guest.fullName}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Who is inviting" note="Replies for each inviter">
          <RankedBars rows={topValues(guests, "invitedBy")} empty="Names appear with the first replies." />
        </Card>
        <Card title="How they know you" note="Replies for each relationship">
          <RankedBars rows={topValues(guests, "relationship")} empty="Relationships appear with the first replies." />
        </Card>
        <Card title="Decisions" note="All replies so far">
          <DecisionsBar {...sum} />
        </Card>
      </div>
    </>
  );
}
