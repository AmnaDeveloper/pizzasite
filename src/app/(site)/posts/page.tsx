import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock3, Gift, MapPin, Percent, Tag } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import PostCard from '@/components/PostCard';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import {
  BAND,
  BODY,
  CtaBand,
  EDGE,
  GRAY,
  Byline,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  SectionHead,
  WHITE,
} from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, collectionPageSchema } from '@/lib/seo/schema';
import { getAllPosts, getPostCategories } from '@/lib/content';
import { authors } from '@/data/authors';
import { PAGE_DATES } from '@/lib/page-dates';
import { PRICE_SOURCE } from '@/lib/site-config';
import { checkedDate } from '@/lib/price-source';
import { N as HOURS_SAMPLE, STATE_COUNT } from '@/lib/store-hours';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/posts'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'All Posts', path: '/posts' },
];

/**
 * The one finding each guide is built around, in a line. Every figure here is
 * quoted from the guide itself; change it when the guide changes.
 */
const FINDINGS: Record<string, string> = {
  'how-to-save-money-on-pizza-delivery':
    'Two large pizzas, Bread Bites and a drink: $49.45 delivered at menu price, $21.97 on the carryout deal. 44% of the gap is the deal, not the fee.',
  'carryout-vs-delivery-which-is-cheaper':
    '55% of Domino’s US orders are now picked up. A $7.99 carryout large costs at least $14.99 more delivered, so the drive pays for itself up to about 10 miles away.',
  'best-pizza-deals-this-month':
    'A big sale ran on about one day in three in 2026, but it only beats the everyday deals by much on specialty pizzas.',
  'pizza-coupon-codes-explained':
    '96% of US stores are franchised and pick their own offers, so most failed codes were never live at that store. Six checkout symptoms, decoded.',
  'hand-tossed-vs-thin-crust-vs-pan':
    'A large thin crust is about 600 calories lighter than hand tossed, and a medium pan has more calories than a large hand tossed.',
  'large-vs-medium-pizza-value':
    'A large is 36% more pizza than a medium for about $2 more. By area the extra large wins; by food per dollar the large does.',
  'how-to-order-pizza-online-step-by-step':
    'The same large 1-topping pizza costs $7.99 or about $23 online, decided by three clicks: the app, the order type and the deal tile.',
  'delivery-fee-vs-tip-what-goes-to-driver':
    'The fee goes to the store. In 18 states and territories a driver’s cash wage can be $2.13 an hour, and one 6-mile run costs their car about $4.35.',
  'mix-and-match-deal-explained':
    'Only a pizza slot saves real money, about $8.00; Bread Bites cost a dollar more in the deal. Since November 2026 a medium specialty is $9.99.',
  'best-toppings-for-value':
    'One topping charge buys 144 g of chicken or beef on a large but only 72 g of pepperoni, and the first topping comes with less cheese.',
  'gluten-free-pizza-options-guide':
    'Still a 10-inch small only. In Domino’s own allergen chart only Alfredo sauce lists wheat, but the kitchen is shared, so it is not for celiac disease.',
  'vegetarian-and-vegan-pizza-guide':
    'Hand Tossed lists milk in Domino’s own allergen chart; only Crunchy Thin and Gluten Free do not. No vegan cheese in the US as of November 2026.',
  'pizza-calories-and-nutrition-guide':
    'A vegetable topping makes a large slice lighter than plain cheese, and one garlic dipping cup is 250 calories.',
  'how-much-to-tip-pizza-delivery-driver':
    '76% of people who get food delivered tip always or often. A $5 floor, then 15% to 20%: the percentage takes over between $25 and $33.',
  'group-ordering-pizza-for-a-party':
    'Four larges feed ten adults. On the carryout deal pizza costs $3.44 per 1,000 calories and Bread Bites $7.13, so sides do not stretch the budget.',
  'late-night-pizza-hours-guide':
    'Of 297 stores, 93% are open at 11:30pm on a weeknight and 16% at 12:30am. Weekends run one hour later at 93% of them.',
  'pizza-tracker-and-order-status-explained':
    'Since March 2026 the Tracker has four stages, placed, make, deliver or pickup and mmm, with an AI time estimate. 2.5 billion orders tracked since 2008.',
  'dominos-christmas-availability':
    'Each owner decides. Christmas 2026 is a Friday, when 78% of stores normally close at 1am; plan on yours being closed until it confirms.',
  'dominos-happy-hour':
    'No US happy hour: the time-limited offers we traced ran in Spain, New Zealand and Australia. The $7.99 carryout deal saves more, at any hour.',
};

