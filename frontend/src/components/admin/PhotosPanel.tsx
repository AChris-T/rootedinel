"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { ApiError, problem } from "@/lib/api/client";
import { addPhoto, movePhoto, removePhoto, updatePhoto, useSite } from "@/lib/store";
import { notify } from "@/lib/toast";
import type { Photo } from "@/lib/types";
import { Icon } from "./Icon";
import { PageHeader } from "./ui";

const LONGEST_SIDE = 1600;

/** Shrinks a photo so it uploads and loads quickly. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // Browsers that can't write WebP, such as Safari, write a PNG instead, so ask those for a JPEG.
  const write = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  const webp = await write("image/webp");
  const image = webp?.type === "image/webp" ? webp : await write("image/jpeg");
  if (!image) throw new Error("The photo couldn't be written.");
  return { image, width: canvas.width, height: canvas.height };
}

/** One photo: its place in the order, its description, and buttons to move or remove it. */
function PhotoCard({ photo, place, total }: { photo: Photo; place: number; total: number }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function change(work: Promise<void>, done: string) {
    setBusy(true);
    try {
      await work;
      notify(done);
    } catch (error) {
      notify(problem(error), true);
    } finally {
      setBusy(false);
    }
  }

  function describe(input: HTMLInputElement) {
    const alt = input.value.trim();
    if (!alt) input.value = photo.alt;
    else if (alt !== photo.alt) void change(updatePhoto(photo.id, alt), "Description saved.");
  }

  return (
    <li className="photo-card admin-card" aria-busy={busy}>
      <div className="relative aspect-4/5 overflow-hidden bg-[#dfe7f5]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          unoptimized={!photo.src.startsWith("/photos/")}
          sizes="(min-width: 1280px) 18rem, (min-width: 768px) 33vw, 50vw"
          className="object-cover object-[50%_30%]"
        />
        <span className="absolute top-3 left-3 grid h-8 min-w-8 place-items-center rounded-full bg-royal-deep/85 px-2 text-sm font-semibold text-paper tabular-nums">
          <span className="sr-only">Photo </span>
          {place}
        </span>
        {asking && (
          <div role="group" aria-label={`Remove photo ${place}?`} className="photo-ask" onKeyDown={(e) => e.key === "Escape" && setAsking(false)}>
            <p className="text-lg font-semibold text-balance">Remove this photo from the website?</p>
            <button type="button" disabled={busy} onClick={() => void change(removePhoto(photo.id), "Photo removed.")} className="admin-button admin-danger">
              Remove
            </button>
            <button type="button" autoFocus disabled={busy} onClick={() => setAsking(false)} className="admin-button">
              Keep it
            </button>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <label htmlFor={`alt-${photo.id}`} className="text-[0.95rem] text-[#4d5b7c]">Description</label>
        <input
          id={`alt-${photo.id}`}
          defaultValue={photo.alt}
          maxLength={200}
          onBlur={(e) => describe(e.currentTarget)}
          onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && e.currentTarget.blur()}
          className="admin-field"
        />
        <div className="mt-3 flex gap-1.5">
          <button type="button" disabled={busy || place === 1} onClick={() => void change(movePhoto(photo.id, -1), `Photo moved to place ${place - 1}.`)} aria-label={`Move photo ${place} earlier`} title="Move earlier" className="photo-tool">
            <Icon name="earlier" className="size-5" />
          </button>
          <button type="button" disabled={busy || place === total} onClick={() => void change(movePhoto(photo.id, 1), `Photo moved to place ${place + 1}.`)} aria-label={`Move photo ${place} later`} title="Move later" className="photo-tool">
            <Icon name="later" className="size-5" />
          </button>
          <button type="button" disabled={busy} onClick={() => setAsking(true)} aria-label={`Remove photo ${place}`} title="Remove" className="photo-tool photo-remove sm:ml-auto">
            <Icon name="remove" className="size-5" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function PhotosPanel() {
  const { photos } = useSite();
  const [adding, setAdding] = useState(false);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = [...(input.files ?? [])];
    if (!files.length) return;
    setAdding(true);
    let added = 0;
    const problems: string[] = [];
    for (const [i, file] of files.entries()) {
      notify(files.length > 1 ? `Adding photo ${i + 1} of ${files.length}…` : "Adding the photo…");
      try {
        const { image, ...size } = await shrink(file);
        await addPhoto(image, { ...size, alt: "Photo of the couple" });
        added++;
      } catch (error) {
        problems.push(
          error instanceof ApiError
            ? `${file.name} wasn't added. ${error.message}`
            : `${file.name} couldn't be read. Use a JPG, PNG or WebP photo.`,
        );
      }
    }
    input.value = "";
    setAdding(false);
    notify([added ? `${added} photo${added > 1 ? "s" : ""} added.` : "", ...problems].filter(Boolean).join(" "), problems.length > 0);
  }
  const picker = <input type="file" accept="image/*" multiple disabled={adding} onChange={upload} className="sr-only" />;

  return (
    <>
      <PageHeader
        title="Photo moments"
        actions={
          <label className="admin-button admin-primary mb-0 inline-flex! focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-royal">
            <Icon name="add" className="size-5" />
            {adding ? "Adding…" : "Add photos"}
            {picker}
          </label>
        }
      >
        {photos.length} {photos.length === 1 ? "photo" : "photos"}, shown on the website in this order. Descriptions are read aloud to blind guests.
      </PageHeader>
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {photos.map((photo, i) => (
          <PhotoCard key={photo.id} photo={photo} place={i + 1} total={photos.length} />
        ))}
        <li className="flex min-h-64">
          <label className="photo-add">
            <span className="grid size-14 place-items-center rounded-full bg-[#dcebfa]">
              <Icon name="add" className="size-7" />
            </span>
            {adding ? "Adding…" : "Add photos"}
            <span className="text-[0.95rem] font-normal text-[#4d5b7c]">{photos.length ? "JPG, PNG or WebP" : "The website hides this section until you add one"}</span>
            {picker}
          </label>
        </li>
      </ul>
    </>
  );
}
