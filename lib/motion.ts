"use client";

import { useEffect, useState } from "react";
import type { Variants } from "framer-motion";

/**
 * Single source of truth for "should we animate?". Every animated component
 * branches on this so the *initial* render is already in the resting state
 * for reduced-motion users (content present, never mid-animation).
 */
export function usePrefersReducedMotion(): boolean {
  // Default to `true` (no motion) until we've confirmed otherwise on the
  // client — the safer default, and it avoids a motion flash on first paint.
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/** Standard "rise + fade" reveal. Use with the Reveal wrapper. */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Staggered list container. */
export const staggerVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};
