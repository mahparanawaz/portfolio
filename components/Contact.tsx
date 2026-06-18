import { Section } from "./ui/Section";
import { Reveal } from "./ui/Reveal";

const LINKS = [
  {
    label: "Email",
    value: "nawazmahpara8@gmail.com",
    href: "mailto:nawazmahpara8@gmail.com",
  },
  {
    label: "GitHub",
    value: "github.com/mahparanawaz",
    href: "https://github.com/mahparanawaz",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/mahpara-nawaz-18583333b",
    href: "https://linkedin.com/in/mahpara-nawaz-18583333b",
  },
];

export function Contact() {
  return (
    <Section
      index="05"
      id="contact"
      title="Get in touch"
      intro="Open to roles and freelance work where range matters — frontend that has to be fast and correct, or systems that have to be trustworthy."
    >
      <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {LINKS.map((l) => (
          <Reveal as="li" key={l.label} className="bg-carbon">
            <a
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex h-full flex-col gap-2 p-6 transition-colors hover:bg-slate"
            >
              <span className="font-mono text-xs uppercase tracking-widest text-graphite-dim">
                {l.label}
              </span>
              <span className="break-all font-mono text-sm text-bone transition-colors group-hover:text-signal">
                {l.value} ↗
              </span>
            </a>
          </Reveal>
        ))}
      </ul>

      <p className="mt-16 font-mono text-xs text-graphite-dim">
        Designed &amp; built by me with Next.js, TypeScript &amp; Tailwind.
      </p>
    </Section>
  );
}
