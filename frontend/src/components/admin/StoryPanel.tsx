"use client";

import { useState, type FormEvent } from "react";
import { problem } from "@/lib/api/client";
import { saveStory, useSite } from "@/lib/store";
import type { Story } from "@/lib/types";
import { PageHeader } from "./ui";

export function StoryPanel() {
  const { story } = useSite();
  // null until something is typed, so the saved story shows through.
  const [draft, setDraft] = useState<Story | null>(null);
  const [status, setStatus] = useState("");
  const value = draft ?? story;

  const edit = (change: Partial<Story>) => {
    setDraft({ ...value, ...change });
    setStatus("");
  };
  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = { text: value.text.trim(), reference: value.reference.trim() };
    if (!next.text) return setStatus("Write something before saving.");
    setStatus("Saving…");
    try {
      await saveStory(next);
      setDraft(null);
      setStatus("Saved. It's on the website now.");
    } catch (error) {
      setStatus(problem(error));
    }
  }

  return (
    <>
      <PageHeader title="Our story">This appears on the website under “Our story”. Leave a blank line between paragraphs.</PageHeader>
      <div className="mt-7 grid items-start gap-3 sm:gap-5 xl:grid-cols-2">
      <form onSubmit={submit} className="admin-card space-y-5 p-5 sm:p-7">
        <div>
          <label htmlFor="story-text">Story or Scripture</label>
          <textarea id="story-text" rows={9} maxLength={5000} value={value.text} onChange={(e) => edit({ text: e.target.value })} className="admin-field" />
        </div>
        <div>
          <label htmlFor="story-reference">Bible reference (optional)</label>
          <input id="story-reference" maxLength={100} value={value.reference} onChange={(e) => edit({ reference: e.target.value })} className="admin-field" />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={!draft} className="admin-button admin-primary">
            Save story
          </button>
          <p role="status">{status}</p>
        </div>
      </form>
        <section aria-label="Preview" className="grid min-h-96 content-center gap-4 rounded-2xl bg-royal-deep bg-[linear-gradient(rgb(12_26_82/0.7),rgb(12_26_82/0.85)),url(/photos/roses-wide.webp)] bg-cover bg-center p-7 text-center text-paper sm:p-10">
          <h2 className="font-script text-5xl text-silver">Our story</h2>
          <p className="font-display text-xl leading-relaxed wrap-anywhere whitespace-pre-line sm:text-2xl">{value.text}</p>
          {value.reference && <p className="text-silver">{value.reference}</p>}
        </section>
      </div>
    </>
  );
}
