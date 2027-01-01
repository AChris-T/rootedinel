"use client";

import { lazy, Suspense, useState, type FormEvent } from "react";
import { problem } from "@/lib/api/client";
import { summarise, timeOf } from "@/lib/guestList";
import { checkIn, useAdmin } from "@/lib/store";
import type { CheckIn } from "@/lib/types";
import { Icon } from "./Icon";
import { Avatar, Card, PageHeader } from "./ui";

// Only loaded at the door, because reading QR codes takes a fair amount of code.
const Scanner = lazy(() => import("./Scanner").then((file) => ({ default: file.Scanner })));

export function CheckInPanel() {
  const { guests, updatedAt } = useAdmin();
  const { approved, arrived } = summarise(guests, updatedAt);
  const latest = guests.filter((g) => g.checkedInAt).sort((a, b) => b.checkedInAt!.localeCompare(a.checkedInAt!)).slice(0, 8);
  const [outcome, setOutcome] = useState<CheckIn | null>(null);
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);

  /** Checks one code and shows the answer. Says whether the server could be asked. */
  async function check(code: string) {
    setBusy(true);
    setOutcome(null);
    setFailure("");
    try {
      setOutcome(await checkIn(code));
      return true;
    } catch (error) {
      setFailure(problem(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const code = String(new FormData(form).get("code") ?? "");
    if (!code.trim() || busy) return;
    // After a failure the code stays in the box, ready to try again.
    if (await check(code)) form.reset();
  }

  const guest = outcome?.guest;
  const look = {
    admitted: { title: "Welcome", icon: "approve", style: "bg-[#ddf3e5] text-[#14603a]" },
    "already-used": { title: "Already checked in", icon: "clock", style: "bg-[#fff2d9] text-[#7a4a00]" },
    "not-valid": { title: "Not a valid invitation", icon: "close", style: "bg-[#fbe7e1] text-[#8f2f15]" },
  } as const;
  const shown = outcome && look[outcome.result];

  const answer = (
    <div role="status" id="outcome">
      {failure && <p className="rounded-2xl bg-[#fbe7e1] p-6 text-lg text-[#8f2f15]">{failure}</p>}
      {shown && (
        <div className={`flex gap-5 rounded-2xl p-6 sm:p-8 ${shown.style}`}>
          <Icon name={shown.icon} className="size-12" />
          <div className="min-w-0">
            <p className="font-display text-3xl sm:text-4xl">{shown.title}</p>
            {guest ? (
              <>
                <p className="mt-2 text-xl font-semibold wrap-anywhere">{guest.fullName}</p>
                <p className="text-lg">
                  {guest.relationship}, invited by {guest.invitedBy}
                  {outcome.result === "already-used" && guest.checkedInAt && `. This code was used at ${timeOf(guest.checkedInAt)}`}
                </p>
              </>
            ) : (
              <p className="mt-2 text-lg">This code doesn&apos;t belong to an approved guest. Look for their name under Guests.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <PageHeader title="Check-in">Check guests in as they arrive. Every code works once.</PageHeader>

      <div className="mt-7 grid items-start gap-3 sm:gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-3 sm:gap-5">
          <Card
            title="Invitation code"
            note="Type the code, or scan the guest's QR code."
            action={
              !scanning && (
                <button
                  type="button"
                  onClick={() => {
                    setOutcome(null);
                    setFailure("");
                    setScanning(true);
                  }}
                  className="admin-button shrink-0"
                >
                  <Icon name="checkIn" className="size-5" />
                  Scan QR
                </button>
              )
            }
          >
            {scanning && (
              <Suspense fallback={<p className="mt-5">Opening the scanner…</p>}>
                <Scanner onCode={check} onClose={() => setScanning(false)}>
                  {answer}
                </Scanner>
              </Suspense>
            )}
            <form onSubmit={submit} className="mt-5 flex flex-wrap gap-3">
              <input id="code" name="code" aria-label="Invitation code" autoFocus autoComplete="off" autoCapitalize="characters" placeholder="REL27-" className="admin-field field-code" />
              <button type="submit" className="admin-button admin-primary px-7 max-sm:w-full">
                {busy ? "Checking…" : "Check in"}
              </button>
            </form>
          </Card>
          {!scanning && answer}
        </div>

        <Card title="Arrivals" note="Updates every 20 seconds">
          <p className="mt-5">
            <span className="text-5xl font-semibold tabular-nums">{arrived}</span>
            <span className="ml-2 text-lg text-[#4d5b7c]">of {approved} approved</span>
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#dfe7f5]" role="progressbar" aria-label="Guests checked in" aria-valuemin={0} aria-valuemax={approved} aria-valuenow={arrived}>
            <div className="h-full rounded-full bg-[#2f57d4]" style={{ width: `${approved ? (arrived / approved) * 100 : 0}%` }} />
          </div>
          {latest.length === 0 ? (
            <p className="mt-6 text-[#4d5b7c]">The latest arrivals appear here.</p>
          ) : (
            <ul className="mt-5 divide-y divide-[#e6ebf3]">
              {latest.map((g) => (
                <li key={g.id} className="flex items-center gap-3.5 py-3">
                  <Avatar name={g.fullName} />
                  <p className="min-w-0 flex-1 font-medium wrap-anywhere">{g.fullName}</p>
                  <p className="text-[#4d5b7c] tabular-nums">{timeOf(g.checkedInAt!)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
