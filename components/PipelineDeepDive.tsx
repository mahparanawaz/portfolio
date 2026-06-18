"use client";

import { useEffect, useRef, useState } from "react";
import { PipelineCanvas } from "./PipelineCanvas";
import {
  SAMPLE,
  STAGES,
  activeLayers,
  entityList,
  maskedText,
  type Mode,
  type Segment,
} from "@/lib/pii-sample";
import { usePrefersReducedMotion } from "@/lib/motion";

/*
  PiiPipelineWidget — the interactive PII deep-dive, with NO outer section
  chrome so it can be embedded inside the PII project card (Problem 2: the
  pipeline is one project detail, not a headline section). The interaction is
  unchanged: step through Ingest → Regex → GLiNER → Mask → REST, toggle
  redact/pseudonymize, read the JSON response.
*/

const LAYER_TEXT = { regex: "text-graphite", ner: "text-signal" } as const;
const LAYER_BG = { regex: "bg-graphite/15", ner: "bg-signal/15" } as const;

function renderSegment(seg: Segment, stageId: string, mode: Mode, key: number) {
  if (seg.kind === "plain") return <span key={key}>{seg.text}</span>;

  const { token } = seg;
  const detected = activeLayers(stageId).includes(token.layer);

  if (stageId === "mask" || stageId === "response") {
    if (mode === "redact") {
      return (
        <span
          key={key}
          className={`mx-0.5 rounded px-1 font-mono text-[0.95em] ${LAYER_TEXT[token.layer]} ${LAYER_BG[token.layer]}`}
        >
          {token.redact}
        </span>
      );
    }
    return (
      <span
        key={key}
        className="mx-0.5 rounded bg-synth/15 px-1 text-synth"
        title={`pseudonymized ${token.type.toLowerCase()}`}
      >
        {token.synth}
      </span>
    );
  }

  if (detected) {
    return (
      <span
        key={key}
        className={`relative mx-0.5 rounded px-1 ${LAYER_TEXT[token.layer]} ${LAYER_BG[token.layer]}`}
      >
        {token.text}
        <sup className="ml-0.5 select-none font-mono text-[0.6em] opacity-80">
          {token.type}
        </sup>
      </span>
    );
  }

  return (
    <span key={key} className="border-b border-dashed border-graphite-dim/50">
      {token.text}
    </span>
  );
}

export function PiiPipelineWidget() {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<Mode>("redact");
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = STAGES[stage];
  const stopAuto = () => setAutoplay(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Auto-advance only while in view, tab visible, motion allowed, and the
  // visitor hasn't taken manual control yet.
  useEffect(() => {
    if (reduced || !autoplay || !inView || !visible) return;
    const t = setInterval(
      () => setStage((s) => (s + 1) % STAGES.length),
      2800,
    );
    return () => clearInterval(t);
  }, [reduced, autoplay, inView, visible]);

  const goto = (i: number) => {
    stopAuto();
    setStage(((i % STAGES.length) + STAGES.length) % STAGES.length);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goto(stage + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goto(stage - 1);
    }
  };

  const showMode = current.id === "mask" || current.id === "response";

  const responseJson = JSON.stringify(
    {
      mode,
      language: "en",
      entities: entityList(),
      text: maskedText(mode),
    },
    null,
    2,
  );

  return (
    <div ref={containerRef} className="mt-5">
      {/* ambient 2D flow — decorative reinforcement, aria-hidden */}
      <div className="rounded-lg border border-line bg-carbon/60">
        <PipelineCanvas stageIndex={stage} stageCount={STAGES.length} />
      </div>

      {/* stage stepper — real buttons, arrow-key navigable */}
      <div
        role="tablist"
        aria-label="PII pipeline stages"
        onKeyDown={onKeyDown}
        className="mt-5 flex flex-wrap gap-2"
      >
        {STAGES.map((s, i) => {
          const active = i === stage;
          return (
            <button
              key={s.id}
              role="tab"
              aria-selected={active}
              aria-controls="pii-pipeline-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => goto(i)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
                active
                  ? "border-signal/50 bg-signal/10 text-bone"
                  : "border-line text-graphite hover:border-graphite-dim hover:text-bone"
              }`}
            >
              <span className={active ? "text-signal" : "text-graphite-dim"}>
                {String(i).padStart(2, "0")}
              </span>
              {s.label}
            </button>
          );
        })}
      </div>

      {/* panel */}
      <div
        id="pii-pipeline-panel"
        role="tabpanel"
        aria-live="polite"
        className="mt-4 rounded-xl border border-line bg-carbon p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-prose">
            <h4 className="font-display text-base font-semibold text-bone">
              <span className="font-mono text-signal">
                {String(stage).padStart(2, "0")}
              </span>{" "}
              {current.label}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              {current.blurb}
            </p>
          </div>

          <div
            className={`flex shrink-0 rounded-lg border border-line p-1 font-mono text-xs transition-opacity ${
              showMode ? "opacity-100" : "pointer-events-none opacity-40"
            }`}
            role="group"
            aria-label="Masking mode"
          >
            {(["redact", "pseudonymize"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  stopAuto();
                  setMode(m);
                }}
                aria-pressed={mode === m}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  mode === m
                    ? m === "redact"
                      ? "bg-bone/10 text-bone"
                      : "bg-synth/15 text-synth"
                    : "text-graphite hover:text-bone"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* the document */}
        <div className="mt-5 rounded-lg border border-line bg-slate/60 p-4">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-graphite-dim">
            {current.id === "mask" || current.id === "response"
              ? `output · ${mode}`
              : "document"}
          </p>
          <p className="font-mono text-sm leading-loose text-bone">
            {SAMPLE.map((seg, i) => renderSegment(seg, current.id, mode, i))}
          </p>
        </div>

        {current.id === "response" ? (
          <div className="mt-4">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-graphite-dim">
              POST /v1/mask · 200 OK
            </p>
            <pre className="overflow-x-auto rounded-lg border border-line bg-slate/60 p-4 font-mono text-xs leading-relaxed text-graphite">
              <code>{responseJson}</code>
            </pre>
          </div>
        ) : null}

        {/* step controls */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            onClick={() => goto(stage - 1)}
            className="rounded-lg border border-line px-3 py-2 font-mono text-xs text-graphite transition-colors hover:border-graphite-dim hover:text-bone"
          >
            ← prev
          </button>
          <div className="flex gap-1.5" aria-hidden="true">
            {STAGES.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === stage ? "w-6 bg-signal" : "w-1.5 bg-graphite-dim/50"
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => goto(stage + 1)}
            className="rounded-lg border border-line px-3 py-2 font-mono text-xs text-graphite transition-colors hover:border-graphite-dim hover:text-bone"
          >
            next →
          </button>
        </div>
      </div>
    </div>
  );
}
