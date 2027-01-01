"use client";

import { useEffect, useRef } from "react";

export type Motion = "auto" | "on" | "off";

type Petal = { x: number; y: number; speed: number; size: number; angle: number; spin: number; flip: number; color: string };

const COLORS = ["#ffffff", "#d9e0ea", "#8ed0f5"];
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** A few silver and sky petals drifting slowly down behind the words and the photo. */
export function Petals({ motion }: { motion: Motion }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    if (motion === "off" || (motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const make = (y: number): Petal => ({
      // On wide screens, keep clear of the words on the left.
      x: between(width < 1024 ? 0 : 0.5, 1) * width,
      y,
      speed: between(0.3, 0.6),
      size: between(6, 11),
      angle: between(0, 6.3),
      spin: between(-0.008, 0.008),
      flip: between(0, 6.3),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });

    resize();
    const petals = Array.from({ length: width < 1024 ? 7 : 14 }, () => make(between(0, height)));

    const draw = (now: number) => {
      // Normalised to 60fps so fast screens don't speed the petals up.
      const step = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) {
        p.y += p.speed * step;
        p.x += (0.15 + Math.sin(p.flip) * 0.2) * step;
        p.angle += p.spin * step;
        p.flip += 0.015 * step;
        if (p.y > height + 20) Object.assign(p, make(-20));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(Math.cos(p.flip), 1);
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, p.size);
        ctx.bezierCurveTo(-p.size, p.size * 0.2, -p.size * 0.7, -p.size, 0, -p.size * 0.65);
        ctx.bezierCurveTo(p.size * 0.7, -p.size, p.size, p.size * 0.2, 0, p.size);
        ctx.fill();
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    // Only draw while the hero is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    visible.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visible.disconnect();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [motion]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />;
}
