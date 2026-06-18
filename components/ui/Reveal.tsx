"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * Scroll-into-view reveal — hardened so content can never get stuck invisible.
 *
 * 1. First paint always renders the plain element (the reduced-motion default
 *    is `true` until the client confirms otherwise), so real content is on
 *    screen before any animation exists.
 * 2. When motion is allowed we use framer-motion's `whileInView` (its own,
 *    well-tested viewport observer) rather than hand-wiring an
 *    IntersectionObserver. `once` + a low `amount` means it fires as soon as a
 *    sliver of the element enters the viewport.
 */
export function Reveal({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}
