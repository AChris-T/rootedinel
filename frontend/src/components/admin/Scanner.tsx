"use client";

import jsQR from "jsqr";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";

/** A code still in front of the camera isn't read again until it has been away this long. */
const AWAY = 3_000;
/** Longest side of the picture to read, in turn: quick for near codes, then detailed for a card held further away. */
const SIZES = [800, 1280];

function cameraProblem(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "The camera is blocked. Allow it for this site in your browser's settings, then try again.";
  if (name === "NotFoundError") return "No camera was found on this device. Type the code instead.";
  if (name === "NotReadableError") return "Another app is using the camera. Close it, then try again.";
  return "The camera couldn't be started. Type the code instead.";
}

/** Reads invitation codes from the camera, one guest after another, until it is closed. */
export function Scanner({ onCode, onClose, children }: { onCode: (code: string) => Promise<boolean>; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"starting" | "on" | "failed">("starting");
  const [failure, setFailure] = useState("");
  const read = useEffectEvent(onCode);

  useEffect(() => {
    // Focus alone would scroll to the button and push the camera view off a phone screen.
    stop.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: "start" });
  }, []);

  useEffect(() => {
    const element = video.current!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let closed = false;
    let turn = 0;
    let last = { text: "", seen: 0 };

    async function look() {
      const { videoWidth, videoHeight } = element;
      if (videoWidth) {
        const scale = Math.min(1, SIZES[turn++ % SIZES.length] / Math.max(videoWidth, videoHeight));
        canvas.width = Math.round(videoWidth * scale);
        canvas.height = Math.round(videoHeight * scale);
        context.drawImage(element, 0, 0, canvas.width, canvas.height);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        const text = jsQR(data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" })?.data.trim().slice(0, 40);
        if (text) {
          const isNew = text !== last.text || Date.now() - last.seen > AWAY;
          last = { text, seen: Date.now() };
          if (isNew) {
            navigator.vibrate?.(80);
            await read(text);
            last.seen = Date.now();
          }
        }
      }
      if (!closed) timer = setTimeout(look, 120);
    }

    async function start() {
      try {
        // Browsers only offer the camera to secure addresses: https, or localhost.
        if (!navigator.mediaDevices) {
          setFailure("The camera only works on the secure (https) address of this site. Type the code instead.");
          return setState("failed");
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } } });
        if (closed) return stream.getTracks().forEach((track) => track.stop());
        element.srcObject = stream;
        await element.play();
        if (closed) return;
        setState("on");
        void look();
      } catch (error) {
        if (closed) return;
        setFailure(cameraProblem(error));
        setState("failed");
      }
    }
    void start();

    return () => {
      closed = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div ref={box} className="mt-5 scroll-mt-4">
      {state === "failed" ? (
        <p role="alert" className="rounded-xl bg-[#fbe7e1] p-5 text-[#8f2f15]">{failure}</p>
      ) : (
        <div className="scanner">
          <video ref={video} muted playsInline aria-label="Camera view" />
          <span className="scanner-frame" aria-hidden="true" />
          {state === "starting" && <p className="absolute inset-x-4 top-1/2 -translate-y-1/2 text-center text-lg">Starting the camera…</p>}
          <div className="scanner-answer">{children}</div>
        </div>
      )}
      <button ref={stop} type="button" onClick={onClose} className="admin-button mt-4 max-sm:w-full">
        {state === "failed" ? "Close" : "Stop scanning"}
      </button>
    </div>
  );
}
