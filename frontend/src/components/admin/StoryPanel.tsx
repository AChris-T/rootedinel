"use client";

import { useState, type FormEvent } from "react";
import { saveStory, useWeddingData, type Story } from "@/lib/store";

export function StoryPanel() {
  const { story } = useWeddingData();
  // null until something is typed, so the saved story shows through.
  const [draft, setDraft] = useState<Story | null>(null);
  const [status, setStatus] = useState("");
  const value = draft ?? story;

  const edit = (change: Partial<Story>) => {
    setDraft({ ...value, ...change });
    setStatus("");
  };
  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { text: value.text.trim(), reference: value.reference.trim() };
    if (!next.text) return setStatus("Write something before saving.");
    if (!saveStory(next)) return setStatus("Couldn't save: this browser's storage is full. Remove a photo and try again.");
    setDraft(null);
    setStatus("Saved. It's on the website now.");
  }

  return (
    <>
      <h1 className="font-display text-4xl">Our story</h1>
      <p className="mt-2 max-w-2xl text-lg">This appears on the website under “Our story”. Leave a blank line between paragraphs.</p>
      <form onSubmit={submit} className="mt-6 max-w-2xl space-y-5">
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
    </>
  );
}
