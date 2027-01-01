"use client";

import Link from "next/link";
import { useState } from "react";
import { resetSampleData } from "@/lib/store";
import { monogram } from "@/lib/wedding";
import { CheckInPanel } from "./CheckInPanel";
import { GuestsPanel } from "./GuestsPanel";
import { PhotosPanel } from "./PhotosPanel";
import { StoryPanel } from "./StoryPanel";

const PANELS = {
  Guests: GuestsPanel,
  "Check-in": CheckInPanel,
  Story: StoryPanel,
  Photos: PhotosPanel,
};
type PanelName = keyof typeof PANELS;

export function AdminPage() {
  const [active, setActive] = useState<PanelName>("Guests");
  const [resets, setResets] = useState(0);
  const Panel = PANELS[active];

  return (
    <div className="admin min-h-svh bg-paper text-royal">
      <header className="bg-royal text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5">
          <p className="font-display text-2xl text-silver">{monogram} admin</p>
          <Link href="/" className="underline decoration-silver underline-offset-4 hover:text-silver">
            View the website
          </Link>
        </div>
        <nav aria-label="Admin sections" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3">
          {(Object.keys(PANELS) as PanelName[]).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setActive(name)}
              aria-current={name === active ? "page" : undefined}
              className="cursor-pointer rounded-t-xl px-4 py-3 whitespace-nowrap hover:text-silver aria-[current]:bg-paper aria-[current]:font-semibold aria-[current]:text-royal sm:px-6"
            >
              {name}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <Panel key={resets} />
      </main>

      <footer className="mx-auto max-w-6xl px-5 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cobalt/40 pt-6">
          <p className="max-w-2xl text-pretty">
            Test version: everything here is saved only in this browser, there is no login yet, and no emails are sent.
          </p>
          <button
            type="button"
            className="admin-button"
            onClick={() => {
              if (confirm("Erase all guests, story and photo changes, and bring back the sample data?")) {
                resetSampleData();
                setResets(resets + 1);
              }
            }}
          >
            Reset sample data
          </button>
        </div>
      </footer>
    </div>
  );
}
