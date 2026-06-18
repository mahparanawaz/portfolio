"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";

/*
  WHY 2D CANVAS AND NOT 3D
  ------------------------
  The thing being visualised is text tokens moving through a fixed, ordered
  sequence of transform stages. That is intrinsically a 1-D flow along a 2-D
  diagram. A 2D canvas represents it *literally* — particles travel left→right
  and change colour as they cross each stage boundary (base → regex/graphite →
  NER/signal → synth), which is exactly what the engine does to the data.
  A 3D scene (globe, rotating graph) would map to nothing real here and would
  cost us the performance budget. So: fast, honest, 2D.

  PERFORMANCE GUARDS
  ------------------
  - The rAF loop only runs while the canvas is on-screen (IntersectionObserver)
    AND the tab is visible (visibilitychange). It is fully stopped otherwise.
  - prefers-reduced-motion → no loop at all; we paint one static frame.
  - DPR-aware sizing via ResizeObserver, capped particle count → cheap per frame.
*/

const COL = {
  track: "rgba(232,230,225,0.10)",
  base: "#4a4f57",
  graphite: "#8a909b",
  signal: "#f2b441",
  synth: "#54c3b3",
};

// colour of each segment between stage nodes (5 nodes → 4 segments)
const SEGMENT_COLORS = [COL.base, COL.graphite, COL.signal, COL.synth];

export function PipelineCanvas({
  stageIndex,
  stageCount,
}: {
  stageIndex: number;
  stageCount: number;
}) {
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // live stage index, read inside the loop without re-creating it
  const stageRef = useRef(stageIndex);
  stageRef.current = stageIndex;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = false;
    let inView = false;
    let last = 0;
    let cssW = 0;
    let cssH = 0;
    const padX = 28;

    type P = { x: number; lane: number; speed: number };
    const LANES = 3;
    const COUNT = 28;
    const particles: P[] = Array.from({ length: COUNT }, () => ({
      x: Math.random(),
      lane: Math.floor(Math.random() * LANES),
      speed: 0.06 + Math.random() * 0.10, // progress per second
    }));

    const nodeX = (i: number) =>
      padX + (i * (cssW - padX * 2)) / (stageCount - 1);

    function segmentColor(x01: number) {
      const px = padX + x01 * (cssW - padX * 2);
      for (let i = stageCount - 1; i >= 1; i--) {
        if (px >= nodeX(i)) return SEGMENT_COLORS[Math.min(i, SEGMENT_COLORS.length - 1)];
      }
      return SEGMENT_COLORS[0];
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = rect.width;
      cssH = rect.height;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = () => {
      const midY = cssH / 2;
      ctx.clearRect(0, 0, cssW, cssH);

      // track
      ctx.strokeStyle = COL.track;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, midY);
      ctx.lineTo(cssW - padX, midY);
      ctx.stroke();

      // particles (drawn first so nodes sit on top)
      for (const p of particles) {
        const x = padX + p.x * (cssW - padX * 2);
        const y = midY + (p.lane - (LANES - 1) / 2) * 9;
        ctx.fillStyle = segmentColor(p.x);
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // stage nodes
      for (let i = 0; i < stageCount; i++) {
        const active = i === stageRef.current;
        const x = nodeX(i);
        if (active) {
          ctx.fillStyle = "rgba(242,180,65,0.18)";
          ctx.beginPath();
          ctx.arc(x, midY, 11, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = active
          ? COL.signal
          : i === 0
            ? COL.base
            : SEGMENT_COLORS[Math.min(i, SEGMENT_COLORS.length - 1)];
        ctx.beginPath();
        ctx.arc(x, midY, active ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      for (const p of particles) {
        p.x += p.speed * dt;
        if (p.x > 1) {
          p.x = 0;
          p.lane = Math.floor(Math.random() * LANES);
          p.speed = 0.06 + Math.random() * 0.1;
        }
      }
      paint();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    paint(); // paint a static frame immediately so the canvas is never blank
    const ro = new ResizeObserver(() => {
      resize();
      if (!running) paint(); // keep static frame correct on resize
    });
    ro.observe(canvas);

    // Reduced motion: one static frame, no loop, ever.
    if (reduced) {
      paint();
      return () => ro.disconnect();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      },
      { threshold: 0.12 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, stageCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-20 w-full"
    />
  );
}