/** Three reading paths for the most common reasons people arrive. */
const PATHS = [
  {
    title: 'Pay less tonight',
    body: 'The tactics ranked by what they save, then the two deals that matter most.',
    slugs: ['how-to-save-money-on-pizza-delivery', 'carryout-vs-delivery-which-is-cheaper', 'mix-and-match-deal-explained'],
  },
  {
    title: 'Feed a group',
    body: 'How much to order, which size gives the most pizza, and the deal that fits a crowd.',
    slugs: ['group-ordering-pizza-for-a-party', 'large-vs-medium-pizza-value', 'best-pizza-deals-this-month'],
  },
  {
    title: 'Eat with a dietary need',
    body: 'What changes the calories, and what gluten-free and vegetarian really mean here.',
    slugs: ['pizza-calories-and-nutrition-guide', 'gluten-free-pizza-options-guide', 'vegetarian-and-vegan-pizza-guide'],
  },
];

/** The data pages, where the original research lives. */
const DATA_PAGES = [
  { href: '/hours', icon: Clock3, title: 'Store hours', text: `Posted hours of ${HOURS_SAMPLE} stores in ${STATE_COUNT} states, day by day.` },
  { href: '/coupons', icon: Tag, title: 'Deals, worked out', text: 'Each deal against menu price, and pizza per dollar.' },
  { href: '/rewards', icon: Gift, title: 'Rewards, priced', text: 'What every reward is worth per point at two stores.' },
  { href: '/delivery-near-me', icon: MapPin, title: 'Delivery, costed', text: 'What the fee, tip and lost deal add to an order.' },
];

const CATEGORY_NOTE: Record<string, string> = {
  'Saving Money': 'Deals, codes and the order you click things in.',
  Comparisons: 'Two options side by side, with the arithmetic shown.',
  Ordering: 'Fees, tips, groups, late nights and the tracker.',
  'Menu Explained': 'Which add-ons are worth the money.',
  Nutrition: 'Calories, gluten-free and vegetarian options.',
  Rewards: 'What loyalty points are really worth.',
};

const words = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const slugOf = (cat: string) => cat.toLowerCase().replace(/\s+/g, '-');

export const metadata: Metadata = generatePageSEO({
  title: 'Domino’s Guides: Deals, Sizes, Tips and Hours',
  description:
    'Guides to ordering Domino’s for less, each built on prices we checked at a real store. The key number from every guide, on one page.',
  path: '/posts',
  keywords: [
    'dominos guides',
    'how to save money at dominos',
    'dominos tips',
    'dominos ordering guide',
    'dominos nutrition guide',
  ],
});

