import { Section } from "./ui/Section";

export function About() {
  return (
    <Section
      index="01"
      id="about"
      title="About"
      intro="A frontend developer who kept following problems downward — into Rust, into NLP, into security — because the interesting bugs always lived below the UI."
    >
      <div className="grid gap-8 md:grid-cols-2">
        <p className="max-w-prose leading-relaxed text-graphite">
          I&apos;m a software developer based in Lahore. Day to day I ship
          frontend in React and Next.js, but I&apos;m happiest when a problem
          pulls me down the stack — wiring REST APIs, reaching for Rust when
          performance or correctness matters, or integrating NLP models into a
          real product flow.
        </p>
        <p className="max-w-prose leading-relaxed text-graphite">
          I&apos;m currently doing an{" "}
          <span className="text-bone">MS in Cyber Security at FAST NUCES</span>{" "}
          (in progress), which keeps reframing how I build: every interface is
          also an attack surface. I hold a{" "}
          <span className="text-bone">
            BS in Computer Science from GC University Faisalabad
          </span>{" "}
          (CGPA 3.54).
        </p>
      </div>
    </Section>
  );
}
