"use client";

import { Component, type ReactNode } from "react";
import { HeroFallback } from "./HeroFallback";

/*
  Defense-in-depth for the 3D hero.

  `canRun3D()` in HeroBackground is only a *predictive* gate — it probes a
  throwaway canvas for a WebGL context before we mount the live field. But a
  passing probe does NOT guarantee the real <Canvas> will initialise: the
  browser caps concurrent WebGL contexts (~16), a driver may refuse the
  "high-performance" power preference, a shader can fail to compile, or the GPU
  process can die mid-session. Any of those throw *inside* the R3F render.

  Without a boundary, such a throw unmounts the WHOLE React tree — the entire
  page white-screens over a decorative background. This boundary contains the
  blast radius: if the 3D field throws for any reason, we render the exact same
  static SVG fallback the rest of the app already uses. The hero always paints;
  the 3D is pure enhancement on top.
*/
type Props = { children: ReactNode };
type State = { failed: boolean };

export class HeroCanvasBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // Non-fatal: the fallback is already showing. Keep it out of the way in
    // production but leave a breadcrumb for debugging.
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn("[hero] 3D field failed; using static fallback.", error);
    }
  }

  render() {
    if (this.state.failed) return <HeroFallback />;
    return this.props.children;
  }
}
