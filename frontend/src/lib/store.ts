"use client";

/**
 * Stand-in for the backend: sample data kept in this browser's localStorage.
 * Every read and write goes through this file, so connecting a real API later
 * means replacing these functions and leaving the components alone.
 */
import { useSyncExternalStore } from "react";

export type GuestStatus = "pending" | "approved" | "declined";

export type Guest = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  invitedBy: string;
  relationship: string;
  message: string;
  status: GuestStatus;
  /** Unique invitation code, issued on first approval and kept from then on. */
  code: string | null;
  registeredAt: string;
  checkedInAt: string | null;
};

export type Photo = { id: string; src: string; alt: string; width: number; height: number };
export type Story = { text: string; reference: string };
type Data = { guests: Guest[]; photos: Photo[]; story: Story };

const KEY = "rooted-in-el:v2";

const sample = (
  n: number,
  fullName: string,
  invitedBy: string,
  relationship: string,
  status: GuestStatus,
  extra: Partial<Guest> = {},
): Guest => ({
  id: `sample-${n}`,
  fullName,
  phone: `0800000000${n}`,
  email: `guest${n}@example.com`,
  invitedBy,
  relationship,
  message: "",
  status,
  code: status === "approved" ? `REL27-SMPL${n}` : null,
  registeredAt: `2026-12-${20 + n}T10:00:00.000Z`,
  checkedInAt: null,
  ...extra,
});

const seed: Data = {
  story: {
    text: "Rooted and built up in him, and stablished in the faith, as ye have been taught, abounding therein with thanksgiving.",
    reference: "Colossians 2:7 (KJV)",
  },
  photos: [
    { id: "traditional", src: "/photos/traditional.webp", alt: "The couple seated and holding hands in traditional outfits, red gele and matching cap", width: 1100, height: 1032 },
    { id: "together", src: "/photos/together.webp", alt: "The couple smiling at each other, surrounded by rose petals, candles and heart balloons", width: 1200, height: 1801 },
    { id: "sunlight", src: "/photos/sunlight.webp", alt: "The couple laughing in bright sunlight, his arms around her", width: 1100, height: 1467 },
    { id: "embrace", src: "/photos/embrace-mono.webp", alt: "The couple laughing in a close embrace, holding a bouquet", width: 1100, height: 1650 },
    { id: "forehead", src: "/photos/forehead.webp", alt: "He smiles and rests his face against her forehead as they hug", width: 1100, height: 1467 },
    { id: "smile", src: "/photos/smile.webp", alt: "The bride-to-be smiling over her fiancé's shoulder, her ring showing", width: 1200, height: 1800 },
    { id: "hug", src: "/photos/hug.webp", alt: "She hugs him from behind, both smiling widely", width: 1100, height: 1467 },
    { id: "roses", src: "/photos/roses.webp", alt: "The couple holding each other close, with red roses and a bouquet between them", width: 1500, height: 1000 },
    { id: "tower-smiles", src: "/photos/tower-smiles.webp", alt: "The couple laughing in a selfie, with the city spread out behind them", width: 1100, height: 1467 },
    { id: "ring", src: "/photos/ring.webp", alt: "The couple laughing as she holds her engagement ring out to the camera", width: 1200, height: 1800 },
    { id: "laughing", src: "/photos/laughing.webp", alt: "He smiles down at her as she laughs at the camera", width: 1100, height: 1467 },
    { id: "trees", src: "/photos/trees.webp", alt: "The couple smiling under green trees, both dressed in black", width: 1100, height: 1467 },
    { id: "traditional-smiles", src: "/photos/traditional-smiles.webp", alt: "The couple in traditional outfits, she in red lace and gele and he in a white agbada", width: 1100, height: 1467 },
    { id: "tender", src: "/photos/tender.webp", alt: "He gently tucks back her braids as she smiles at the camera", width: 1100, height: 1467 },
    { id: "hands", src: "/photos/hands.webp", alt: "The couple holding hands, with the engagement ring on her finger", width: 1200, height: 1800 },
    { id: "doorway", src: "/photos/doorway.webp", alt: "The couple posing for a selfie in front of a carved door", width: 1100, height: 1467 },
    { id: "pink-cap", src: "/photos/pink-cap.webp", alt: "The couple holding hands, she in a pink cap and he in a navy shirt", width: 1100, height: 1467 },
    { id: "tower", src: "/photos/tower.webp", alt: "A selfie of the couple leaning together, high above the city", width: 1100, height: 1467 },
  ],
  guests: [
    sample(1, "Sample Guest One", "Oluwaferanmi", "Friend", "pending", { message: "So happy for you both!" }),
    sample(2, "Sample Guest Two", "Oluwatimilehin", "Family", "approved", { message: "Can't wait to celebrate with you." }),
    sample(3, "Sample Guest Three", "Oluwatimilehin", "Church member", "pending", { email: "" }),
    sample(4, "Sample Guest Four", "Oluwaferanmi", "Colleague", "approved"),
    sample(5, "Sample Guest Five", "Bride's mother", "Family", "pending"),
    sample(6, "Sample Guest Six", "Groom's father", "Friend", "declined"),
  ],
};

