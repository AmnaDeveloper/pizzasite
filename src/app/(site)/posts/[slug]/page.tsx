import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CalendarCheck, Clock } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import PostCard from '@/components/PostCard';
import ArticleToc from '@/components/ArticleToc';
import AuthorBio from '@/components/AuthorBio';
import PriceNote from '@/components/PriceNote';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import { MontserratScope } from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { articleSchema, breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { getPost, getRelatedPosts, postSlugs } from '@/lib/content';
import { withHeadingIds, type PostHeading } from '@/lib/post-headings';
import { getAuthor } from '@/data/authors';
import type { Author, Post } from '@/data/types';
import { CURRENCY_SYMBOL } from '@/lib/site-config';
import { formatLongDate, toIsoDate, withCurrentMonthYear } from '@/lib/utils/date';

/** The research pages, linked from every guide. */
const RESEARCH = [
  { href: '/menus-prices', label: 'Menu prices from a real cart' },
  { href: '/coupons', label: 'Every deal, worked out' },
  { href: '/delivery-near-me', label: 'What delivery really costs' },
  { href: '/hours', label: 'Store hours, day by day' },
  { href: '/rewards', label: 'Rewards, priced' },
];

const INK = 'text-[#111827]';
const BODY = 'text-[#374151]';
const MUTED = 'text-[#6B7280]';
const EDGE = 'border border-[#E5E7EB]';

export function generateStaticParams() {
  return postSlugs.map((slug) => ({ slug }));
}

export const revalidate = 86400;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: 'Guide not found' };
  const author = getAuthor(post.author);
  return generatePageSEO({
    title: post.title,
    description: post.excerpt,
    path: `/posts/${post.slug}`,
    image: post.image,
    imageAlt: post.imageAlt,
    keywords: post.keywords,
    type: 'article',
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
    authors: author ? [author.name] : undefined,
  });
}

/* ── Shared pieces ──────────────────────────────────────────────────────── */

function Byline({ post, author, light = false, center = false }: { post: Post; author?: Author; light?: boolean; center?: boolean }) {
  const tone = light ? 'text-white/90' : MUTED;
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] ${tone} ${center ? 'justify-center' : ''}`}>
      {author ? (
        <Link href={`/team#${author.slug}`} className="group inline-flex items-center gap-2.5">
          <Image
            src={author.avatar}
            alt={author.avatarAlt}
            width={36}
            height={36}
            className={`h-9 w-9 rounded-full object-cover ${light ? 'ring-2 ring-white/40' : ''}`}
          />
          <span className="text-left">
            <span className={`block font-bold group-hover:underline ${light ? 'text-white' : INK}`}>{author.name}</span>
            <span className="block text-[12px]">{author.role}</span>
          </span>
        </Link>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {post.readTime} min read
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CalendarCheck className="h-4 w-4" aria-hidden="true" />
        Updated <time dateTime={toIsoDate(post.dateModified)}>{formatLongDate(post.dateModified)}</time>
      </span>
    </div>
  );
}

function Pricing({ post }: { post: Post }) {
  if (!post.pricing) return null;
  const cal = post.pricing.label.toLowerCase().includes('calorie');
  return (
    <aside aria-label="Price context" className={`mb-8 ${EDGE} border-t-4 border-t-brand bg-[#F9FAFB] p-5`}>
      <h2 className={`text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{post.pricing.label}</h2>
      <p className="mt-1 font-heading text-3xl font-extrabold text-brand">
        {cal
          ? `${post.pricing.from} to ${post.pricing.to}`
          : `${CURRENCY_SYMBOL}${post.pricing.from} to ${CURRENCY_SYMBOL}${post.pricing.to}`}
      </p>
      <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>{post.pricing.note}</p>
      <PriceNote className="mt-3" />
    </aside>
  );
}

function Body({ html }: { html: string }) {
  return <div className="prose-guide article-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Tags({ post }: { post: Post }) {
  if (!post.tags.length) return null;
  return (
    <ul className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-6">
      <li className={`text-[12px] font-extrabold uppercase tracking-[0.1em] ${INK}`}>Topics</li>
      {post.tags.map((tag) => (
        <li key={tag} className={`${EDGE} bg-[#F9FAFB] px-3 py-1 text-[13px] font-semibold capitalize text-[#4B5563]`}>
          {tag}
        </li>
      ))}
    </ul>
  );
}

function FaqHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className={`font-heading text-[1.6rem] font-extrabold uppercase leading-tight ${INK}`}>
      {children}
    </h2>
  );
}

