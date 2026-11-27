import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * The single section header used on the homepage: a small red eyebrow with a
 * rule either side, a centered uppercase black title, a centered intro and an
 * optional text link underneath. One pattern for every band, so the long page
 * reads as a calm sequence of identical blocks.
 */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  ctaHref,
  ctaLabel,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="flex items-center justify-center gap-3 text-[12px] font-bold uppercase tracking-[0.18em] text-brand">
        <span aria-hidden="true" className="h-px w-8 bg-brand" />
        {eyebrow}
        <span aria-hidden="true" className="h-px w-8 bg-brand" />
      </p>
      <h2
        id={id}
        className="mt-3 scroll-mt-32 text-balance font-heading text-[1.65rem] font-extrabold uppercase leading-tight tracking-[0.01em] text-[#111827] sm:text-[2.1rem]"
      >
        {title}
      </h2>
      {intro ? (
        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-[#4B5563]">{intro}</p>
      ) : null}
      {ctaHref && ctaLabel ? (
        <Link
          href={ctaHref}
          className="mt-5 inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark underline-offset-4 hover:text-brand hover:underline"
        >
          {ctaLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