let data = seed;
let loaded = false;
const listeners = new Set<() => void>();

function read(): Data {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? { ...seed, ...(JSON.parse(saved) as Partial<Data>) } : seed;
  } catch {
    return seed;
  }
}

function current() {
  if (!loaded) {
    data = read();
    loaded = true;
  }
  return data;
}

/** Returns false, changing nothing, when the browser has no room left. */
function save(next: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  data = next;
  listeners.forEach((notify) => notify());
  return true;
}

function subscribe(notify: () => void) {
  // Another tab saved something, e.g. a guest registered while admin is open.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    data = read();
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export const useWeddingData = () => useSyncExternalStore(subscribe, current, () => seed);

// Letters and digits that can't be mistaken for one another when read aloud.
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function newCode(guests: Guest[]): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const code = `REL27-${Array.from(bytes, (b) => CODE_LETTERS[b % CODE_LETTERS.length]).join("")}`;
  return guests.some((g) => g.code === code) ? newCode(guests) : code;
}

const id = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
/** "+234 803..." and "0803..." are the same phone. */
const phoneKey = (phone: string) => phone.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "");

export type Registration = Pick<Guest, "fullName" | "phone" | "email" | "invitedBy" | "relationship" | "message">;

export function registerGuest(form: Registration): "ok" | "duplicate" | "failed" {
  const { guests } = current();
  if (guests.some((g) => phoneKey(g.phone) === phoneKey(form.phone))) return "duplicate";
  const guest: Guest = {
    ...form,
    id: id(),
    status: "pending",
    code: null,
    registeredAt: new Date().toISOString(),
    checkedInAt: null,
  };
  return save({ ...current(), guests: [guest, ...guests] }) ? "ok" : "failed";
}

export function setGuestStatus(guestId: string, status: GuestStatus): boolean {
  const { guests } = current();
  return save({
    ...current(),
    guests: guests.map((g) =>
      g.id === guestId
        ? { ...g, status, code: g.code ?? (status === "approved" ? newCode(guests) : null) }
        : g,
    ),
  });
}

export type CheckIn = { result: "admitted" | "already-used" | "not-valid"; guest?: Guest };

export function checkIn(input: string): CheckIn {
  const typed = input.trim().toUpperCase();
  const code = typed.startsWith("REL27-") ? typed : `REL27-${typed}`;
  const { guests } = current();
  const guest = guests.find((g) => g.code === code && g.status === "approved");
  if (!guest) return { result: "not-valid" };
  if (guest.checkedInAt) return { result: "already-used", guest };
  const checkedInAt = new Date().toISOString();
  save({ ...current(), guests: guests.map((g) => (g === guest ? { ...g, checkedInAt } : g)) });
  return { result: "admitted", guest };
}

export const saveStory = (story: Story) => save({ ...current(), story });

export const addPhoto = (photo: Omit<Photo, "id">) =>
  save({ ...current(), photos: [...current().photos, { ...photo, id: id() }] });

export const updatePhoto = (photoId: string, alt: string) =>
  save({ ...current(), photos: current().photos.map((p) => (p.id === photoId ? { ...p, alt } : p)) });

export const removePhoto = (photoId: string) =>
  save({ ...current(), photos: current().photos.filter((p) => p.id !== photoId) });

export function movePhoto(photoId: string, by: -1 | 1): boolean {
  const photos = [...current().photos];
  const from = photos.findIndex((p) => p.id === photoId);
  const to = from + by;
  if (from < 0 || to < 0 || to >= photos.length) return false;
  [photos[from], photos[to]] = [photos[to], photos[from]];
  return save({ ...current(), photos });
}

export const resetSampleData = () => save(seed);