export default function PostsIndexPage() {
  const posts = getAllPosts();
  const categories = getPostCategories().filter((c) => posts.some((p) => p.category === c));
  const totalWords = posts.reduce((n, p) => n + words(p.content), 0);
  const featured = posts.filter((p) => p.featured).slice(0, 3);

  return (
    <MontserratScope className="-mb-20">
      <JsonLd
        data={[
          breadcrumbSchema(CRUMBS),
          collectionPageSchema({
            name: 'Domino’s ordering guides',
            description: `${posts.length} guides on Domino’s deals, sizes, delivery and nutrition.`,
            path: '/posts',
            items: posts.map((p) => ({ name: p.title, path: `/posts/${p.slug}` })),
          }),
        ]}
      />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-[auto_1fr] sm:gap-12">
          <p className="font-heading text-[6rem] font-extrabold leading-none text-brand sm:text-[8.5rem]">{posts.length}</p>
          <div>
            <h1 className={`font-heading text-[2.1rem] font-extrabold uppercase leading-[1.08] ${INK} sm:text-[2.8rem]`}>
              Domino’s guides, with the numbers
            </h1>
            <p className={`mt-4 max-w-xl text-[17px] leading-relaxed ${BODY}`}>
              Guides to ordering for less, each built on menu prices we checked at a real store. The key finding from every
              one is on this page, so you can get the answer before you open the guide.
            </p>
            <div className="mt-5">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>
        </div>
      </header>

      {/* ── Library in numbers ─────────────────────────────────────────── */}
      <section aria-labelledby="library" className={`${WHITE} ${BAND}`}>
        <SectionHead id="library" title="What is in the library" />
        <ul className={`mx-auto mt-10 grid max-w-5xl grid-cols-2 ${EDGE} sm:grid-cols-4`}>
          {[
            { value: String(posts.length), label: 'guides' },
            { value: `${Math.round(totalWords / 1000)},000`, label: 'words of research' },
            { value: String(categories.length), label: 'topics' },
            { value: String(HOURS_SAMPLE), label: 'store pages read for our hours data' },
          ].map((s) => (
            <li key={s.label} className="border-b border-l border-[#E5E7EB] px-5 py-5 [&:nth-child(-n+2)]:border-t-0 sm:border-b-0 sm:first:border-l-0 [&:nth-child(odd)]:border-l-0 sm:[&:nth-child(odd)]:border-l sm:[&:first-child]:border-l-0">
              <p className={`font-heading text-[1.9rem] font-extrabold leading-none ${INK}`}>{s.value}</p>
              <p className={`mt-1.5 text-[13.5px] ${MUTED}`}>{s.label}</p>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[15.5px] leading-[1.75] ${BODY}`}>
          Prices in the guides come from the carryout menu of {PRICE_SOURCE.store}, checked on {checkedDate}, and are
          marked as checked or as our estimate. Written and edited by{' '}
          {authors.map((a, i) => (
            <span key={a.slug}>
              {i > 0 ? ' and ' : ''}
              <Link href={`/team#${a.slug}`} className={LINK}>
                {a.name}
              </Link>
            </span>
          ))}
          .
        </p>
      </section>

      {/* ── Start here ─────────────────────────────────────────────────── */}
      <section aria-labelledby="start" className={`${GRAY} ${BAND}`}>
        <SectionHead id="start" title="Start here" sub="Three short reading paths. Pick the one closest to tonight’s order." />
        <ol className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
          {PATHS.map((path, i) => (
            <li key={path.title} className={`flex flex-col ${EDGE} ${WHITE} ${i === 0 ? 'border-t-4 border-t-brand' : ''}`}>
              <div className="border-b border-[#E5E7EB] px-5 py-5">
                <h3 className={`text-[17px] font-extrabold uppercase ${INK}`}>{path.title}</h3>
                <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{path.body}</p>
              </div>
              <ol className="flex-1 divide-y divide-[#E5E7EB]">
                {path.slugs.map((slug, n) => {
                  const post = posts.find((p) => p.slug === slug);
                  return post ? (
                    <li key={slug}>
                      <Link href={`/posts/${slug}`} className="group flex gap-3 px-5 py-3.5 hover:bg-navy-soft">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-navy font-heading text-[13px] font-extrabold text-white">
                          {n + 1}
                        </span>
                        <span className={`text-[14.5px] font-semibold leading-snug ${INK} group-hover:text-navy`}>{post.title}</span>
                      </Link>
                    </li>
                  ) : null;
                })}
              </ol>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Every guide in one line ────────────────────────────────────── */}
      <section aria-labelledby="findings" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="findings"
          title="Every guide, and what it found"
          sub="The one number or fact each guide is built around. Open the guide for the working."
        />
        <div className={`relative mx-auto mt-10 max-w-5xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[40rem] text-left text-[14.5px]">
            <caption className="sr-only">Each guide and its key finding</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="w-[36%] px-4 py-3 font-bold">Guide</th>
                <th scope="col" className="px-4 py-3 font-bold">What it found</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {categories.flatMap((cat) =>
                posts
                  .filter((p) => p.category === cat && FINDINGS[p.slug])
                  .map((p) => (
                    <tr key={p.slug} className="align-top">
                      <th scope="row" className="px-4 py-3.5 font-normal">
                        <span className="block text-[11.5px] font-bold uppercase tracking-[0.08em] text-brand">{cat}</span>
                        <Link href={`/posts/${p.slug}`} className={`font-bold ${INK} hover:text-navy hover:underline`}>
                          {p.title}
                        </Link>
                      </th>
                      <td className="px-4 py-3.5 leading-relaxed">{FINDINGS[p.slug]}</td>
                    </tr>
                  )),
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Data pages ─────────────────────────────────────────────────── */}
      <section aria-labelledby="data" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="data"
          title="Where the original research lives"
          sub="Four pages hold the data the guides draw on. Each one says where every figure comes from."
        />
        <ul className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DATA_PAGES.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className={`group flex h-full flex-col ${EDGE} ${WHITE} p-5 transition-colors hover:border-navy`}>
                <span className="flex h-10 w-10 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                  <d.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={`mt-3 text-[15px] font-extrabold uppercase ${INK} group-hover:text-navy`}>{d.title}</h3>
                <p className={`mt-1.5 flex-1 text-[14px] leading-relaxed ${BODY}`}>{d.text}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.06em] text-brand">
                  Open
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Featured ───────────────────────────────────────────────────── */}
      <section aria-labelledby="featured" className={`${WHITE} ${BAND}`}>
        <SectionHead id="featured" title="Featured guides" sub="The three to read first if you order often." />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((post, i) => (
            <PostCard key={post.slug} post={post} priority={i === 0} flat />
          ))}
        </div>
      </section>

      <AdSlot slotId="posts-index" className="bg-[#F9FAFB] py-4" />

      {/* ── By topic ───────────────────────────────────────────────────── */}
      <nav aria-label="Guide topics" className={`${GRAY} border-b border-[#E5E7EB] px-4 pb-4 pt-12`}>
        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <li key={cat}>
              <a
                href={`#${slugOf(cat)}`}
                className={`inline-block ${EDGE} ${WHITE} px-4 py-2 text-[13px] font-bold uppercase tracking-[0.06em] ${INK} transition-colors hover:border-navy hover:text-navy`}
              >
                {cat}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {categories.map((cat, i) => {
        const inCat = posts.filter((p) => p.category === cat);
        const id = slugOf(cat);
        return (
          <section key={cat} id={id} aria-labelledby={`${id}-h`} className={`${i % 2 ? WHITE : GRAY} ${BAND} scroll-mt-28`}>
            <SectionHead
              id={`${id}-h`}
              title={cat}
              sub={`${CATEGORY_NOTE[cat] ?? ''} ${inCat.length} guide${inCat.length === 1 ? '' : 's'}.`.trim()}
            />
            <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {inCat.map((post) => (
                <PostCard key={post.slug} post={post} flat />
              ))}
            </div>
          </section>
        );
      })}

      {/* ── How the guides are written ─────────────────────────────────── */}
      <section aria-labelledby="method" className={`${categories.length % 2 ? WHITE : GRAY} ${BAND}`}>
        <SectionHead id="method" title="How these guides are written" />
        <div className={`mx-auto mt-8 grid max-w-4xl gap-5 md:grid-cols-3`}>
          {[
            {
              icon: Percent,
              title: 'The arithmetic is shown',
              body: 'Where a guide makes a claim about money, the sizes, prices and sum are on the page, so you can redo it with your own store’s numbers.',
            },
            {
              icon: Tag,
              title: 'Every price is labelled',
              body: 'Prices are marked as checked at our store or as our estimate. Deal prices from other sources are marked as reported.',
            },
            {
              icon: Clock3,
              title: 'Mistakes get fixed',
              body: 'When something turns out to be wrong we correct the guide and change its date. The contact page reaches both editors.',
            },
          ].map((m) => (
            <div key={m.title} className={`${EDGE} ${categories.length % 2 ? GRAY : WHITE} p-5`}>
              <span className="flex h-10 w-10 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                <m.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className={`mt-3 text-[15px] font-extrabold uppercase ${INK}`}>{m.title}</h3>
              <p className={`mt-1.5 text-[14.5px] leading-relaxed ${BODY}`}>{m.body}</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[14.5px] leading-relaxed ${MUTED}`}>
          Spotted a mistake or a different price at your store?{' '}
          <Link href="/contact" className={LINK}>
            Tell us
          </Link>
          .
        </p>
      </section>

      <CtaBand />
    </MontserratScope>
  );
}
