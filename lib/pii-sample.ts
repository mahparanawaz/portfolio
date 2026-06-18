/**
 * Data model for the PII-masker deep-dive.
 *
 * This mirrors the real engine described in the project: a dual-layer detector
 * where deterministic REGEX handles structured types (email, phone, CNIC, SSN,
 * credit card, IP) and GLiNER zero-shot NER handles contextual types (person,
 * location, org, medical). Two output modes: redact (type tags) and
 * pseudonymize (realistic fakes).
 *
 * Everything here is illustrative sample data — not real personal data.
 */

export type Layer = "regex" | "ner";
export type Mode = "redact" | "pseudonymize";

export interface Token {
  /** literal source text */
  text: string;
  /** entity type tag (uppercase, as the API emits it) */
  type: string;
  /** which detection layer catches it */
  layer: Layer;
  /** redact-mode replacement (type tag) */
  redact: string;
  /** pseudonymize-mode replacement (realistic fake) */
  synth: string;
}

export interface PlainSeg {
  kind: "plain";
  text: string;
}
export interface TokenSeg {
  kind: "token";
  token: Token;
}
export type Segment = PlainSeg | TokenSeg;

/** The sample document, as an ordered stream of plain text and detected tokens. */
export const SAMPLE: Segment[] = [
  { kind: "plain", text: "Patient " },
  {
    kind: "token",
    token: {
      text: "Ayesha Khan",
      type: "PERSON",
      layer: "ner",
      redact: "[PERSON]",
      synth: "Sara Malik",
    },
  },
  { kind: "plain", text: " (CNIC " },
  {
    kind: "token",
    token: {
      text: "35202-1234567-8",
      type: "CNIC",
      layer: "regex",
      redact: "[CNIC]",
      synth: "42101-7654321-0",
    },
  },
  { kind: "plain", text: ") emailed " },
  {
    kind: "token",
    token: {
      text: "ayesha.k@gmail.com",
      type: "EMAIL",
      layer: "regex",
      redact: "[EMAIL]",
      synth: "s.malik@example.com",
    },
  },
  { kind: "plain", text: " from " },
  {
    kind: "token",
    token: {
      text: "39.45.122.7",
      type: "IP",
      layer: "regex",
      redact: "[IP]",
      synth: "10.0.42.18",
    },
  },
  { kind: "plain", text: " about her " },
  {
    kind: "token",
    token: {
      text: "cardiology",
      type: "MEDICAL",
      layer: "ner",
      redact: "[MEDICAL]",
      synth: "neurology",
    },
  },
  { kind: "plain", text: " appointment at " },
  {
    kind: "token",
    token: {
      text: "Shaukat Khanum",
      type: "ORG",
      layer: "ner",
      redact: "[ORG]",
      synth: "City General Hospital",
    },
  },
  { kind: "plain", text: ", " },
  {
    kind: "token",
    token: {
      text: "Lahore",
      type: "LOCATION",
      layer: "ner",
      redact: "[LOCATION]",
      synth: "Karachi",
    },
  },
  { kind: "plain", text: "." },
];

export interface Stage {
  id: string;
  label: string;
  /** short verb-phrase for the rail */
  kicker: string;
  /** one-sentence explanation of what this stage does */
  blurb: string;
}

/** The pipeline, in order. The deep-dive steps through these. */
export const STAGES: Stage[] = [
  {
    id: "ingest",
    label: "Ingest",
    kicker: "raw text in",
    blurb:
      "Free-form text arrives over the REST API. Nothing is trusted yet — every span is a candidate.",
  },
  {
    id: "regex",
    label: "Regex pre-filter",
    kicker: "structured types",
    blurb:
      "Deterministic patterns catch the 7 structured types — email, phone, CNIC, SSN, credit card, IP — fast and with zero ambiguity. This cheap pass runs first so the model only has to reason about what's left.",
  },
  {
    id: "ner",
    label: "GLiNER NER",
    kicker: "contextual types",
    blurb:
      "GLiNER (a pre-trained zero-shot model, integrated — not trained from scratch) labels contextual entities the regex layer can't see: person, location, organisation, medical. Works across 6 languages.",
  },
  {
    id: "mask",
    label: "Mask",
    kicker: "redact / pseudonymize",
    blurb:
      "Every detected span is rewritten. Redact swaps in a type tag; pseudonymize swaps in a realistic fake so the text stays usable downstream.",
  },
  {
    id: "response",
    label: "REST response",
    kicker: "JSON out",
    blurb:
      "The API returns the masked text plus a structured entity list — type, detection source, and character offsets — so callers can audit every decision.",
  },
];

/** Helper: which layers are "active" (highlighted) at a given stage index. */
export function activeLayers(stageId: string): Layer[] {
  switch (stageId) {
    case "ingest":
      return [];
    case "regex":
      return ["regex"];
    default:
      return ["regex", "ner"];
  }
}

/** Build the masked output string for a given mode. */
export function maskedText(mode: Mode): string {
  return SAMPLE.map((seg) =>
    seg.kind === "plain"
      ? seg.text
      : mode === "redact"
        ? seg.token.redact
        : seg.token.synth,
  ).join("");
}

/** Build the structured entity list (with char offsets) for the JSON response. */
export function entityList(): Array<{
  type: string;
  source: Layer;
  start: number;
  end: number;
}> {
  const out: Array<{ type: string; source: Layer; start: number; end: number }> =
    [];
  let cursor = 0;
  for (const seg of SAMPLE) {
    if (seg.kind === "plain") {
      cursor += seg.text.length;
    } else {
      out.push({
        type: seg.token.type,
        source: seg.token.layer,
        start: cursor,
        end: cursor + seg.token.text.length,
      });
      cursor += seg.token.text.length;
    }
  }
  return out;
}
