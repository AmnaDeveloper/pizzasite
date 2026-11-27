import type React from 'react';
import Link from 'next/link';
import { Montserrat } from 'next/font/google';
import { ArrowRight, CircleHelp, Clock, type LucideIcon } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { authors } from '@/data/authors';
import type { Faq, MenuItem } from '@/data/types';
import { absoluteUrl } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema, menuItemSchema } from '@/lib/seo/schema';
import { BRAND, NOT_AFFILIATED_SHORT, SITE_URL } from '@/lib/site-config';
import { formatLongDate, toIsoDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';

/*
 * Shared building blocks for the hand-built menu pages, so every page uses
 * the same type, colors and band rhythm while laying out its own content.
 */

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-montserrat',
});

/* Headings use --font-heading site-wide; point it at Montserrat on these pages. */
const FONT_SCOPE = { '--font-heading': 'var(--font-montserrat), Arial, sans-serif' } as React.CSSProperties;

/** Wraps a page outside PageShell (the home page) in the same Montserrat type. */
export function MontserratScope({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`${montserrat.className} ${montserrat.variable} ${className}`} style={FONT_SCOPE}>
      {children}
    </div>
  );
}

export const WHITE = 'bg-white';
export const GRAY = 'bg-[#F9FAFB]';
export const EDGE = 'border border-[#E5E7EB]';
export const BAND = 'px-4 py-16 sm:py-20';
export const INK = 'text-[#111827]';
export const BODY = 'text-[#374151]';
export const SOFT = 'text-[#4B5563]';
export const MUTED = 'text-[#6B7280]';
export const H2 = `text-center text-[1.65rem] font-extrabold uppercase leading-tight tracking-[0.01em] ${INK} sm:text-[2.1rem]`;
export const SUB = `mx-auto mt-3 max-w-xl text-center text-[16.5px] leading-relaxed ${MUTED}`;
export const LINK = 'font-semibold text-brand-dark underline underline-offset-2 hover:text-brand';

export const usd = (n: number) => `$${n.toFixed(2)}`;
/** "a" or "an" before a dollar amount, by how the number is spoken (an $8.49, a $10.99). */
export const aUsd = (n: number) => {
  const whole = String(Math.floor(n));
  const an = whole.startsWith('8') || whole === '11' || whole === '18';
  return `${an ? 'an' : 'a'} ${usd(n)}`;
};
export const DIAMETER: Record<string, number> = { Small: 10, Medium: 12, Large: 14, 'Extra Large': 16 };
export const area = (inches: number) => Math.PI * (inches / 2) ** 2;

/** A price copied from the Columbus cart; throws if the row is missing. */
export function checkedPrice(name: string): number {
  const row = verified.items.find((x) => x.name === name);
  if (!row) throw new Error(`Missing checked price: ${name}`);
  return row.price;
}

export function PageShell({
  item,
  h1,
  description,
  published,
  updated,
  faqs,
  children,
}: {
  item: MenuItem;
  h1: string;
  description: string;
  published: string;
  updated: string;
  faqs: Faq[];
  children: React.ReactNode;
}) {
  const url = absoluteUrl(`/menus-prices/${item.slug}`);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Menu & Prices', path: '/menus-prices' },
    { name: item.title, path: `/menus-prices/${item.slug}` },
  ];
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: h1,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    about: { '@id': `${url}#item` },
    image: absoluteUrl(item.image),
    datePublished: published,
    dateModified: updated,
    inLanguage: 'en-US',
    author: authors.map((a) => ({
      '@type': 'Person',
      name: a.name,
      jobTitle: a.role,
      url: absoluteUrl(`/team#${a.slug}`),
    })),
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  return (
    <div className={`${montserrat.className} ${montserrat.variable} -mb-20`} style={FONT_SCOPE}>
      <JsonLd data={[article, menuItemSchema(item), breadcrumbSchema(crumbs), faqSchema(faqs)]} />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={crumbs} />
        </div>
      </div>
      {children}
    </div>
  );
}

