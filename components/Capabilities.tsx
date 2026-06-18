import { Section } from "./ui/Section";
import { Reveal } from "./ui/Reveal";

/*
  Six equal-weight areas. Frontend Engineering comes first and carries a subtle
  signal accent + "core" tag to signal it's the centre of gravity — but every
  card shares the same size and treatment so the page reads as "frontend
  engineer with genuine range", not a list dominated by one specialism.
  Every item traces to the brief; ML is framed as integration, cloud is not
  inflated past EC2/S3/Lambda/Vercel.
*/
interface Area {
  title: string;
  note: string;
  items: string[];
  core?: boolean;
}

const AREAS: Area[] = [
  {
    title: "Frontend Engineering",
    note: "core",
    core: true,
    items: ["React", "Next.js", "TypeScript", "Redux Toolkit"],
  },
  {
    title: "UI Architecture",
    note: "reusable, composable",
    items: [
      "Component libraries",
      "Component architecture",
      "Tailwind",
      "Bootstrap",
    ],
  },
  {
    title: "Performance & A11y",
    note: "fast, accessible",
    items: [
      "Code-splitting",
      "Lazy-loading",
      "Responsive design",
      "60fps / no CLS",
    ],
  },
  {
    title: "Systems · Rust",
    note: "when correctness matters",
    items: ["Rust", "Axum", "C++", "REST API design"],
  },
  {
    title: "Applied ML · NLP",
    note: "integrating models",
    items: ["GLiNER (zero-shot NER)", "NER / NLP pipelines", "Python"],
  },
  {
    title: "Cloud & Deploy",
    note: "what I've shipped on",
    items: ["AWS EC2", "AWS S3", "AWS Lambda", "Vercel"],
  },
];

export function Capabilities() {
  return (
    <Section
      index="02"
      id="capabilities"
      title="Capabilities"
      intro="Frontend is the core of what I do. These are the six areas I work across — the rest exist to make the interfaces faster, sturdier and smarter."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {AREAS.map((a) => (
          <Reveal
            key={a.title}
            className={`h-full rounded-xl border bg-slate p-6 ${
              a.core ? "border-signal/40 ring-1 ring-signal/20" : "border-line"
            }`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-bone">
                {a.title}
              </h3>
              <span
                className={`font-mono text-[11px] ${
                  a.core ? "text-signal" : "text-graphite-dim"
                }`}
              >
                {a.note}
              </span>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {a.items.map((it) => (
                <li
                  key={it}
                  className="rounded-md border border-line bg-carbon px-2.5 py-1 font-mono text-xs text-graphite"
                >
                  {it}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
