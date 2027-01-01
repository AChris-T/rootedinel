"use client";

import { useEffect, useRef, useState } from "react";
import { drawInvitation, invitationImage } from "@/lib/invitationCard";
import { problem } from "@/lib/api/client";
import { emailInvitation, useAdmin } from "@/lib/store";
import type { Guest } from "@/lib/types";

export function InvitationDialog({ guest, onClose }: { guest: Guest; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"drawing" | "ready" | "failed">("drawing");
  const { emailReady } = useAdmin();
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const { fullName, code, email, phone, invitationSentAt } = guest;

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

  async function send() {
    if (!code) return;
    setSending(true);
    setFailure("");
    try {
      await emailInvitation(guest.id, await invitationImage({ fullName, code }));
    } catch (error) {
      setFailure(problem(error));
    } finally {
      setSending(false);
    }
  }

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
      className="m-auto max-h-[94svh] w-[min(94vw,30rem)] overflow-y-auto rounded-3xl bg-paper text-royal backdrop:bg-royal-deep/80 lg:w-[min(94vw,66rem)]"
    >
      <div className="grid lg:grid-cols-[auto_1fr]">
        <div className="bg-[#dfe5ee] p-5 lg:p-6">
          <canvas ref={canvas} width={1080} height={1620} role="img" aria-label={`Invitation for ${fullName}, code ${code}`} className="h-auto w-full rounded-lg bg-royal shadow-2xl lg:h-[calc(94svh-3rem)] lg:max-h-[54rem] lg:w-auto" />
        </div>
        <div className="flex flex-col items-start justify-center p-6 lg:p-10">
          <h2 id="iv-title" className="font-display text-3xl wrap-anywhere xl:text-4xl">
            Invitation for {fullName}
          </h2>
          <p className="mt-4">
            The QR code holds <strong className="font-semibold">{code}</strong>, which belongs to this guest only.
          </p>
          <p className="mt-3">
            {!email
              ? `This guest gave no email. Download this and send it to ${phone}, for example on WhatsApp.`
              : !emailReady
                ? `Email isn't set up yet. Until then, download this and send it to ${email} or ${phone}.`
                : invitationSentAt
                  ? `Emailed to ${email} on ${new Date(invitationSentAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}.`
                  : `Not emailed to ${email} yet.`}
          </p>
          {failure && (
            <p role="alert" className="mt-3 text-[#9a2f14]">
              {failure}
            </p>
          )}
          {state === "failed" && (
            <p role="alert" className="mt-3 text-[#9a2f14]">
              The invitation couldn&apos;t be created. Close this and try again.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {email && emailReady && (
              <button type="button" onClick={send} disabled={state !== "ready" || sending} className="admin-button admin-primary">
                {sending ? "Sending…" : invitationSentAt ? "Email it again" : "Email it"}
              </button>
            )}
            <button type="button" onClick={download} disabled={state !== "ready"} className={`admin-button ${email && emailReady ? "" : "admin-primary"}`}>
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
