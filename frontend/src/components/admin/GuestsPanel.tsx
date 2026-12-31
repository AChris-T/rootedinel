"use client";

import { useState } from "react";
import { setGuestStatus, useWeddingData, type Guest, type GuestStatus } from "@/lib/store";
import { InvitationDialog } from "./InvitationDialog";

const FILTERS: { value: GuestStatus | "all"; label: string }[] = [
  { value: "pending", label: "Waiting" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
  { value: "all", label: "All" },
];
const STATUS: Record<GuestStatus, { label: string; style: string }> = {
  pending: { label: "Waiting", style: "bg-[#f3dfb8]" },
  approved: { label: "Approved", style: "bg-[#cfe3c8]" },
  declined: { label: "Declined", style: "bg-[#f0cdc2]" },
};

export function GuestsPanel() {
  const { guests } = useWeddingData();
  const [filter, setFilter] = useState<GuestStatus | "all">("pending");
  const [search, setSearch] = useState("");
  const [inviter, setInviter] = useState("");
  const [viewing, setViewing] = useState<Guest | null>(null);
  const [failed, setFailed] = useState(false);

  const count = (value: GuestStatus | "all") =>
    value === "all" ? guests.length : guests.filter((g) => g.status === value).length;
  const inviters = [...new Set(guests.map((g) => g.invitedBy))].sort((a, b) => a.localeCompare(b));
  const query = search.trim().toLowerCase();
  const shown = guests.filter(
    (g) =>
      (filter === "all" || g.status === filter) &&
      (!inviter || g.invitedBy === inviter) &&
      [g.fullName, g.phone, g.email, g.invitedBy, g.code ?? ""].some((text) => text.toLowerCase().includes(query)),
  );
  const change = (guest: Guest, status: GuestStatus) => setFailed(!setGuestStatus(guest.id, status));

  return (
    <>
      <h1 className="font-display text-4xl">Guest list</h1>
      <p className="mt-2 text-lg">
        {count("pending")} waiting for approval, {count("approved")} approved,{" "}
        {guests.filter((g) => g.checkedInAt).length} checked in.
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {FILTERS.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className="admin-button">
              {label} ({count(value)})
            </button>
          ))}
        </div>
        <div className="min-w-44 flex-1">
          <label htmlFor="search">Search</label>
          <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="admin-field" />
        </div>
        <div className="min-w-44 flex-1">
          <label htmlFor="inviter">Invited by</label>
          <select id="inviter" value={inviter} onChange={(e) => setInviter(e.target.value)} className="admin-field">
            <option value="">Everyone</option>
            {inviters.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
      </div>

      <p role="alert" className="mt-4 text-[#9a2f14] empty:hidden">
        {failed && "That change couldn't be saved because this browser's storage is full. Remove a photo and try again."}
      </p>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-bronze/40 p-8 text-center text-lg">
          {query || inviter ? "No guests match your search." : "No guests here yet."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-bronze/30 border-y border-bronze/30">
          {shown.map((guest) => (
            <li key={guest.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[1.3fr_1.2fr_auto]">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold break-words">{guest.fullName}</h2>
                <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-sm ${STATUS[guest.status].style}`}>
                  {guest.checkedInAt ? "Checked in" : STATUS[guest.status].label}
                </span>
                <p className="mt-2">{guest.phone}</p>
                <p className="break-words">{guest.email || "No email given"}</p>
              </div>
              <div className="min-w-0">
                <p>
                  Invited by <strong className="font-semibold break-words">{guest.invitedBy}</strong>
                </p>
                <p>Relationship: {guest.relationship}</p>
                {guest.message && <p className="mt-2 break-words">“{guest.message}”</p>}
                {guest.status === "approved" && <p className="mt-2 tabular-nums">Code: {guest.code}</p>}
              </div>
              <div className="flex flex-wrap content-start gap-2 md:w-52 md:justify-end">
                {guest.status !== "approved" && (
                  <button type="button" onClick={() => change(guest, "approved")} className="admin-button admin-primary" aria-label={`Approve ${guest.fullName}`}>
                    Approve
                  </button>
                )}
                {guest.status === "approved" && (
                  <button type="button" onClick={() => setViewing(guest)} className="admin-button admin-primary" aria-label={`View invitation for ${guest.fullName}`}>
                    View IV
                  </button>
                )}
                {guest.status !== "declined" && !guest.checkedInAt && (
                  <button type="button" onClick={() => change(guest, "declined")} className="admin-button" aria-label={`Decline ${guest.fullName}`}>
                    Decline
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {viewing && <InvitationDialog guest={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
