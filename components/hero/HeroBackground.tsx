"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HeroFallback } from "./HeroFallback";
import { HeroCanvasBoundary } from "./HeroCanvasBoundary";

/*
  Decides whether to run the live 3D node-field or the static fallback, and
  guarantees the three.js chunk is only fetched when we actually use it.

  SSR-safe by design: the default is the static fallback, so the server and the
  first client render agree (correct first paint, no layout shift, no hydration
  mismatch). Only after mount — and only if the device clearly suits it (fine
  pointer, wide viewport, motion allowed, WebGL present) — do we render the
  dynamically-imported canvas. On phones / reduced-motion / no-WebGL the canvas
  is never rendered, so three.js is never downloaded.
*/
const NodeFieldCanvas = dynamic(() => import("./NodeFieldCanvas"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

function canRun3D(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const mq = (q: string) => window.matchMedia(q).matches;
  if (mq("(prefers-reduced-motion: reduce)")) return false;
  if (!mq("(pointer: fine)")) return false; // skip touch / coarse pointers
  if (window.innerWidth < 768) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    // Release the probe's context immediately. Browsers cap concurrent WebGL
    // contexts (~16); a leaked probe context consumes a slot and can make the
    // real <Canvas> fail to initialise. Freeing it here removes that risk.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return false;
  }
  return true;
}

export function HeroBackground() {
  const [use3D, setUse3D] = useState(false);

  useEffect(() => {
    const evaluate = () => setUse3D(canRun3D());
    evaluate();

    // Re-evaluate if the user resizes (e.g. rotates a tablet) or toggles the
    // OS reduced-motion setting.
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", evaluate, { passive: true });
    rm.addEventListener("change", evaluate);
    return () => {
      window.removeEventListener("resize", evaluate);
      rm.removeEventListener("change", evaluate);
    };
  }, []);

  return use3D ? (
    <HeroCanvasBoundary>
      <NodeFieldCanvas />
    </HeroCanvasBoundary>
  ) : (
    <HeroFallback />
  );
}
