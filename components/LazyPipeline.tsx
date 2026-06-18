"use client";

import dynamic from "next/dynamic";

/*
  The deep-dive (canvas + framer-motion stepper) is the heaviest interactive
  piece. It now lives INSIDE the PII project card and only mounts when the
  visitor expands it, so it never weighs down the initial payload and never
  occupies an empty standalone region. ssr:false keeps it out of the server
  payload; the skeleton is compact (it only ever shows for a moment after the
  user opts in).
*/
const PiiPipelineWidget = dynamic(
  () => import("./PipelineDeepDive").then((m) => m.PiiPipelineWidget),
  {
    ssr: false,
    loading: () => (
      <div className="mt-5 grid min-h-[120px] place-items-center rounded-xl border border-line bg-carbon">
        <p className="font-mono text-xs text-graphite-dim">
          loading interactive pipeline…
        </p>
      </div>
    ),
  },
);

export function LazyPipeline() {
  return <PiiPipelineWidget />;
}
