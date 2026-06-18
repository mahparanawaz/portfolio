"use client";

import { useState } from "react";
import { Reveal } from "./ui/Reveal";
import { LazyPipeline } from "./LazyPipeline";

export interface Project {
  name: string;
  featured?: boolean;
  stack: string[];
  problem: string;
  solution: string;
  link?: { href: string; label: string };
  /** PII card only: reveals the interactive pipeline as an opt-in detail */
  pipeline?: boolean;
}

/*
  One card shape for every engineering project, so they read as peers. The PII
  card is marked "featured" and carries the interactive pipeline as a collapsed
  disclosure — present, but not dominating the page, and mounted only when the
  visitor opens it.
*/
export function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);

  return (
    <Reveal
      as="li"
      className={`flex flex-col rounded-xl border bg-slate p-6 sm:p-7 ${
        project.featured ? "border-signal/30 ring-1 ring-signal/20" : "border-line"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <h4 className="font-display text-xl font-semibold text-bone">
          {project.name}
        </h4>
        {project.featured ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-signal/10 px-2.5 py-1 font-mono text-[11px] text-signal">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal" />
            Featured
          </span>
        ) : null}
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {project.stack.map((s) => (
          <li
            key={s}
            className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-graphite"
          >
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-5">
        <p className="font-mono text-[11px] uppercase tracking-widest text-graphite-dim">
          Problem
        </p>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-graphite">
          {project.problem}
        </p>
      </div>

      <div className="mt-4">
        <p className="font-mono text-[11px] uppercase tracking-widest text-graphite-dim">
          What I built
        </p>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-graphite">
          {project.solution}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        {project.link ? (
          <a
            href={project.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-signal transition-colors hover:text-bone"
          >
            {project.link.label} ↗
          </a>
        ) : null}

        {project.pipeline ? (
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={`pipeline-${project.name}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-bone transition-colors hover:border-graphite-dim hover:bg-carbon"
          >
            {open ? "Hide the pipeline ↑" : "Explore the pipeline ↓"}
          </button>
        ) : null}
      </div>

      {project.pipeline && open ? (
        <div id={`pipeline-${project.name}`}>
          <LazyPipeline />
        </div>
      ) : null}
    </Reveal>
  );
}
