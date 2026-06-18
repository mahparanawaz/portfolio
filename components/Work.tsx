import { Section } from "./ui/Section";
import { Reveal } from "./ui/Reveal";
import { ProjectCard, type Project } from "./ProjectCard";

/*
  All engineering projects share one card and the same problem / what-I-built
  depth, so none dominates. PII stays first and featured (and carries the
  interactive pipeline as an opt-in disclosure), but the dashboard and tracker
  get equal treatment. Freelance is a clearly labelled, lighter second group.
*/
const ENGINEERING: Project[] = [
  {
    name: "PII Masking Tool",
    featured: true,
    pipeline: true,
    stack: ["Rust", "Axum", "GLiNER", "REST"],
    problem:
      "Teams want to put real text — support tickets, medical notes — through LLMs and analytics, but that text is full of personal data that can't leave unmasked, and naive find-and-replace misses anything contextual.",
    solution:
      "A dual-layer engine: deterministic regex catches 7 structured types (email, phone, CNIC, SSN, credit card, IP), then an integrated GLiNER zero-shot model labels 8+ contextual types (person, location, org, medical). Two modes — redact to type tags or pseudonymize to realistic fakes — multilingual across 6 languages, served as a REST API.",
    link: {
      href: "https://github.com/mahparanawaz/pii-masker",
      label: "github.com/mahparanawaz/pii-masker",
    },
  },
  {
    name: "Student Collaboration Dashboard",
    stack: ["Next.js", "Tailwind", "RBAC"],
    problem:
      "Student teams scatter resources, assignments and project state across chats and docs with no shared source of truth — and no boundary between what students and staff are allowed to change.",
    solution:
      "A Next.js dashboard with real-time resource sharing, assignment coordination and project tracking, all gated by role-based access control so each role sees and edits only what it should. Built with a reusable Tailwind component set.",
  },
  {
    name: "Expense Tracker",
    stack: ["React", "Redux", "LocalStorage"],
    problem:
      "Tracking personal spending shouldn't require an account or a backend; the simplest version should just work instantly on your own device and survive a refresh.",
    solution:
      "A React + Redux app with category filtering and monthly summaries, persisted to local storage for a zero-backend experience — a focused study in clean, predictable client-side state.",
  },
];

interface Freelance {
  name: string;
  stack: string[];
  blurb: string;
}

const FREELANCE: Freelance[] = [
  {
    name: "Voice AI agents",
    stack: ["VAPI", "Twilio"],
    blurb:
      "Conversational voice agents wired to telephony for inbound and outbound client call flows.",
  },
  {
    name: "Automation pipelines",
    stack: ["n8n", "Make.com"],
    blurb:
      "Multi-service automations that move data and trigger actions across tools with no manual steps.",
  },
  {
    name: "Shopify storefronts",
    stack: ["Shopify", "Analytics"],
    blurb:
      "Storefronts delivered with conversion and event tracking wired in for measurable outcomes.",
  },
];

function TrackHeading({
  label,
  caption,
}: {
  label: string;
  caption: string;
}) {
  return (
    <Reveal className="flex items-baseline gap-3">
      <h3 className="font-mono text-sm uppercase tracking-widest text-bone">
        {label}
      </h3>
      <span className="h-px flex-1 bg-line" />
      <span className="font-mono text-[11px] text-graphite-dim">{caption}</span>
    </Reveal>
  );
}

export function Work() {
  return (
    <Section
      index="03"
      id="work"
      title="Selected work"
      intro="Engineering projects I designed and built, kept honestly separate from freelance delivery for clients."
    >
      <div className="space-y-14">
        <div>
          <TrackHeading label="Engineering" caption="designed & built" />
          {/* single column so every card is an equal-width peer and the PII
              card's expandable pipeline has full width to breathe */}
          <ul className="mt-6 grid gap-4">
            {ENGINEERING.map((p) => (
              <ProjectCard key={p.name} project={p} />
            ))}
          </ul>
        </div>

        <div>
          <TrackHeading label="Freelance" caption="client delivery" />
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {FREELANCE.map((f) => (
              <Reveal
                as="li"
                key={f.name}
                className="flex flex-col rounded-xl border border-line bg-slate p-6"
              >
                <h4 className="font-display text-lg font-semibold text-bone">
                  {f.name}
                </h4>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {f.stack.map((s) => (
                    <li
                      key={s}
                      className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-graphite"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-graphite">
                  {f.blurb}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