/** Six FAQ treatments, one per layout. */
function Faqs({ post, variant }: { post: Post; variant: NonNullable<Post['layout']> }) {
  if (!post.faqs.length) return null;
  const id = `faq-${post.slug}`;
  const f = post.faqs;
  if (variant === 'banner') {
    return (
      <section aria-labelledby={id} className="mt-12">
        <FaqHeading id={id}>Quick questions</FaqHeading>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {f.map((q) => (
            <div key={q.question} className={`${EDGE} bg-white p-5`}>
              <h3 className={`text-[16px] font-bold leading-snug ${INK}`}>{q.question}</h3>
              <p className={`mt-2 text-[14.5px] leading-[1.7] ${BODY}`}>{q.answer}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }
  if (variant === 'centered') {
    return (
      <section aria-labelledby={id} className="mt-12">
        <FaqHeading id={id}>Common questions</FaqHeading>
        <ol className="mt-6 space-y-5">
          {f.map((q, i) => (
            <li key={q.question} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-navy font-heading text-[15px] font-extrabold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className={`text-[17px] font-bold leading-snug ${INK}`}>{q.question}</h3>
                <p className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{q.answer}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  if (variant === 'data') {
    return (
      <section aria-labelledby={id} className="mt-12">
        <FaqHeading id={id}>Short answers</FaqHeading>
        <div className="mt-6 space-y-4">
          {f.map((q) => (
            <div key={q.question} className="border-l-4 border-navy bg-[#F9FAFB] px-5 py-4">
              <h3 className={`text-[16.5px] font-bold leading-snug ${INK}`}>{q.question}</h3>
              <p className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{q.answer}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }
  if (variant === 'ribbon') {
    return (
      <section aria-labelledby={id} className="mt-12">
        <FaqHeading id={id}>Your questions, answered</FaqHeading>
        <dl className={`mt-6 divide-y divide-[#E5E7EB] ${EDGE}`}>
          {f.map((q) => (
            <div key={q.question} className="grid gap-2 p-5 sm:grid-cols-[0.9fr_1.4fr] sm:gap-6">
              <dt className={`text-[15.5px] font-bold leading-snug ${INK}`}>{q.question}</dt>
              <dd className={`text-[15px] leading-[1.7] ${BODY}`}>{q.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }
  if (variant === 'stacked') {
    return (
      <section aria-labelledby={id} className="mt-12 bg-navy-soft p-6 sm:p-8">
        <FaqHeading id={id}>Good to know</FaqHeading>
        <div className="mt-5 space-y-5">
          {f.map((q) => (
            <div key={q.question} className="border-b border-navy/20 pb-5 last:border-0 last:pb-0">
              <h3 className="text-[16.5px] font-bold leading-snug text-navy-dark">{q.question}</h3>
              <p className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{q.answer}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby={id} className="mt-12">
      <FaqHeading id={id}>Questions people ask</FaqHeading>
      <div className="mt-6 space-y-3.5">
        {f.map((q) => (
          <div key={q.question} className={`${EDGE} bg-[#F9FAFB] p-5 sm:p-6`}>
            <h3 className={`text-[17px] font-bold leading-snug ${INK}`}>{q.question}</h3>
            <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{q.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ResearchList({ title = 'Our research pages', accent = 'navy' }: { title?: string; accent?: 'navy' | 'brand' }) {
  return (
    <div className={`${EDGE} border-t-4 ${accent === 'brand' ? 'border-t-brand' : 'border-t-navy'} bg-[#F9FAFB] p-5`}>
      <p className={`font-heading text-[15px] font-extrabold uppercase leading-snug ${INK}`}>{title}</p>
      <ul className="mt-3">
        {RESEARCH.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="-mx-2 flex items-center justify-between gap-2 px-2 py-2 text-[14px] font-semibold text-[#374151] transition-colors hover:bg-navy hover:text-white"
            >
              {l.label}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResearchCards() {
  return (
    <nav aria-label="Our research pages" className="mt-12">
      <p className={`font-heading text-[15px] font-extrabold uppercase ${INK}`}>From our research</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {RESEARCH.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`flex h-full flex-col justify-between gap-3 ${EDGE} bg-white p-4 text-[14px] font-bold ${INK} transition-colors hover:border-navy hover:text-navy`}
            >
              {l.label}
              <ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NumberedToc({ headings }: { headings: PostHeading[] }) {
  if (headings.length < 2) return null;
  return (
    <nav aria-label="In this guide" className={`mb-10 ${EDGE} bg-white p-5`}>
      <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">In this guide</p>
      <ol className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {headings.map((h, i) => (
          <li key={h.id} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-navy text-[12px] font-extrabold text-white">
              {i + 1}
            </span>
            <a href={`#${h.id}`} className={`text-[14.5px] font-semibold leading-snug ${INK} hover:text-navy hover:underline`}>
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function ChipToc({ headings }: { headings: PostHeading[] }) {
  if (headings.length < 2) return null;
  return (
    <nav aria-label="In this guide" className="mb-10">
      <p className={`text-[12px] font-bold uppercase tracking-[0.14em] ${MUTED}`}>Jump to</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={`inline-block ${EDGE} bg-white px-3 py-1.5 text-[13px] font-semibold ${INK} transition-colors hover:bg-navy hover:text-white`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileToc({ headings }: { headings: PostHeading[] }) {
  if (headings.length < 2) return null;
  return (
    <details className={`mb-8 ${EDGE} bg-[#F9FAFB] p-4 lg:hidden`}>
      <summary className={`cursor-pointer text-[14px] font-extrabold uppercase tracking-[0.06em] ${INK}`}>In this guide</summary>
      <ol className="mt-3 space-y-2 text-[14px]">
        {headings.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className="text-navy-dark underline underline-offset-2">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

function Closing({ post }: { post: Post }) {
  return (
    <>
      <AdSlot slotId="post-end" className="my-10 !px-0" />
      <Tags post={post} />
    </>
  );
}

function AfterFaq({ author, diet }: { author?: Author; diet: boolean }) {
  return (
    <>
      {author ? (
        <div className="mt-12">
          <AuthorBio author={author} />
        </div>
      ) : null}
      {diet ? (
        <p className={`mt-8 ${EDGE} bg-[#F9FAFB] p-4 text-[13px] leading-relaxed ${MUTED}`}>
          General information, not dietary or medical advice. Check allergens with your store before you order.
        </p>
      ) : null}
    </>
  );
}

function CategoryTag({ post, tone }: { post: Post; tone: 'onBlue' | 'navy' | 'red' | 'line' }) {
  const cls = {
    onBlue: 'bg-white text-brand hover:bg-[#F9FAFB]',
    navy: 'bg-navy text-white hover:bg-navy-dark',
    red: 'bg-brand text-white hover:bg-brand-dark',
    line: `${EDGE} bg-white ${INK} hover:border-navy`,
  }[tone];
  return (
    <Link href="/posts" className={`inline-block px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em] ${cls}`}>
      {post.category}
    </Link>
  );
}

const H1 = 'font-heading font-extrabold uppercase leading-[1.1] tracking-[0.005em]';

/* ── Page ───────────────────────────────────────────────────────────────── */

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const author = getAuthor(post.author);
  const related = getRelatedPosts(slug, 3);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'All Posts', path: '/posts' },
    { name: post.title, path: `/posts/${post.slug}` },
  ];
  const { html, headings } = withHeadingIds(withCurrentMonthYear(post.content));
  const layout = post.layout ?? 'split';

  const crumbBar = (
    <div className="bg-[#F9FAFB]">
      <div className="mx-auto max-w-[1240px] px-5">
        <Breadcrumbs crumbs={crumbs} />
      </div>
    </div>
  );

  let page: React.ReactNode;

  if (layout === 'banner') {
    page = (
      <>
        {crumbBar}
        <header>
          <div className="relative h-[260px] sm:h-[380px] lg:h-[440px]">
            <Image src={post.image} alt={post.imageAlt} fill priority sizes="100vw" className="object-cover" />
          </div>
          <div className="mx-auto max-w-4xl px-5">
            <div className={`relative -mt-20 ${EDGE} border-t-4 border-t-brand bg-white p-6 sm:-mt-28 sm:p-9`}>
              <CategoryTag post={post} tone="navy" />
              <h1 className={`mt-4 text-[1.9rem] sm:text-[2.5rem] ${H1} ${INK}`}>{post.title}</h1>
              <p className={`mt-4 text-[17px] leading-relaxed ${BODY}`}>{post.excerpt}</p>
              <div className="mt-6 border-t border-[#E5E7EB] pt-5">
                <Byline post={post} author={author} />
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-5 py-14 lg:py-16">
          <ChipToc headings={headings} />
          <Pricing post={post} />
          <Body html={html} />
          <Closing post={post} />
          <Faqs post={post} variant="banner" />
          <ResearchCards />
          <AfterFaq author={author} diet={post.category === 'Nutrition'} />
        </div>
      </>
    );
  } else if (layout === 'centered') {
    page = (
      <>
        {crumbBar}
        <header className="bg-white px-5 pb-10 pt-12 text-center sm:pt-16">
          <p className="flex items-center justify-center gap-3 text-[12px] font-bold uppercase tracking-[0.18em] text-brand">
            <span aria-hidden="true" className="h-px w-8 bg-brand" />
            <Link href="/posts" className="hover:underline">
              {post.category}
            </Link>
            <span aria-hidden="true" className="h-px w-8 bg-brand" />
          </p>
          <h1 className={`mx-auto mt-4 max-w-4xl text-[2rem] sm:text-[2.8rem] ${H1} ${INK}`}>{post.title}</h1>
          <p className={`mx-auto mt-5 max-w-2xl text-[17.5px] leading-relaxed ${BODY}`}>{post.excerpt}</p>
          <div className="mt-7">
            <Byline post={post} author={author} center />
          </div>
          <div className={`relative mx-auto mt-10 aspect-[21/9] max-w-[1040px] overflow-hidden ${EDGE}`}>
            <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 1100px) 100vw, 1040px" className="object-cover" />
          </div>
        </header>
        <div className="border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto grid max-w-[1180px] gap-12 px-5 py-14 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:py-16">
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-5">
                {headings.length > 1 ? <ArticleToc headings={headings} /> : null}
                <ResearchList accent="brand" />
              </div>
            </aside>
            <div className="min-w-0">
              <MobileToc headings={headings} />
              <Pricing post={post} />
              <Body html={html} />
              <Closing post={post} />
              <Faqs post={post} variant="centered" />
              <AfterFaq author={author} diet={post.category === 'Nutrition'} />
            </div>
          </div>
        </div>
      </>
    );
  } else if (layout === 'data') {
    page = (
      <>
        {crumbBar}
        <header className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-12 sm:py-14">
          <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="border-l-4 border-brand pl-5">
              <CategoryTag post={post} tone="line" />
              <h1 className={`mt-4 text-[1.9rem] sm:text-[2.4rem] ${H1} ${INK}`}>{post.title}</h1>
              <p className={`mt-4 text-[17px] leading-relaxed ${BODY}`}>{post.excerpt}</p>
            </div>
            <div className={`${EDGE} bg-white`}>
              <p className="bg-navy px-5 py-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-white">At a glance</p>
              <dl className="divide-y divide-[#E5E7EB] text-[14.5px]">
                {author ? (
                  <div className="flex justify-between gap-4 px-5 py-3">
                    <dt className={MUTED}>Written by</dt>
                    <dd>
                      <Link href={`/team#${author.slug}`} className={`font-bold ${INK} hover:text-navy hover:underline`}>
                        {author.name}
                      </Link>
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4 px-5 py-3">
                  <dt className={MUTED}>Updated</dt>
                  <dd className={`font-bold ${INK}`}>
                    <time dateTime={toIsoDate(post.dateModified)}>{formatLongDate(post.dateModified)}</time>
                  </dd>
                </div>
                <div className="flex justify-between gap-4 px-5 py-3">
                  <dt className={MUTED}>Reading time</dt>
                  <dd className={`font-bold ${INK}`}>{post.readTime} minutes</dd>
                </div>
                <div className="flex justify-between gap-4 px-5 py-3">
                  <dt className={MUTED}>Sections</dt>
                  <dd className={`font-bold ${INK}`}>{headings.length}</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-5 py-14 lg:py-16">
          <NumberedToc headings={headings} />
          <figure className={`relative mb-10 aspect-[16/9] overflow-hidden ${EDGE}`}>
            <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 800px) 100vw, 720px" className="object-cover" />
          </figure>
          <Pricing post={post} />
          <Body html={html} />
          <Closing post={post} />
          <Faqs post={post} variant="data" />
          <div className="mt-12">
            <ResearchList title="Where our numbers live" />
          </div>
          <AfterFaq author={author} diet={post.category === 'Nutrition'} />
        </div>
      </>
    );
  } else if (layout === 'ribbon') {
    page = (
      <>
        <div className="bg-navy-dark text-white">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-5 gap-y-1 px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.12em]">
            <Link href="/posts" className="hover:underline">
              {post.category}
            </Link>
            <span className="opacity-60">|</span>
            <span>{post.readTime} min read</span>
            <span className="opacity-60">|</span>
            <span>
              Updated <time dateTime={toIsoDate(post.dateModified)}>{formatLongDate(post.dateModified)}</time>
            </span>
          </div>
        </div>
        {crumbBar}
        <header className="bg-white">
          <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-16">
            <div>
              <h1 className={`text-[2.1rem] sm:text-[2.9rem] ${H1} ${INK}`}>{post.title}</h1>
              <span aria-hidden="true" className="mt-5 block h-1.5 w-20 bg-brand" />
              <p className={`mt-5 text-[17.5px] leading-relaxed ${BODY}`}>{post.excerpt}</p>
              <div className="mt-7">
                <Byline post={post} author={author} />
              </div>
            </div>
            <div className="relative mr-3 mb-3">
              <span aria-hidden="true" className="absolute -bottom-3 -right-3 h-full w-full bg-brand" />
              <div className={`relative aspect-[4/3] overflow-hidden ${EDGE} bg-white`}>
                <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 540px" className="object-cover" />
              </div>
            </div>
          </div>
        </header>
        <div className="border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 lg:py-16">
            <div className="min-w-0">
              <MobileToc headings={headings} />
              <Pricing post={post} />
              <Body html={html} />
              <Closing post={post} />
              <Faqs post={post} variant="ribbon" />
              <AfterFaq author={author} diet={post.category === 'Nutrition'} />
            </div>
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-5">
                {headings.length > 1 ? <ArticleToc headings={headings} /> : null}
                <ResearchList accent="brand" title="Check the numbers" />
              </div>
            </aside>
          </div>
        </div>
      </>
    );
  } else if (layout === 'stacked') {
    page = (
      <>
        {crumbBar}
        <header>
          <div className="bg-navy-soft px-5 pb-28 pt-12 sm:pb-36 sm:pt-14">
            <div className="mx-auto max-w-4xl">
              <CategoryTag post={post} tone="red" />
              <h1 className={`mt-4 text-[2rem] sm:text-[2.7rem] ${H1} ${INK}`}>{post.title}</h1>
              <p className={`mt-4 max-w-3xl text-[17.5px] leading-relaxed ${BODY}`}>{post.excerpt}</p>
              <div className="mt-6">
                <Byline post={post} author={author} />
              </div>
            </div>
          </div>
          <div className="mx-auto -mt-20 max-w-5xl px-5 sm:-mt-28">
            <div className={`relative aspect-[21/9] overflow-hidden ${EDGE} bg-white`}>
              <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 1100px) 100vw, 1000px" className="object-cover" />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-3xl px-5 py-14 lg:py-16">
          <NumberedToc headings={headings} />
          <Pricing post={post} />
          <Body html={html} />
          <Closing post={post} />
          <Faqs post={post} variant="stacked" />
          <ResearchCards />
          <AfterFaq author={author} diet={post.category === 'Nutrition'} />
        </div>
      </>
    );
  } else {
    page = (
      <>
        {crumbBar}
        <header className="bg-navy text-white">
          <div className="mx-auto grid max-w-[1240px] items-center gap-8 px-5 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16">
            <div>
              <CategoryTag post={post} tone="onBlue" />
              <h1 className={`mt-5 text-[2rem] sm:text-[2.5rem] lg:text-[2.75rem] ${H1}`}>{post.title}</h1>
              <p className="mt-5 text-[17.5px] leading-relaxed text-white/90">{post.excerpt}</p>
              <div className="mt-7 border-t border-white/25 pt-5">
                <Byline post={post} author={author} light />
              </div>
            </div>
            <div className="relative aspect-[16/9] overflow-hidden border border-white/25">
              <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 580px" className="object-cover" />
            </div>
          </div>
        </header>
        <div className="bg-white">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 lg:py-20">
            <div className="min-w-0">
              <MobileToc headings={headings} />
              <Pricing post={post} />
              <Body html={html} />
              <Closing post={post} />
              <Faqs post={post} variant="split" />
              <AfterFaq author={author} diet={post.category === 'Nutrition'} />
            </div>
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-5">
                {headings.length > 1 ? <ArticleToc headings={headings} /> : null}
                <ResearchList />
              </div>
            </aside>
          </div>
        </div>
      </>
    );
  }

  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(crumbs), articleSchema(post, author), faqSchema(post.faqs)]} />
      <article>
        {page}
        {related.length ? (
          <section aria-labelledby="related-posts" className="border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 py-16 sm:py-20">
            <h2
              id="related-posts"
              className={`text-center font-heading text-[1.65rem] font-extrabold uppercase leading-tight ${INK} sm:text-[2.1rem]`}
            >
              Keep reading
            </h2>
            <div className="mx-auto mt-10 grid max-w-[1240px] gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <PostCard key={r.slug} post={r} flat brief />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </MontserratScope>
  );
}
