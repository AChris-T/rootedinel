"use client";

import { useSyncExternalStore } from "react";

export type Toast = { id: number; text: string; failed: boolean };

let toast: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Toast | null) {
  toast = next;
  listeners.forEach((notify) => notify());
}

export function dismiss() {
  clearTimeout(timer);
  set(null);
}

/** Shows a short message in the corner. Failures stay until they are closed. */
export function notify(text: string, failed = false) {
  clearTimeout(timer);
  set({ id: (toast?.id ?? 0) + 1, text, failed });
  if (!failed) timer = setTimeout(() => set(null), 7_000);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useToast = () => useSyncExternalStore(subscribe, () => toast, () => null);
