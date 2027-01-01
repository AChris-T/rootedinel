"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { problem } from "@/lib/api/client";
import { timeOf } from "@/lib/guestList";
import { logOut, refreshAdmin, useAdmin } from "@/lib/store";
import { dismiss, notify, useToast } from "@/lib/toast";
import { monogram } from "@/lib/wedding";
import { CheckInPanel } from "./CheckInPanel";
import { GuestsPanel } from "./GuestsPanel";
import { Icon, type IconName } from "./Icon";
import { Logo } from "../Logo";
import { Login } from "./Login";
import { OverviewPanel } from "./OverviewPanel";
import { PhotosPanel } from "./PhotosPanel";
import { StoryPanel } from "./StoryPanel";

/** Each section has its own address, so reloading and the back button keep your place. */
const SECTIONS: Record<string, { name: string; icon: IconName; Panel: () => ReactNode }> = {
  overview: { name: "Overview", icon: "overview", Panel: OverviewPanel },
  guests: { name: "Guests", icon: "guests", Panel: GuestsPanel },
  "check-in": { name: "Check-in", icon: "checkIn", Panel: CheckInPanel },
  story: { name: "Story", icon: "story", Panel: StoryPanel },
  photos: { name: "Photos", icon: "photos", Panel: PhotosPanel },
};

const onHashChange = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export function AdminPage() {
  const hash = useSyncExternalStore(onHashChange, () => location.hash.slice(1), () => "");
  const active = hash in SECTIONS ? hash : "overview";
  const { session, guests, emailReady, updatedAt } = useAdmin();
  const [refreshing, setRefreshing] = useState(false);
  const toast = useToast();
  const waiting = guests.filter((g) => g.status === "pending").length;
  const { Panel } = SECTIONS[active];

  // New replies appear, and doors see each other's check-ins, without reloading.
  useEffect(() => {
    if (session !== "in") return;
    const refresh = () => {
      if (!document.hidden) void refreshAdmin();
    };
    const timer = setInterval(refresh, 20_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [session]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [active]);

  if (session !== "in") return <Login />;

  const leave = () => logOut().catch((error) => notify(problem(error), true));
  async function refresh() {
    setRefreshing(true);
    await refreshAdmin();
    setRefreshing(false);
  }

  return (
    <div className="admin min-h-svh bg-[#f3f6fb] text-royal-deep lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="flex flex-col bg-royal-deep text-paper lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:p-4">
        <div className="flex items-center justify-between px-5 pt-3 lg:block lg:px-3 lg:pt-4">
          <p className="flex items-center gap-2.5 font-display text-2xl lg:text-3xl">
            <Logo light className="h-9 w-auto lg:h-12" />
            {monogram}
          </p>
          <p className="mt-1 text-silver max-lg:hidden">Wedding dashboard</p>
          <div className="flex gap-1 lg:hidden">
            <Link href="/" aria-label="View the website" className="grid size-11 place-items-center rounded-xl hover:bg-white/10">
              <Icon name="website" />
            </Link>
            <button type="button" onClick={leave} aria-label="Log out" className="grid size-11 cursor-pointer place-items-center rounded-xl hover:bg-white/10">
              <Icon name="logOut" />
            </button>
          </div>
        </div>

        <nav aria-label="Admin sections" className="grid grid-cols-5 gap-1 p-2 lg:mt-8 lg:grid-cols-1 lg:p-0">
          {Object.entries(SECTIONS).map(([id, { name, icon }]) => (
            <a key={id} href={`#${id}`} aria-current={id === active ? "page" : undefined} className="side-link max-lg:flex-col max-lg:gap-1 max-lg:px-0.5 max-lg:text-[0.8rem] max-lg:whitespace-nowrap">
              <Icon name={icon} />
              {name}
              {id === "guests" && waiting > 0 && (
                <span className="rounded-full bg-sky px-2 text-sm font-semibold text-royal-deep max-lg:absolute max-lg:top-1 max-lg:right-1 lg:ml-auto">
                  {waiting}
                  <span className="sr-only"> waiting for approval</span>
                </span>
              )}
            </a>
          ))}
        </nav>

        <div className="mt-auto grid gap-1 border-t border-white/15 pt-4 max-lg:hidden">
          <Link href="/" className="side-link">
            <Icon name="website" />
            View the website
          </Link>
          <button type="button" onClick={leave} className="side-link">
            <Icon name="logOut" />
            Log out
          </button>
        </div>
      </header>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-[#dde4ef] bg-paper px-4 py-2 text-[0.95rem] text-[#4d5b7c] sm:px-8">
          <p className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${emailReady ? "bg-[#23925a]" : "bg-[#d98a00]"}`} aria-hidden="true" />
            {emailReady ? "Email is on" : "Email is off"}
            <span className="-ml-2 max-sm:hidden">{emailReady ? ": invitations go out on approval" : ": download invitations to send them"}</span>
          </p>
          <button type="button" onClick={refresh} disabled={refreshing} className="-mr-2 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 font-medium hover:text-royal">
            <Icon name="refresh" className={`size-4.5 ${refreshing ? "animate-spin" : ""}`} />
            Updated {timeOf(updatedAt)}
          </button>
        </div>
        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 lg:py-9">
          <Panel />
        </main>
      </div>

      <div role="status" className="toast-area">
        {toast && (
          <div key={toast.id} className={`toast ${toast.failed ? "bg-[#8f2f15]" : "bg-royal-deep"}`}>
            <p>{toast.text}</p>
            <button type="button" onClick={dismiss} aria-label="Close message" className="-my-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-white/15">
              <Icon name="close" className="size-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
