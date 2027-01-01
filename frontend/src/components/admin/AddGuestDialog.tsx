"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, problem } from "@/lib/api/client";
import { readForm, RELATIONSHIPS, validate, type Errors } from "@/lib/registration";
import { addGuest } from "@/lib/store";
import type { Guest, Registration } from "@/lib/types";
import { Icon } from "./Icon";

/** Registers a guest who can't, or hasn't, filled in the form on the website. */
export function AddGuestDialog({ inviters, onAdded, onClose }: { inviters: string[]; onAdded: (guest: Guest, approve: boolean) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const element = event.currentTarget;
    const show = (found: Errors) => {
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) (element.elements.namedItem(first) as HTMLElement).focus();
      return Boolean(first);
    };
    const form = readForm(element);
    const approve = new FormData(element).has("approve");
    setFailure("");
    if (show(validate(form))) return;
    setSaving(true);
    try {
      const guest = await addGuest(form);
      dialog.current?.close();
      onAdded(guest, approve);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) show({ email: "This email is already registered. Each guest needs their own." });
      else setFailure(error instanceof ApiError && error.status === 400 ? "Some details weren't accepted. Check them and try again." : problem(error));
    } finally {
      setSaving(false);
    }
  }

  const field = (name: keyof Registration) => ({
    id: `new-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `new-${name}-error` : undefined,
    className: "admin-field",
  });
  const error = (name: keyof Registration) =>
    errors[name] && (
      <p id={`new-${name}-error`} className="mt-1 text-[0.95rem] text-[#9a2f14]">
        {errors[name]}
      </p>
    );

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="add-title"
      className="m-auto max-h-[94dvh] w-[min(94vw,40rem)] overflow-y-auto rounded-2xl bg-paper text-royal-deep backdrop:bg-royal-deep/60"
    >
      <form onSubmit={submit} noValidate autoComplete="off" className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-title" className="font-display text-2xl sm:text-3xl">Add a guest</h2>
            <p className="mt-1 text-[#4d5b7c]">Register someone yourself. Each guest needs their own email.</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mt-1 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:bg-[#f3f6fb]">
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="new-fullName">Full name</label>
            <input {...field("fullName")} autoFocus maxLength={80} required />
            {error("fullName")}
          </div>
          <div>
            <label htmlFor="new-phone">Phone number</label>
            <input {...field("phone")} type="tel" maxLength={25} required />
            {error("phone")}
          </div>
          <div>
            <label htmlFor="new-email">Email address</label>
            <input {...field("email")} type="email" maxLength={120} required />
            {error("email")}
          </div>
          <div>
            <label htmlFor="new-invitedBy">Invited by</label>
            <input {...field("invitedBy")} list="inviters" maxLength={80} required />
            <datalist id="inviters">
              {inviters.map((name) => <option key={name} value={name} />)}
            </datalist>
            {error("invitedBy")}
          </div>
          <div>
            <label htmlFor="new-relationship">Relationship to the inviter</label>
            <select {...field("relationship")} defaultValue="" required>
              <option value="" disabled>Choose one</option>
              {RELATIONSHIPS.map((name) => <option key={name}>{name}</option>)}
            </select>
            {error("relationship")}
          </div>
        </div>

        <label className="mt-5 mb-0 flex! cursor-pointer items-center gap-3 rounded-xl bg-[#f3f6fb] p-4">
          <input type="checkbox" name="approve" defaultChecked className="size-5 shrink-0 accent-royal" />
          Approve now and create their invitation
        </label>

        <p role="alert" className="mt-4 text-[#9a2f14] empty:hidden">{failure}</p>
        <div className="mt-6 flex gap-2.5">
          <button type="submit" aria-disabled={saving} className="admin-button admin-primary flex-1 aria-disabled:opacity-60">
            {saving ? "Adding…" : "Add guest"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()} className="admin-button flex-1">Cancel</button>
        </div>
      </form>
    </dialog>
  );
}
