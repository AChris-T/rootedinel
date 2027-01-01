"use client";

import { useState, type FormEvent } from "react";
import { checkIn, type CheckIn } from "@/lib/store";

export function CheckInPanel() {
  const [outcome, setOutcome] = useState<CheckIn | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const code = String(new FormData(form).get("code") ?? "");
    if (!code.trim()) return;
    setOutcome(checkIn(code));
    form.reset();
  }

  const guest = outcome?.guest;
  return (
    <>
      <h1 className="font-display text-4xl">Check-in</h1>
      <p className="mt-2 max-w-2xl text-lg">
        Type the code from a guest&apos;s invitation, or click in the box and use a handheld QR scanner. Each code works once.
      </p>
      <form onSubmit={submit} className="mt-6 flex max-w-xl flex-wrap items-end gap-3">
        <div className="min-w-52 flex-1">
          <label htmlFor="code">Invitation code</label>
          <input id="code" name="code" autoFocus autoComplete="off" autoCapitalize="characters" placeholder="REL27-" className="admin-field text-xl uppercase" />
        </div>
        <button type="submit" className="admin-button admin-primary">
          Check in
        </button>
      </form>
      <div role="status" className="mt-6 max-w-xl">
        {outcome && (
          <div className={`rounded-2xl p-6 ${outcome.result === "admitted" ? "bg-[#cfe3c8]" : outcome.result === "already-used" ? "bg-[#e3e9f2]" : "bg-[#f0cdc2]"}`}>
            <p className="font-display text-3xl">
              {outcome.result === "admitted" ? "Welcome" : outcome.result === "already-used" ? "Already checked in" : "Not a valid invitation"}
            </p>
            <p className="mt-2 text-lg">
              {guest
                ? `${guest.fullName}, invited by ${guest.invitedBy}.${
                    guest.checkedInAt ? ` This code was used at ${new Date(guest.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.` : ""
                  }`
                : "This code doesn't belong to an approved guest. Check the spelling, or search the guest list by name."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