/** Blue hero band: white headline with one word in red on a white chip. */
export function Hero({
  lead,
  accent,
  updated,
  children,
}: {
  lead: string;
  accent: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <header className="bg-navy px-4 pb-14 pt-10 text-center sm:pb-16">
      <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Updated <time dateTime={toIsoDate(updated)}>{formatLongDate(updated)}</time>
      </p>
      <h1 className="mx-auto mt-6 max-w-3xl text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] text-white sm:text-[3.4rem]">
        {lead} <span className="mt-2 inline-block bg-white px-4 pb-1 pt-1.5 text-brand">{accent}</span>
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-white/90 sm:text-[18.5px]">{children}</p>
      <p className="mt-6 text-[13px] text-white/75">
        By{' '}
        {authors.map((a, i) => (
          <span key={a.slug}>
            {i > 0 ? ' and ' : ''}
            <Link href={`/team#${a.slug}`} className="font-semibold text-white hover:underline">
              {a.name}
            </Link>
          </span>
        ))}
      </p>
    </header>
  );
}

export function ShortAnswer({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border border-[#EBC873] bg-[#FFF8E1] p-5">
      <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-[#B7791F]" aria-hidden="true" />
      <div>
        <p className="text-[16px] font-bold text-[#5C2E0B]">{title}</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#7A4A1E]">{children}</p>
      </div>
    </div>
  );
}

export function SectionHead({
  id,
  title,
  sub,
  align = 'center',
}: {
  id: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  /** 'left' gives a left-aligned heading with a red rule, for pages laid out as a column. */
  align?: 'center' | 'left';
}) {
  if (align === 'left') {
    return (
      <div className="mx-auto max-w-3xl">
        <span className="block h-1 w-12 bg-brand" aria-hidden="true" />
        <h2 id={id} className={`mt-4 text-[1.6rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[2rem]`}>
          {title}
        </h2>
        {sub ? <p className={`mt-2 max-w-2xl text-[16.5px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
      </div>
    );
  }
  return (
    <>
      <h2 id={id} className={H2}>
        {title}
      </h2>
      {sub ? <p className={SUB}>{sub}</p> : null}
    </>
  );
}

/** Author names and the updated date, for heroes that do not use the band. */
export function Byline({ updated, light = false }: { updated: string; light?: boolean }) {
  const tone = light ? 'text-white/80' : MUTED;
  const name = light ? 'text-white' : INK;
  return (
    <p className={`text-[13.5px] ${tone}`}>
      By{' '}
      {authors.map((a, i) => (
        <span key={a.slug}>
          {i > 0 ? ' and ' : ''}
          <Link href={`/team#${a.slug}`} className={`font-semibold hover:underline ${name}`}>
            {a.name}
          </Link>
        </span>
      ))}
      <span className="mx-2 opacity-50">|</span>
      Updated <time dateTime={toIsoDate(updated)}>{formatLongDate(updated)}</time>
    </p>
  );
}

/** Two-column hero on a light background: headline left, a visual right. */
export function HeroSplit({
  eyebrow,
  title,
  intro,
  updated,
  aside,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  updated: string;
  aside: React.ReactNode;
}) {
  return (
    <header className={`${GRAY} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
      <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">{eyebrow}</p>
          <h1 className={`mt-3 text-[2.2rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[3rem]`}>{title}</h1>
          <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>{intro}</p>
          <div className="mt-6">
            <Byline updated={updated} />
          </div>
        </div>
        <div>{aside}</div>
      </div>
    </header>
  );
}

/** Left-aligned hero on white with a strip of content underneath. */
export function HeroLeft({
  label,
  title,
  intro,
  updated,
  strip,
}: {
  label: string;
  title: string;
  intro: React.ReactNode;
  updated: string;
  strip: React.ReactNode;
}) {
  return (
    <header className={`${WHITE} px-4 pb-12 pt-10 sm:pb-14`}>
      <div className="mx-auto max-w-4xl">
        <span className="inline-block bg-navy px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-white">
          {label}
        </span>
        <h1 className={`mt-5 max-w-3xl text-[2.2rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[3.1rem]`}>
          {title}
        </h1>
        <p className={`mt-5 max-w-2xl text-[17.5px] leading-[1.75] ${BODY}`}>{intro}</p>
        <div className="mt-6">
          <Byline updated={updated} />
        </div>
        <div className="mt-10">{strip}</div>
      </div>
    </header>
  );
}

/** Half blue, half white: headline on the blue side, one big figure on the white. */
export function HeroStat({
  title,
  intro,
  updated,
  stat,
}: {
  title: string;
  intro: React.ReactNode;
  updated: string;
  stat: React.ReactNode;
}) {
  return (
    <header className="grid lg:grid-cols-2">
      <div className="bg-navy px-4 py-12 text-white sm:px-10 sm:py-16 lg:pl-[max(2.5rem,calc((100vw-64rem)/2))]">
        <h1 className="text-[2.2rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] sm:text-[3rem]">{title}</h1>
        <p className="mt-5 max-w-lg text-[17px] leading-[1.75] text-white/90">{intro}</p>
        <div className="mt-6">
          <Byline updated={updated} light />
        </div>
      </div>
      <div className={`${WHITE} flex items-center justify-center border-b border-[#E5E7EB] px-4 py-12 lg:border-b-0`}>
        {stat}
      </div>
    </header>
  );
}

/** Where each figure on the page comes from, as a compact table. */
export function SourceTable({
  rows,
}: {
  rows: { figure: string; value: string; source: 'Checked' | 'Published' | 'Estimate' | 'Reported' }[];
}) {
  const tone = {
    Checked: 'bg-navy-soft text-navy-dark',
    Published: 'bg-[#EEF2F7] text-[#1F2937]',
    Estimate: 'bg-[#F3F4F6] text-[#4B5563]',
    Reported: 'bg-navy-soft text-brand-dark',
  };
  return (
    <div className={`mx-auto mt-8 max-w-3xl ${EDGE} ${WHITE}`}>
      <table className="w-full text-left text-[14px] sm:text-[14.5px]">
        <thead className={`${GRAY} text-[12.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
          <tr>
            <th scope="col" className="px-4 py-3">Figure</th>
            <th scope="col" className="px-4 py-3">Value</th>
            <th scope="col" className="px-4 py-3">Source</th>
          </tr>
        </thead>
        <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
          {rows.map((r) => (
            <tr key={r.figure}>
              <th scope="row" className="px-4 py-3 font-medium">{r.figure}</th>
              <td className="px-4 py-3 font-bold tabular-nums">{r.value}</td>
              <td className="px-4 py-3">
                <span className={`inline-block px-2 py-0.5 text-[12px] font-bold ${tone[r.source]}`}>{r.source}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** FAQ as a native accordion, first answer open. */
export function FaqAccordion({
  id = 'faq',
  title,
  faqs,
  tone = 'white',
}: {
  id?: string;
  title: string;
  faqs: Faq[];
  tone?: 'gray' | 'white';
}) {
  return (
    <section aria-labelledby={id} className={`${tone === 'gray' ? GRAY : WHITE} ${BAND}`}>
      <SectionHead id={id} title={title} align="left" />
      <div className="mx-auto mt-8 max-w-3xl border-t-2 border-navy">
        {faqs.map((f, i) => (
          <details key={f.question} className="group border-b border-[#E5E7EB]" open={i === 0}>
            <summary
              className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-bold ${INK} [&::-webkit-details-marker]:hidden`}
            >
              {f.question}
              <span className="grid h-7 w-7 shrink-0 place-items-center bg-brand text-[18px] font-bold leading-none text-white transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className={`pb-5 pr-10 text-[15.5px] leading-[1.75] ${BODY}`}>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** FAQ in two columns of plain question and answer pairs. */
export function FaqGrid({ id = 'faq', title, faqs }: { id?: string; title: string; faqs: Faq[] }) {
  return (
    <section aria-labelledby={id} className={`${GRAY} ${BAND}`}>
      <SectionHead id={id} title={title} />
      <dl className="mx-auto mt-10 grid max-w-4xl gap-x-10 gap-y-8 sm:grid-cols-2">
        {faqs.map((f) => (
          <div key={f.question} className="border-l-4 border-navy pl-5">
            <dt className={`text-[17px] font-bold leading-snug ${INK}`}>{f.question}</dt>
            <dd className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** FAQ as a numbered list. */
export function FaqNumbered({ id = 'faq', title, faqs }: { id?: string; title: string; faqs: Faq[] }) {
  return (
    <section aria-labelledby={id} className={`${WHITE} ${BAND}`}>
      <SectionHead id={id} title={title} />
      <ol className="mx-auto mt-10 max-w-2xl space-y-7">
        {faqs.map((f, i) => (
          <li key={f.question} className="grid grid-cols-[2.5rem_1fr] gap-4">
            <span className="text-[1.6rem] font-extrabold leading-none tabular-nums text-brand">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className={`text-[17.5px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Two link cards instead of a band. */
export function CtaCards({ cards }: { cards: { href: string; title: string; text: string }[] }) {
  return (
    <section className={`${WHITE} px-4 py-14`}>
      <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        {cards.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className={`group block p-6 transition ${i === 0 ? 'bg-navy text-white hover:bg-navy-dark' : 'bg-brand text-white hover:bg-brand-dark'}`}
          >
            <p className="flex items-center justify-between text-[18px] font-extrabold">
              {c.title}
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden="true" />
            </p>
            <p className="mt-2 text-[14.5px] text-white/90">{c.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** A single bordered call to action inside the page column. */
export function CtaInline({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <section className={`${WHITE} px-4 pb-6 pt-14`}>
      <div className="mx-auto flex max-w-3xl flex-col gap-4 border-2 border-brand p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`text-[18px] font-extrabold ${INK}`}>{title}</p>
          <p className={`mt-1 text-[15px] ${BODY}`}>{text}</p>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center justify-center gap-2 bg-brand px-5 py-3 text-[15px] font-bold text-white transition hover:bg-brand-dark"
        >
          {label}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function IconBox({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className={`grid h-8 w-8 place-items-center bg-white ${EDGE}`}>
      <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
    </span>
  );
}

export function FaqList({
  id = 'faq',
  title,
  faqs,
  tone = 'gray',
}: {
  id?: string;
  title: string;
  faqs: Faq[];
  /** Band color, so the page keeps alternating white and gray. */
  tone?: 'gray' | 'white';
}) {
  const band = tone === 'gray' ? GRAY : WHITE;
  const card = tone === 'gray' ? WHITE : GRAY;
  return (
    <section aria-labelledby={id} className={`${band} ${BAND}`}>
      <SectionHead id={id} title={title} />
      <div className="mx-auto mt-9 max-w-2xl space-y-3.5">
        {faqs.map((f) => (
          <div key={f.question} className={`${EDGE} ${card} p-6`}>
            <h3 className={`text-[18px] font-bold leading-snug ${INK}`}>{f.question}</h3>
            <p className={`mt-2.5 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NotChecked({ items }: { items: string[] }) {
  return (
    <ul className="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-2">
      {items.map((t) => (
        <li key={t} className={`flex gap-3 ${GRAY} ${EDGE} p-4 text-[14.5px] leading-relaxed ${BODY}`}>
          <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
}

export function CtaBand() {
  return (
    <section className="bg-navy px-4 py-14 text-center text-white">
      <h2 className="text-[1.6rem] font-extrabold uppercase tracking-[0.01em] sm:text-[2rem]">Check your own store</h2>
      <p className="mx-auto mt-3 max-w-xl text-[16px] text-white/85">
        Prices are set store by store. Compare the rest of the menu, then confirm the total in the cart.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/menus-prices"
          className="inline-flex items-center gap-2 bg-white px-6 py-3 text-[15px] font-bold text-navy-dark transition hover:bg-[#F9FAFB]"
        >
          See the full menu
        </Link>
        <Link
          href="/coupons"
          className="inline-flex items-center gap-2 bg-brand px-6 py-3 text-[15px] font-bold text-white transition hover:bg-brand-dark"
        >
          Current deals
        </Link>
      </div>
    </section>
  );
}

export function MoreLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <nav aria-label="More menu prices" className={`${WHITE} px-4 pb-24 pt-12`}>
      <p className={`mx-auto max-w-3xl text-[14px] font-bold ${INK}`}>More from the menu</p>
      <ul className="mx-auto mt-4 flex max-w-3xl flex-wrap gap-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`inline-flex items-center gap-1.5 ${EDGE} bg-white px-4 py-2 text-[14px] font-semibold ${BODY} transition hover:border-brand hover:text-brand-dark`}
            >
              {l.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className={`mx-auto mt-10 max-w-3xl text-[12.5px] ${MUTED}`}>{NOT_AFFILIATED_SHORT}</p>
    </nav>
  );
}

export { BRAND };
