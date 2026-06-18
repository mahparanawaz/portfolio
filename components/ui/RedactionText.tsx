"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * The site's signature micro-motif: a span that begins as a redaction bar and
 * resolves into real text when scrolled into view — a direct echo of the PII
 * work. Used sparingly (hero name, a couple of section labels) so it stays a
 * gesture, not a tic.
 *
 * Reduced-motion: renders the plain text immediately, no bar, no animation.
 * Non-JS / SSR: the real text is always in the DOM (the bar is an overlay),
 * so it's accessible and indexable regardless.
 */
export function RedactionText({
  children,
  className,
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });

  if (reduced) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span ref={ref} className={`relative inline-block ${className ?? ""}`}>
      {/* real text underneath — always present for a11y/SEO */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.25, delay: delay + 0.35 }}
      >
        {children}
      </motion.span>
      {/* the redaction bar that wipes away to reveal the text */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 origin-right rounded-[2px] bg-bone"
        initial={{ scaleX: 1 }}
        animate={inView ? { scaleX: 0 } : { scaleX: 1 }}
        transition={{ duration: 0.5, delay, ease: [0.7, 0, 0.3, 1] }}
      />
    </span>
  );
}
