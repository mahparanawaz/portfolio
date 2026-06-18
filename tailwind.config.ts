import type { Config } from "tailwindcss";

/**
 * Palette is driven by CSS custom properties (see app/globals.css) so the
 * semantic names map 1:1 to the design rationale:
 *   carbon/slate  = substrate + raised surfaces (the systems layer)
 *   bone/graphite = human text + mechanical/regex layer
 *   signal        = the single bold accent (CTAs, focus, NER detection)
 *   synth         = scoped to pseudonymized output only
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        carbon: "var(--carbon)",
        slate: "var(--slate)",
        "slate-2": "var(--slate-2)",
        bone: "var(--bone)",
        graphite: "var(--graphite)",
        "graphite-dim": "var(--graphite-dim)",
        signal: "var(--signal)",
        synth: "var(--synth)",
        line: "var(--line)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        prose: "68ch",
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      keyframes: {
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "caret-blink": "caret-blink 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
