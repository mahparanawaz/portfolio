import { Section } from "./ui/Section";
import { Reveal } from "./ui/Reveal";

interface Role {
  company: string;
  title: string;
  period: string;
  points: string[];
}

const ROLES: Role[] = [
  {
    company: "Slora AI",
    title: "Junior Developer",
    period: "2025 — present",
    points: [
      "Building frontend modules for AI products in React and Next.js.",
      "Integrating REST APIs between the UI and backend services.",
      "Maintaining reusable component libraries in Tailwind.",
    ],
  },
  {
    company: "Gamica Cloud",
    title: "Frontend Developer",
    period: "Jan — Jul 2025",
    points: [
      "Shipped production UIs in Next.js, React and Bootstrap.",
      "Applied code-splitting and lazy-loading to improve load performance.",
      "Managed application state with Redux Toolkit.",
    ],
  },
];

export function Timeline() {
  return (
    <Section
      index="04"
      id="experience"
      title="Experience"
      intro="Short track, steep slope — each role pushed me further across the stack."
    >
      <ol className="relative ml-3 border-l border-line">
        {ROLES.map((r) => (
          <Reveal as="li" key={r.company} className="relative pb-12 pl-8 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border border-signal bg-carbon"
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-bone">
                {r.company}
              </h3>
              <span className="font-mono text-xs text-signal">{r.period}</span>
            </div>
            <p className="mt-1 font-mono text-sm text-graphite">{r.title}</p>
            <ul className="mt-4 space-y-2">
              {r.points.map((p) => (
                <li
                  key={p}
                  className="flex gap-2.5 text-sm leading-relaxed text-graphite"
                >
                  <span className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-graphite-dim" />
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
