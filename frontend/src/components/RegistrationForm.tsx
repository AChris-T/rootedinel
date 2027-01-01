"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, problem } from "@/lib/api/client";
import { registerGuest } from "@/lib/store";
import type { Registration } from "@/lib/types";
import Image from "next/image";
import { Berries, Flower, Leaf, Stem } from "./Botanicals";
import { Kinetic, Scene } from "./Scene";

const RELATIONSHIPS = ["Family", "Friend", "Colleague", "Church member", "Schoolmate", "Neighbour", "Other"];

type Errors = Partial<Record<keyof Registration, string>>;

function validate(form: Registration): Errors {
  const errors: Errors = {};
  if (form.fullName.length < 3) errors.fullName = "Enter your full name.";
  const digits = form.phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15 || /[^\d\s()+-]/.test(form.phone)) {
    errors.phone = "Enter a full phone number, such as 0803 123 4567.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Enter a complete email address, such as name@example.com.";
  }
  if (!form.invitedBy) errors.invitedBy = "Enter the name of the person who invited you.";
  if (!form.relationship) errors.relationship = "Choose your relationship to the person who invited you.";
  return errors;
}

export function RegistrationForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);
  const [registered, setRegistered] = useState<Registration | null>(null);
  const thanks = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (registered) thanks.current?.focus();
  }, [registered]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const element = event.currentTarget;
    const values = new FormData(element);
    const get = (name: string) => String(values.get(name) ?? "").trim();
    const form: Registration = {
      fullName: get("fullName"),
      phone: get("phone"),
      email: get("email"),
      invitedBy: get("invitedBy"),
      relationship: get("relationship"),
      message: get("message"),
    };
    const found = validate(form);
    setErrors(found);
    setFailure("");
    const first = Object.keys(found)[0];
    if (first) {
      (element.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    setSending(true);
    try {
      await registerGuest(form);
      setRegistered(form);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 409) {
        setErrors({ email: "This email is already registered. Each guest needs their own." });
        (element.elements.namedItem("email") as HTMLElement).focus();
      }
      else if (status === 400) setFailure("Some details weren't accepted. Check them and try again.");
      else if (status === 429) setFailure("Too many replies came from your network just now. Please try again in an hour.");
      else setFailure(problem(error));
    } finally {
      setSending(false);
    }
  }

  const field = (name: keyof Registration) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: "field",
  });
  const error = (name: keyof Registration) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 text-sm text-[#9a2f14]">
        {errors[name]}
      </p>
    );

  return (
    <Scene id="rsvp" mode="pass" label="RSVP" className="reply">
      <div className="reply-photo">
        <Image src="/photos/ring.webp" alt="The couple laughing as she holds her engagement ring out to the camera" fill sizes="(width >= 64rem) 50vw, 100vw" />
      </div>
      <div className="reply-card paced">
        <svg viewBox="0 0 200 200" className="reply-flowers" aria-hidden="true">
          <Stem d="M20 60Q80 70 120 110M120 110Q160 140 170 200" />
          <Leaf base={[60, 68]} tip={[-20, 20]} width={0.38} />
          <Leaf base={[64, 70]} tip={[6, 128]} width={0.36} />
          <Leaf base={[160, 150]} tip={[214, 232]} width={0.36} />
          <Berries at={[90, 80]} rotate={52} scale={0.6} />
          <Flower at={[122, 104]} size={62} />
        </svg>
        <h2 className="reply-title font-script text-cobalt">
          <Kinetic text="Will you join us?" effect="wave" />
        </h2>
        <p className="mt-[1.4svh] text-base lg:pr-24 lg:text-lg">
          <Kinetic text="Fill in one card for each guest, with their own email. Once we confirm your details, your personal invitation will follow." effect="lift" />
        </p>

      {registered ? (
        <div ref={thanks} tabIndex={-1} className="mt-10 outline-none">
          <h3 className="font-display text-3xl text-balance break-words">Thank you, {registered.fullName}</h3>
          <p className="mt-4 text-lg">
            Your registration has been received and is waiting for approval. Your invitation, with its own entry code,
            will follow to {registered.email} once it is approved.
          </p>
          <button type="button" onClick={() => setRegistered(null)} className="button button-outline mt-8">
            Register another guest
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="reply-form">
          <div className="col-span-2">
            <label htmlFor="fullName">Full name</label>
            <input {...field("fullName")} autoComplete="name" maxLength={80} required />
            {error("fullName")}
          </div>
          <div>
            <label htmlFor="phone">Phone number</label>
            <input {...field("phone")} type="tel" autoComplete="tel" maxLength={25} required />
            {error("phone")}
          </div>
          <div>
            <label htmlFor="email">Email address</label>
            <input {...field("email")} type="email" autoComplete="email" maxLength={120} required />
            {error("email")}
          </div>
          <div>
            <label htmlFor="invitedBy">Who invited you?</label>
            <input {...field("invitedBy")} maxLength={80} required />
            {error("invitedBy")}
          </div>
          <div>
            <label htmlFor="relationship">Relationship to your inviter</label>
            <select {...field("relationship")} defaultValue="" required>
              <option value="" disabled>
                Choose one
              </option>
              {RELATIONSHIPS.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            {error("relationship")}
          </div>
          <div className="col-span-2">
            <label htmlFor="message">Message to the couple (optional)</label>
            <textarea {...field("message")} rows={2} maxLength={500} />
          </div>
          <div className="col-span-2">
            <button type="submit" aria-disabled={sending} className="button button-royal aria-disabled:opacity-70">
              {sending ? "Sending…" : "Send my reply"}
            </button>
            <p role="alert" className="mt-2 text-[#9a2f14] empty:mt-0">
              {failure}
            </p>
          </div>
        </form>
      )}
      </div>
    </Scene>
  );
}
