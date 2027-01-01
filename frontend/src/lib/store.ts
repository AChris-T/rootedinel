"use client";

/** The data shown on the website and the admin page, shared by every component. Requests are in ./api. */
import { useSyncExternalStore } from "react";
import { adminApi } from "./api/admin";
import { ApiError, whenLoggedOut } from "./api/client";
import { siteApi } from "./api/site";
import { seedPhotos, seedStory } from "./seed";
import type { Guest, GuestList, GuestStatus, Photo, Registration, Site, Story } from "./types";

function createStore<T>(initial: T, onFirstUse: () => void) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    if (listeners.size === 1) onFirstUse();
    return () => void listeners.delete(notify);
  };
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((notify) => notify());
    },
    use: () => useSyncExternalStore(subscribe, () => value, () => initial),
  };
}

/* ---------- The public website ---------- */

/** Shows the built-in story and photos until the saved ones arrive, or if they can't be fetched. */
const site = createStore<Site>({ story: seedStory, photos: seedPhotos }, () => void loadSite().catch(() => {}));
export const useSite = site.use;

const loadSite = async () => site.set(await siteApi.content());

export const registerGuest = siteApi.register;

/* ---------- The admin page ---------- */

type Admin = GuestList & {
  session: "checking" | "in" | "out" | "unreachable";
  /** When the list last arrived, in milliseconds. */
  updatedAt: number;
};

const admin = createStore<Admin>({ session: "checking", guests: [], emailReady: false, updatedAt: 0 }, () => void refreshAdmin());
export const useAdmin = admin.use;

const showLogin = () => admin.set({ ...admin.get(), session: "out", guests: [] });
whenLoggedOut(showLogin);

/** Fetches the guest list, which also shows whether this browser is logged in. */
export async function refreshAdmin() {
  try {
    const list = await adminApi.guests();
    // Open the panels only with the saved story and photos, never the built-in ones.
    if (admin.get().session !== "in") await loadSite();
    admin.set({ session: "in", updatedAt: Date.now(), ...list });
  } catch (error) {
    // Once the list is showing, a failed refresh keeps it.
    const loggedOut = error instanceof ApiError && error.status === 401;
    if (!loggedOut && admin.get().session !== "in") admin.set({ ...admin.get(), session: "unreachable" });
  }
}

export async function logIn(password: string) {
  await adminApi.logIn(password);
  await refreshAdmin();
}

export async function logOut() {
  await adminApi.logOut();
  showLogin();
}

function replaceGuest(guest: Guest) {
  const { guests } = admin.get();
  admin.set({ ...admin.get(), guests: guests.map((g) => (g.id === guest.id ? guest : g)) });
  return guest;
}

export async function addGuest(form: Registration) {
  const guest = await adminApi.addGuest(form);
  const { guests } = admin.get();
  // A refresh may have brought the new guest already.
  admin.set({ ...admin.get(), guests: [guest, ...guests.filter((g) => g.id !== guest.id)] });
  return guest;
}

export const setGuestStatus = async (id: string, status: GuestStatus) => replaceGuest(await adminApi.setStatus(id, status));

export const emailInvitation = async (id: string, card: Blob) => replaceGuest(await adminApi.emailInvitation(id, card));

export async function checkIn(code: string) {
  const outcome = await adminApi.checkIn(code);
  if (outcome.guest) replaceGuest(outcome.guest);
  return outcome;
}

export const saveStory = async (story: Story) => site.set({ ...site.get(), story: await adminApi.saveStory(story) });

const savePhotos = async (photos: Promise<Photo[]>) => site.set({ ...site.get(), photos: await photos });

export const addPhoto = (image: Blob, details: Omit<Photo, "id" | "src">) => savePhotos(adminApi.addPhoto(image, details));
export const updatePhoto = (id: string, alt: string) => savePhotos(adminApi.describePhoto(id, alt));
export const removePhoto = (id: string) => savePhotos(adminApi.removePhoto(id));
export const movePhoto = (id: string, by: -1 | 1) => savePhotos(adminApi.movePhoto(id, by));
