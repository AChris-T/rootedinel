"use client";

import { useEffect, useRef } from "react";
import { fullDate, whatsAppLink } from "@/lib/guestList";
import { useToast } from "@/lib/toast";
import type { Guest, GuestStatus } from "@/lib/types";
import { Icon } from "./Icon";
import { Avatar, StateBadge } from "./ui";

/** Everything about one guest, in a panel at the side. */
export function GuestDrawer({
  guest,
  busy,
  onChange,
  onInvitation,
  onClose,
}: {
  guest: Guest;
  busy: boolean;
  onChange: (status: GuestStatus) => void;
  onInvitation: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const steps = [
    { label: "Replied", at: guest.registeredAt },
    { label: guest.email ? "Invitation emailed" : "Invitation emailed (no address given)", at: guest.invitationSentAt },
    { label: "Checked in", at: guest.checkedInAt },
  ];
  const link = "flex items-center gap-3 rounded-xl border border-[#dde4ef] px-4 py-3 font-medium break-all hover:bg-[#f3f6fb]";

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // A click on the dimmed page lands on the dialog itself.
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      aria-labelledby="guest-name"
      className="guest-drawer bg-paper text-royal-deep"
    >
      <div className="flex min-h-full flex-col p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <Avatar name={guest.fullName} large />
          <div className="min-w-0 flex-1">
            <h2 id="guest-name" className="font-display text-2xl wrap-anywhere">{guest.fullName}</h2>
            <p className="mt-1.5"><StateBadge guest={guest} /></p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mt-1 -mr-2 grid size-11 cursor-pointer place-items-center rounded-xl hover:bg-[#f3f6fb]">
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-7 grid gap-2.5">
          <a href={`tel:${guest.phone.replace(/[^\d+]/g, "")}`} className={link}>
            <Icon name="phone" className="size-5 text-royal" />
            {guest.phone}
          </a>
          <a href={whatsAppLink(guest.phone)} target="_blank" rel="noreferrer" className={link}>
            <Icon name="chat" className="size-5 text-royal" />
            Message on WhatsApp
          </a>
          {guest.email && (
            <a href={`mailto:${guest.email}`} className={link}>
              <Icon name="mail" className="size-5 text-royal" />
              {guest.email}
            </a>
          )}
        </div>

        <dl className="mt-7 grid grid-cols-2 gap-5">
          {[["Invited by", guest.invitedBy], ["Relationship", guest.relationship], ["Entry code", guest.code ?? "Given on approval"]].map(([name, value]) => (
            <div key={name} className="min-w-0">
              <dt className="text-[0.95rem] text-[#4d5b7c]">{name}</dt>
              <dd className="font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>

        {guest.message && (
          <div className="mt-7 rounded-xl bg-[#f3f6fb] p-5">
            <h3 className="text-[0.95rem] text-[#4d5b7c]">Message to the couple</h3>
            <p className="mt-1 break-words whitespace-pre-line">“{guest.message}”</p>
          </div>
        )}

        <h3 className="mt-8 font-semibold">Progress</h3>
        <ol className="mt-3">
          {steps.map(({ label, at }) => (
            <li key={label} className="drawer-step" data-done={at ? "" : undefined}>
              <p className="font-medium">{label}</p>
              <p className="text-[0.95rem] text-[#4d5b7c]">{at ? fullDate(at) : "Not yet"}</p>
            </li>
          ))}
        </ol>

        {/* The page's own message is out of sight behind this panel. */}
        <p role="status" className={`mt-6 rounded-xl px-4 py-3 empty:hidden ${toast?.failed ? "bg-[#fbe7e1] text-[#8f2f15]" : "bg-[#e3eafc]"}`}>{toast?.text}</p>

        <div className="mt-auto flex gap-2.5 pt-6">
          {guest.status === "approved" ? (
            <button type="button" onClick={onInvitation} className="admin-button admin-primary flex-1">Open invitation card</button>
          ) : (
            <button type="button" disabled={busy} onClick={() => onChange("approved")} className="admin-button admin-primary flex-1">Approve</button>
          )}
          {guest.status !== "declined" && !guest.checkedInAt && (
            <button type="button" disabled={busy} onClick={() => onChange("declined")} className="admin-button flex-1">Decline</button>
          )}
        </div>
      </div>
    </dialog>
  );
}
