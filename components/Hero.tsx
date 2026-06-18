"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/motion";
import { HeroBackground } from "./hero/HeroBackground";

/*
  Hero text + CTAs are plain DOM and paint immediately — fully readable before
  and without the 3D. The node-field sits BEHIND the text as an absolutely
  positioned ambient layer (HeroBackground), which itself decides between the
  live R3F canvas (desktop) and a static SVG fallback (mobile / reduced-motion).
  The hero keeps its min-height, so adding the layer causes no layout shift.

  Text reveal uses `animate` (runs on mount), NOT `whileInView` — the hero is
  always on screen at load, so nothing depends on an observer and nothing can
  get stuck invisible. Reduced-motion users get the final state instantly.
*/
export function Hero() {
  const reduced = usePrefersReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section
      id="main"
      className="relative mx-auto flex min-h-[88svh] max-w-6xl flex-col justify-center overflow-hidden px-6 pb-16 pt-28 sm:px-8"
    >
      {/* ambient 3D node-field (or static fallback) behind the text */}
      <HeroBackground />
      {/* contrast scrim — darkens the left where the type sits, lets the field
          breathe on the right; keeps text contrast well within WCAG */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-carbon via-carbon/55 to-carbon/15"
      />

      <div className="relative z-10 grid gap-10 md:grid-cols-[6rem_1fr] md:gap-12">
        <div className="hidden md:block md:pt-3">
          <span className="ledger font-mono text-sm text-graphite-dim">00</span>
        </div>

        <div>
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="font-mono text-sm text-signal"
          >
            Frontend Engineer · Lahore, PK
          </motion.p>

          <motion.h1
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reduced ? 0 : 0.08, ease }}
            className="mt-5 font-display text-5xl font-semibold leading-[0.98] tracking-tightest text-bone sm:text-7xl lg:text-8xl"
          >
            Mahpara Nawaz
          </motion.h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reduced ? 0 : 0.18, ease }}
            className="mt-7 max-w-prose text-balance text-lg leading-relaxed text-graphite sm:text-xl"
          >
            I build <span className="text-bone">production interfaces</span> in
            React and Next.js — and I keep following problems down the stack,
            into <span className="text-bone">Rust</span> and{" "}
            <span className="text-bone">applied ML</span> when the work needs
            them. Frontend is my core; range is my edge.
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reduced ? 0 : 0.28, ease }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#work"
              className="rounded-lg bg-signal px-5 py-2.5 font-mono text-sm font-medium text-carbon transition-transform hover:-translate-y-0.5"
            >
              See my work
            </a>
            <a
              href="#contact"
              className="rounded-lg border border-line px-5 py-2.5 font-mono text-sm text-bone transition-colors hover:border-graphite hover:bg-slate"
            >
              Get in touch
            </a>
            <a
              href="https://github.com/mahparanawaz"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2.5 font-mono text-sm text-graphite transition-colors hover:text-bone"
            >
              GitHub ↗
            </a>
          </motion.div>

          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: reduced ? 0 : 0.42, ease }}
            className="mt-14 max-w-prose font-mono text-xs leading-relaxed text-graphite-dim"
          >
            Currently Junior Developer at Slora AI · MS Cyber Security in
            progress at FAST NUCES
          </motion.p>
        </div>
      </div>
    </section>
  );
}
