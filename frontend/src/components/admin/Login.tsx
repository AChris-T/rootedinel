"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { problem } from "@/lib/api/client";
import { logIn, refreshAdmin, useAdmin } from "@/lib/store";
import { monogram, wedding } from "@/lib/wedding";
import { BotanicalDefs, Berries, Flower, Leaf, Stem } from "../Botanicals";
import { Logo } from "../Logo";
import { Icon } from "./Icon";

export function Login() {
  const { session } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    if (!password || busy) return;
    setBusy(true);
    setFailure("");
    try {
      await logIn(password);
    } catch (error) {
      setFailure(problem(error));
      setBusy(false);
    }
  }

  return (
    <main className="login admin bg-paper text-royal-deep">
      <BotanicalDefs />
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 400 400" className="login-flowers">
          <Stem d="M-10 -10Q90 40 150 130M-10 -10Q40 120 60 220M60 60Q160 70 250 50" />
          <Leaf base={[140, 110]} tip={[215, 205]} width={0.34} />
          <Leaf base={[58, 190]} tip={[92, 325]} width={0.32} />
          <Leaf base={[190, 62]} tip={[330, 78]} width={0.3} />
          <Leaf base={[50, 170]} tip={[-10, 290]} width={0.34} />
          <Berries at={[110, 120]} rotate={215} scale={0.9} />
          <Flower at={[86, 92]} size={104} />
          <Flower at={[208, 44]} size={66} />
          <Flower at={[34, 212]} size={56} />
        </svg>
        <div className="login-couple">
          <Image src="/photos/embrace-mono.webp" alt="" fill sizes="(width >= 64rem) 40vw, 80vw" className="object-cover object-[50%_20%]" />
        </div>
      </div>

      <div className="login-card">
        <p className="flex flex-col items-center gap-1 font-display text-2xl text-royal">
          <Logo className="h-20 w-auto" />
          {monogram}
        </p>
        <h1 className="mt-4 text-center font-display text-[2rem] leading-tight">Welcome back</h1>
        {session === "checking" && <p className="mt-3 text-center">Opening the dashboard…</p>}
        {session === "unreachable" && (
          <>
            <p role="alert" className="mt-3 text-center text-pretty">
              The server isn&apos;t answering. It may be waking up, which can take a minute.
            </p>
            <button type="button" onClick={() => void refreshAdmin()} className="admin-button admin-primary mt-8 w-full py-3">
              Try again
            </button>
          </>
        )}
        {session === "out" && (
          <>
            <p className="mt-2 text-center text-balance text-[#4d5b7c]">
              Manage the guests, invitations, story and photos for {wedding.partnerOne} &amp; {wedding.partnerTwo}.
            </p>
            <form onSubmit={submit} className="mt-9">
              <label htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  required
                  placeholder="Enter your password"
                  aria-invalid={failure ? true : undefined}
                  aria-describedby={failure ? "login-error" : undefined}
                  className="admin-field"
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  aria-label={visible ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-[#5b6b8c] hover:text-royal"
                >
                  <Icon name={visible ? "hide" : "show"} className="size-5" />
                </button>
              </div>
              <p id="login-error" role="alert" className="mt-3 rounded-xl bg-[#fbe9e4] px-4 py-2.5 text-[#9a2f14] empty:hidden">
                {failure}
              </p>
              <button type="submit" disabled={busy} className="admin-button admin-primary login-button">
                {busy ? "Logging in…" : "Log in"}
              </button>
            </form>
          </>
        )}
        <p className="mt-8 border-t border-[#dde4ef] pt-6 text-center">
          <Link href="/" className="font-semibold text-royal hover:underline">
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
