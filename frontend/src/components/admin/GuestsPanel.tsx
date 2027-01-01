"use client";

import { useState } from "react";
import { exportGuests, shortDate } from "@/lib/guestList";
import { useAdmin } from "@/lib/store";
import { dismiss, notify } from "@/lib/toast";
import type { Guest } from "@/lib/types";
import { AddGuestDialog } from "./AddGuestDialog";
import { GuestDrawer } from "./GuestDrawer";
import { Icon } from "./Icon";
import { InvitationDialog } from "./InvitationDialog";
import { Avatar, PageHeader, StateBadge } from "./ui";
import { useGuestStatus } from "./useGuestStatus";

const TABS = {
  All: () => true,
  Waiting: (g) => g.status === "pending",
  Approved: (g) => g.status === "approved",
  "Checked in": (g) => Boolean(g.checkedInAt),
  Declined: (g) => g.status === "declined",
} satisfies Record<string, (guest: Guest) => boolean>;
type Tab = keyof typeof TABS;

const SORTS = {
  newest: { label: "Newest first", compare: (a, b) => b.registeredAt.localeCompare(a.registeredAt) },
  oldest: { label: "Oldest first", compare: (a, b) => a.registeredAt.localeCompare(b.registeredAt) },
  name: { label: "Name, A to Z", compare: (a, b) => a.fullName.localeCompare(b.fullName) },
  inviter: { label: "Inviter, A to Z", compare: (a, b) => a.invitedBy.localeCompare(b.invitedBy) },
} satisfies Record<string, { label: string; compare: (a: Guest, b: Guest) => number }>;
const PER_PAGE = 20;

