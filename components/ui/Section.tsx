import { Reveal } from "./Reveal";

/**
 * Editorial section wrapper. The left "ledger" rail carries a mono index
 * (00 / 01 / 02 …) — line-numbering as a quiet signal of systems thinking.
 * On mobile the rail collapses to an inline kicker so nothing is lost.
 */
export function Section({
  index,
  id,
  title,
  intro,
  children,
}: {
  index: string;
  id: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20 sm:px-8 md:py-28"
    >
      <div className="grid gap-10 md:grid-cols-[6rem_1fr] md:gap-12">
        <div className="md:pt-2">
          <span className="ledger font-mono text-sm text-graphite-dim">
            {index}
          </span>
        </div>
        <div>
          <Reveal>
            <h2
              id={`${id}-title`}
              className="font-display text-3xl font-semibold tracking-tightest text-bone sm:text-4xl"
            >
              {title}
            </h2>
            {intro ? (
              <div className="mt-4 max-w-prose text-balance text-base leading-relaxed text-graphite sm:text-lg">
                {intro}
              </div>
            ) : null}
          </Reveal>
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
