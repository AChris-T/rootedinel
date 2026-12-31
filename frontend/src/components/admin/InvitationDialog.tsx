"use client";

import { useEffect, useRef, useState } from "react";
import { drawInvitation } from "@/lib/invitationCard";
import type { Guest } from "@/lib/store";

export function InvitationDialog({ guest, onClose }: { guest: Guest; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"drawing" | "ready" | "failed">("drawing");
  const { fullName, code } = guest;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (canvas.current && code) {
      drawInvitation(canvas.current, { fullName, code }).then(
        () => !cancelled && setState("ready"),
        () => !cancelled && setState("failed"),
      );
    }
    return () => {
      cancelled = true;
    };
  }, [fullName, code]);

  function download() {
    canvas.current?.toBlob((blob) => {
      if (!blob) return setState("failed");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Invitation ${fullName.replace(/[^\p{L}\p{N} -]/gu, "")}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="iv-title"
      className="m-auto max-h-[94svh] w-[min(94vw,52rem)] overflow-y-auto rounded-3xl bg-ivory p-6 text-choco backdrop:bg-black/70 sm:p-8"
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <canvas ref={canvas} width={1080} height={1620} role="img" aria-label={`Invitation for ${fullName}, code ${code}`} className="h-auto w-full rounded-xl bg-choco" />
        <div className="flex flex-col items-start">
          <h2 id="iv-title" className="font-display text-3xl break-words">
            Invitation for {fullName}
          </h2>
          <p className="mt-4">
            The QR code holds <strong className="font-semibold">{code}</strong>, which belongs to this guest only.
          </p>
          <p className="mt-3">
            {guest.email
              ? `Emails aren't connected yet. Until then, download this and send it to ${guest.email} or ${guest.phone}.`
              : `This guest gave no email. Download this and send it to ${guest.phone}, for example on WhatsApp.`}
          </p>
          {state === "failed" && (
            <p role="alert" className="mt-3 text-[#9a2f14]">
              The invitation couldn&apos;t be created. Close this and try again.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={download} disabled={state !== "ready"} className="admin-button admin-primary">
              Download IV
            </button>
            <button type="button" onClick={() => dialog.current?.close()} className="admin-button">
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