export function GuestsPanel() {
  const { guests } = useAdmin();
  const { busy, change } = useGuestStatus();
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const [inviter, setInviter] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("newest");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [cardId, setCardId] = useState<string | null>(null);

  const inviters = [...new Set(guests.map((g) => g.invitedBy))].sort((a, b) => a.localeCompare(b));
  const query = search.trim().toLowerCase();
  const shown = guests
    .filter(
      (g) =>
        TABS[tab](g) &&
        (!inviter || g.invitedBy === inviter) &&
        [g.fullName, g.phone, g.email, g.invitedBy, g.code ?? ""].some((text) => text.toLowerCase().includes(query)),
    )
    .sort(SORTS[sort].compare);
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  // Approving the last guest on a page can leave it empty.
  const current = Math.min(page, pages - 1);
  const rows = shown.slice(current * PER_PAGE, (current + 1) * PER_PAGE);
  const open = guests.find((g) => g.id === openId);
  const card = guests.find((g) => g.id === cardId);
  /** Any change to what is listed starts again from the first page. */
  const from = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(0);
  };

  return (
    <>
      <PageHeader
        title="Guests"
        actions={
          <>
            <button type="button" onClick={() => exportGuests(shown)} disabled={!shown.length} className="admin-button">
              <Icon name="download" className="size-5" />
              Export {shown.length === guests.length ? "all" : "these"}
            </button>
            <button type="button" onClick={() => setAdding(true)} className="admin-button admin-primary">
              <Icon name="add" className="size-5" />
              Add guest
            </button>
          </>
        }
      >
        Approve replies, find a guest and send their invitation.
      </PageHeader>

      <div className="admin-card mt-7 overflow-hidden">
        <div role="group" aria-label="Show" className="flex gap-1 overflow-x-auto border-b border-[#e6ebf3] px-3 sm:px-4">
          {(Object.keys(TABS) as Tab[]).map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => from(setTab)(name)} className="guest-tab">
              {name}
              <span className="rounded-full bg-[#eef2f8] px-2 text-sm tabular-nums">{guests.filter(TABS[name]).length}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto] sm:p-5">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-[#5b6b8c]" />
            <input type="search" aria-label="Search guests" placeholder="Search name, phone, email or code" value={search} onChange={(e) => from(setSearch)(e.target.value)} className="admin-field field-search" />
          </div>
          <select aria-label="Invited by" value={inviter} onChange={(e) => from(setInviter)(e.target.value)} className="admin-field sm:max-w-56">
            <option value="">All inviters</option>
            {inviters.map((name) => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="Order" value={sort} onChange={(e) => from(setSort)(e.target.value as keyof typeof SORTS)} className="admin-field">
            {Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        {rows.length === 0 ? (
          <div className="border-t border-[#e6ebf3] px-5 py-16 text-center">
            <Icon name="guests" className="mx-auto size-10 text-[#8fa3c7]" />
            <p className="mt-3 font-semibold">{guests.length ? "No guests match" : "No replies yet"}</p>
            <p className="text-[#4d5b7c]">{guests.length ? "Try another word, inviter or tab." : "Guests appear here as soon as they fill in the form on the website."}</p>
          </div>
        ) : (
          <table className="guest-table">
            <thead>
              <tr>
                <th scope="col">Guest</th>
                <th scope="col" className="max-md:hidden">Invited by</th>
                <th scope="col" className="max-sm:hidden">Status</th>
                <th scope="col" className="max-xl:hidden">Replied</th>
                <th scope="col" className="max-xl:hidden">Code</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((guest) => (
                <tr key={guest.id}>
                  <td>
                    <button type="button" onClick={() => {
                        // An earlier message may be about somebody else.
                        dismiss();
                        setOpenId(guest.id);
                      }} className="flex cursor-pointer items-center gap-3.5 text-left" aria-label={`Details for ${guest.fullName}`}>
                      <Avatar name={guest.fullName} />
                      <span className="min-w-0">
                        <span className="block font-semibold wrap-anywhere hover:underline">{guest.fullName}</span>
                        <span className="block text-[0.95rem] text-[#4d5b7c]">{guest.phone}</span>
                        <span className="mt-1 block sm:hidden"><StateBadge guest={guest} /></span>
                      </span>
                    </button>
                  </td>
                  <td className="max-md:hidden">
                    <span className="block wrap-anywhere">{guest.invitedBy}</span>
                    <span className="block text-[0.95rem] text-[#4d5b7c]">{guest.relationship}</span>
                  </td>
                  <td className="max-sm:hidden"><StateBadge guest={guest} /></td>
                  <td className="whitespace-nowrap max-xl:hidden">{shortDate(guest.registeredAt)}</td>
                  <td className="whitespace-nowrap tabular-nums max-xl:hidden">{guest.code ?? <span className="text-[#5b6b8c]">None yet</span>}</td>
                  <td>
                    <div className="flex justify-end gap-2 max-sm:flex-col">
                      {guest.status === "approved" ? (
                        <button type="button" onClick={() => setCardId(guest.id)} className="admin-button" aria-label={`View invitation for ${guest.fullName}`}>Invitation</button>
                      ) : (
                        <button type="button" disabled={busy === guest.id} onClick={() => change(guest, "approved")} className="admin-button admin-primary" aria-label={`Approve ${guest.fullName}`}>Approve</button>
                      )}
                      {guest.status === "pending" && (
                        <button type="button" disabled={busy === guest.id} onClick={() => change(guest, "declined")} className="admin-button" aria-label={`Decline ${guest.fullName}`}>Decline</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6ebf3] px-4 py-3.5 sm:px-5">
          <p className="text-[0.95rem] text-[#4d5b7c]">
            {shown.length ? `${current * PER_PAGE + 1} to ${current * PER_PAGE + rows.length} of ${shown.length}` : "0 guests"}
          </p>
          {pages > 1 && (
            <div className="flex gap-2">
              <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className="admin-button">Previous</button>
              <button type="button" disabled={current === pages - 1} onClick={() => setPage(current + 1)} className="admin-button">Next</button>
            </div>
          )}
        </div>
      </div>

      {adding && (
        <AddGuestDialog
          inviters={inviters}
          onClose={() => setAdding(false)}
          onAdded={(guest, approve) => (approve ? void change(guest, "approved") : notify(`${guest.fullName} was added, and is waiting for approval.`))}
        />
      )}
      {open && !card && (
        <GuestDrawer key={open.id} guest={open} busy={busy === open.id} onChange={(status) => change(open, status)} onInvitation={() => setCardId(open.id)} onClose={() => setOpenId(null)} />
      )}
      {card && <InvitationDialog guest={card} onClose={() => setCardId(null)} />}
    </>
  );
}
