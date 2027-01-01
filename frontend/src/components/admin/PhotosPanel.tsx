"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { addPhoto, movePhoto, removePhoto, updatePhoto, useWeddingData } from "@/lib/store";

const LONGEST_SIDE = 1100;

/** Shrinks a photo so several fit in the browser's small storage. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { src: canvas.toDataURL("image/webp", 0.75), width: canvas.width, height: canvas.height };
}

export function PhotosPanel() {
  const { photos } = useWeddingData();
  const [status, setStatus] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = [...(input.files ?? [])];
    setStatus("Adding photos…");
    let added = 0;
    const problems: string[] = [];
    for (const file of files) {
      try {
        const photo = await shrink(file);
        if (addPhoto({ ...photo, alt: "Photo of the couple" })) added++;
        else problems.push(`${file.name} didn't fit; this browser's storage is full.`);
      } catch {
        problems.push(`${file.name} couldn't be read. Use a JPG, PNG or WebP photo.`);
      }
    }
    input.value = "";
    setStatus([added ? `${added} photo${added > 1 ? "s" : ""} added.` : "", ...problems].filter(Boolean).join(" "));
  }

  return (
    <>
      <h1 className="font-display text-4xl">Photo moments</h1>
      <p className="mt-2 max-w-2xl text-lg">These scroll across the end of the website in this order.</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="admin-button admin-primary mb-0 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-royal">
          Add photos
          <input type="file" accept="image/*" multiple onChange={upload} className="sr-only" />
        </label>
        <p role="status">{status}</p>
      </div>
      {photos.length === 0 && (
        <p className="mt-8 rounded-2xl border border-cobalt/40 p-8 text-center text-lg">
          No photos yet. The website hides this section until you add one.
        </p>
      )}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="rounded-2xl border border-cobalt/40 p-4">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              unoptimized={photo.src.startsWith("data:")}
              sizes="22rem"
              className="h-64 w-full rounded-xl bg-royal/10 object-contain"
            />
            <label htmlFor={`alt-${photo.id}`} className="mt-4">
              Description for blind guests
            </label>
            <input
              id={`alt-${photo.id}`}
              defaultValue={photo.alt}
              maxLength={200}
              onBlur={(e) => {
                const alt = e.target.value.trim();
                if (alt && alt !== photo.alt) setStatus(updatePhoto(photo.id, alt) ? "Description saved." : "Couldn't save the description.");
              }}
              className="admin-field"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={i === 0} onClick={() => movePhoto(photo.id, -1)} className="admin-button" aria-label={`Move photo ${i + 1} earlier`}>
                Earlier
              </button>
              <button type="button" disabled={i === photos.length - 1} onClick={() => movePhoto(photo.id, 1)} className="admin-button" aria-label={`Move photo ${i + 1} later`}>
                Later
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Remove this photo from the website?")) {
                    removePhoto(photo.id);
                    setStatus("Photo removed.");
                  }
                }}
                className="admin-button"
                aria-label={`Remove photo ${i + 1}`}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
