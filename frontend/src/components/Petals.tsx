"use client";

import { useEffect, useRef } from "react";

export type Motion = "auto" | "on" | "off";

type Petal = {
  x: number; y: number; vx: number; vy: number;
  size: number; angle: number; spin: number; flip: number; flipSpeed: number;
  color: string; falling: boolean; life: number;
};

const COLORS = ["#f6e3bd", "#e3bf82", "#c9974f", "#fbf3e4", "#a5754f"];
const between = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Gold petals falling over the parent element. They scatter away from the
 * pointer and burst wherever the visitor clicks. `take` > 0 fires an opening burst.
 */
export function Petals({ motion, take }: { motion: Motion; take: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const still =
      motion === "off" ||
      (motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (still) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let petals: Petal[] = [];
    const pointer = { x: -999, y: -999 };

    const make = (x: number, y: number, falling: boolean): Petal => {
      const direction = between(0, Math.PI * 2);
      const force = falling ? 0 : between(2, 13);
      return {
        x, y, falling,
        vx: Math.cos(direction) * force,
        vy: falling ? between(0.5, 1.4) : Math.sin(direction) * force - 3,
        size: between(6, 15),
        angle: between(0, 6.3), spin: between(-0.03, 0.03),
        flip: between(0, 6.3), flipSpeed: between(0.02, 0.07),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
      };
    };
    const burst = (x: number, y: number, count: number) => {
      petals = petals.filter((p) => p.falling || p.life > 0.3).slice(-260);
      for (let i = 0; i < count; i++) petals.push(make(x, y, false));
    };
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      // Normalised to 60fps so fast screens don't speed the petals up.
      const step = Math.min((now - last) / 16.7, 3);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const wind = Math.sin(now / 3200) * 0.5 + 0.35;
      for (const p of petals) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 130) {
          const push = ((130 - distance) / 130) * 0.9 * step;
          p.vx += (dx / distance) * push;
          p.vy += (dy / distance) * push;
        }
        const drag = Math.pow(0.96, step);
        p.vx = p.vx * drag + wind * 0.04 * step;
        p.vy = p.vy * drag + 0.045 * step;
        p.x += (p.vx + Math.sin(p.flip) * 0.4) * step;
        p.y += p.vy * step;
        p.angle += p.spin * step;
        p.flip += p.flipSpeed * step;
        if (p.falling) {
          if (p.y > height + 20 || p.x > width + 40 || p.x < -40) {
            Object.assign(p, make(between(-0.1, 1) * width, -20, true));
          }
        } else {
          p.life -= 0.006 * step;
        }
        if (p.life <= 0) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(Math.cos(p.flip), 1);
        ctx.globalAlpha = Math.min(1, p.life * 2) * 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, p.size);
        ctx.bezierCurveTo(-p.size, p.size * 0.2, -p.size * 0.7, -p.size, 0, -p.size * 0.65);
        ctx.bezierCurveTo(p.size * 0.7, -p.size, p.size, p.size * 0.2, 0, p.size);
        ctx.fill();
        ctx.restore();
      }
      petals = petals.filter((p) => p.life > 0);
      frame = requestAnimationFrame(draw);
    };

    const local = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top] as const;
    };
    const move = (e: PointerEvent) => {
      [pointer.x, pointer.y] = local(e);
    };
    const leave = () => {
      pointer.x = pointer.y = -999;
    };
    const press = (e: PointerEvent) => {
      burst(...local(e), 34);
    };

    resize();
    petals = Array.from({ length: width < 700 ? 22 : 46 }, () =>
      make(between(0, width), between(-height, height), true),
    );
    if (take > 0) burst(width / 2, height * 0.5, width < 700 ? 90 : 170);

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
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", press);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visible.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", press);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [motion, take]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] size-full" />;
}
