import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { montserrat } from '@/lib/fonts';
import {
  ArrowRight,
  CircleHelp,
  Clock,
  CupSoda,
  Flame,
  Info,
  Layers,
  Pizza,
  ShoppingBag,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { authors } from '@/data/authors';
import type { Faq, MenuItem } from '@/data/types';
import { absoluteUrl } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema, menuItemSchema } from '@/lib/seo/schema';
import { BRAND, NOT_AFFILIATED_SHORT, PRICE_SOURCE, SITE_URL } from '@/lib/site-config';
import { formatLongDate, toIsoDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { CHEESE_PIZZA_UPDATED } from './dates';
import { AllergenFacts, LighterSwaps } from './extras';

/*
 * Cheese pizza: the baseline page. Every number is either copied from the
 * Columbus carryout cart (data/verified-prices-2026-10-25.json) or worked out
 * from it here. Estimates and reported deals are labeled where they appear.
 */

/* Headings use --font-heading site-wide; point it at Montserrat on this page. */
const FONT_SCOPE = { '--font-heading': 'var(--font-montserrat), Arial, sans-serif' } as React.CSSProperties;

const PUBLISHED = '2026-09-17';
const UPDATED = CHEESE_PIZZA_UPDATED;

const DIAMETER: Record<string, number> = { Small: 10, Medium: 12, Large: 14, 'Extra Large': 16 };
const area = (inches: number) => Math.PI * (inches / 2) ** 2;
const usd = (n: number) => `$${n.toFixed(2)}`;

/*
 * Whole-pizza calories by size, from Domino's Nutrition Guide (September 2025):
 * crust + garlic oil (hand tossed only) + sauce + cheese-only portion, times the
 * servings per pizza. The large uses the cart figure instead.
 */
const GUIDE_DATE = 'September 2025';
const WHOLE_BY_SIZE: Record<string, { perServing: number; servings: number; serving: string }> = {
  Small: { perServing: 220 + 25 + 15 + 130, servings: 3, serving: 'third' },
  Medium: { perServing: 110 + 10 + 10 + 70, servings: 8, serving: 'eighth' },
  'Extra Large': { perServing: 220 + 20 + 150, servings: 6, serving: 'sixth' },
};
const CHEESE_ONLY_LARGE = 100; // cheese per 1/8 of a large, cheese-only pizza
const CHEESE_WITH_TOPPINGS_LARGE = 70; // same, on a pizza with toppings

function caloriesPerDollar() {
  return verified.items
    .filter((x) => x.section === 'Pizza' || x.section === 'Specialty Pizza')
    .map((x) => {
      const whole = parseInt(x.calories ?? '', 10) * 8;
      const cheese = x.section === 'Pizza';
      return {
        name: cheese ? 'Cheese' : x.name.replace(' - Deluxe', ' Deluxe'),
        whole,
        perDollar: Math.round(whole / x.price),
        cheese,
      };
    })
    .sort((a, b) => b.perDollar - a.perDollar);
}

function priceOf(name: string): number {
  const row = verified.items.find((x) => x.name === name);
  if (!row) throw new Error(`Missing checked price: ${name}`);
  return row.price;
}

/* Palette and building blocks, kept in one place so every band matches. */
const CREAM = 'bg-[#FFFFFF]';
const SAND = 'bg-[#F9FAFB]';
const EDGE = 'border border-[#E5E7EB]';
const BAND = 'px-4 py-16 sm:py-20';
const H2 =
  'text-center text-[1.65rem] font-extrabold uppercase leading-tight tracking-[0.01em] text-[#111827] sm:text-[2.1rem]';
const SUB = 'mx-auto mt-3 max-w-xl text-center text-[16.5px] leading-relaxed text-[#6B7280]';
const PROSE = 'text-[16px] leading-[1.75] text-[#374151]';
const LINK = 'font-semibold text-brand-dark underline underline-offset-2 hover:text-brand';

function IconBox({ icon: Icon }: { icon: typeof Tag }) {
  return (
    <span className={`grid h-8 w-8 place-items-center bg-white ${EDGE}`}>
      <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
    </span>
  );
}

export default function CheesePizzaPage({ item }: { item: MenuItem }) {
  const url = absoluteUrl(`/menus-prices/${item.slug}`);
  const large = item.sizes.find((s) => s.name === 'Large')!;
  const specialty = priceOf('MeatZZa');
  const premium = specialty - large.price;
  const breadBites = priceOf('16-Piece Garlic Bread Bites');
  const soda = priceOf('2-Liter Coke');
  const dip = 0.99;

  const ranking = caloriesPerDollar();
  const top = ranking[0].perDollar;
  const lowest = ranking[ranking.length - 1];
  const runnerUp = ranking[1];

  const sizes = item.sizes.map((s) => ({
    ...s,
    inches: DIAMETER[s.name],
    cents: (s.price / area(DIAMETER[s.name])) * 100,
  }));
  const largeArea = area(14);
  const mediumArea = area(12);
  const twoMediums = 6.99 * 2;
  const morePizza = Math.round(((mediumArea * 2) / largeArea - 1) * 100);
  const wholeCalories = item.calories * 8;
  const bySize = item.sizes.map((s) => {
    const g = WHOLE_BY_SIZE[s.name];
    const whole = g ? g.perServing * g.servings : wholeCalories;
    return { name: s.name, inches: DIAMETER[s.name], whole, price: s.price, verified: s.verified, perDollar: Math.round(whole / s.price) };
  });
  const bestSize = [...bySize].sort((a, b) => b.perDollar - a.perDollar)[0];
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);

  const faqs: Faq[] = [
    {
      question: `How much is a large cheese pizza at ${BRAND.name}?`,
      answer: `${usd(large.price)} before tax for a 14-inch hand-tossed cheese pizza, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. Stores set their own prices, so yours can be higher or lower.`,
    },
    {
      question: `Is a cheese pizza cheaper than a pepperoni pizza at ${BRAND.name}?`,
      answer:
        'At menu price, yes. A pepperoni pizza is a cheese pizza with one topping added, and toppings are charged on top. We have not checked the topping charge yet; our estimate is about $1.50 on a large.',
    },
    {
      question: `How many calories are in a large ${BRAND.name} cheese pizza?`,
      answer: `${item.calories} calories a slice on hand tossed, as printed in the cart, with the pizza cut into eight. The whole large comes to ${wholeCalories.toLocaleString('en-US')} calories.`,
    },
    {
      question: 'How many people does a large cheese pizza feed?',
      answer:
        'A large has eight slices. At three slices per adult it feeds two to three people as a full meal, or more if there are sides.',
    },
    {
      question: 'Are two medium pizzas better than one large?',
      answer: `Only when you can get the mediums on a deal. At the reported Mix & Match price of $6.99 each, two mediums cost ${usd(twoMediums)} and give about ${Math.round(mediumArea * 2)} square inches of pizza, against ${Math.round(largeArea)} for one large at ${usd(large.price)}. That is about ${morePizza}% more pizza for one cent less.`,
    },
    {
      question: `What is the ${BRAND.name} extra large cheese pizza?`,
      answer: `We list the 16-inch extra large on New York Style crust, at about ${usd(item.sizes.find((x) => x.name === 'Extra Large')?.price ?? 0)} by our estimate. ${BRAND.name} ${GUIDE_DATE} nutrition guide lists the 16-inch size in both New York Style and hand tossed, so check your store's builder to see which crusts it offers in that size.`,
    },
    {
      question: 'Does a cheese pizza get more cheese than a pizza with toppings?',
      answer: `Yes, in ${BRAND.name} ${GUIDE_DATE} nutrition guide. A large cheese-only pizza gets ${CHEESE_ONLY_LARGE} calories of cheese per eighth, and a pizza with toppings gets ${CHEESE_WITH_TOPPINGS_LARGE}. That is why a slice with a light topping such as mushrooms can come in under a plain cheese slice.`,
    },
    {
      question: 'How many calories are in a thin crust cheese slice?',
      answer: `About ${item.calories - 75} by our sums: the cart's ${item.calories} for hand tossed, less the 75 the ${GUIDE_DATE} nutrition guide saves by swapping a 160-calorie crust and 15-calorie garlic oil for a 100-calorie Crunchy Thin crust. The guide's own thin cheese slice adds up to 210.`,
    },
    {
      question: `What allergens are in a ${BRAND.name} cheese pizza?`,
      answer: 'The guide marks a hand tossed cheese pizza for milk, soy and wheat, and not for egg, fish, nuts or sesame. On Crunchy Thin the crust itself drops the milk mark, but the cheese keeps the pizza marked for milk.',
    },
  ];

  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Menu & Prices', path: '/menus-prices' },
    { name: item.title, path: `/menus-prices/${item.slug}` },
  ];

  const h1 = `${BRAND.name} Cheese Pizza Price`;
  const intro = `A large hand-tossed cheese pizza was ${usd(large.price)} before tax at the ${BRAND.name} on N High St in Columbus, Ohio.`;

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: h1,
    description: intro,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    about: { '@id': `${url}#item` },
    image: absoluteUrl(item.image),
    datePublished: PUBLISHED,
    dateModified: UPDATED,
    inLanguage: 'en-US',
    author: authors.map((a) => ({
      '@type': 'Person',
      name: a.name,
      jobTitle: a.role,
      url: absoluteUrl(`/team#${a.slug}`),
    })),
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const swaps = [
    {
      icon: ShoppingBag,
      title: `Cheese + 16 Bread Bites: ${usd(large.price + breadBites)}`,
      text: `One cent under a specialty pizza on its own. Garlic or parmesan, ${usd(breadBites)} in the same cart.`,
    },
    {
      icon: CupSoda,
      title: `Cheese + 2-liter + a dip: ${usd(large.price + soda + dip)}`,
      text: `A 2-liter was ${usd(soda)} and a dipping cup $0.99. Still ${usd(specialty - (large.price + soda + dip))} under a specialty large.`,
    },
    {
      icon: Pizza,
      title: `Any specialty large: ${usd(specialty)}`,
      text: 'All ten specialty pizzas in the cart cost the same, from Pacific Veggie to ExtravaganZZa.',
    },
    {
      icon: Layers,
      title: 'Four-topping build: about $19.99',
      text: 'Our estimate at about $1.50 a topping. Past four toppings, a specialty pizza is the cheaper way to get a loaded pie.',
    },
  ];

  const ways = [
    {
      icon: Tag,
      title: `Menu price: ${usd(large.price)}`,
      text: 'A large with no deal, checked in the cart. Every other option on this page is compared with it.',
    },
    {
      icon: Store,
      title: 'Carryout deal: $7.99',
      text: `Reported, for a large one-topping pizza. ${usd(large.price - 7.99)} less if your store runs it; check that the cart accepts a plain cheese.`,
    },
    {
      icon: Users,
      title: 'Two mediums: 2 × $6.99',
      text: `Reported Mix & Match price. ${usd(twoMediums)} for about ${morePizza}% more pizza than one large.`,
    },
  ];

  return (
    <div className={`${montserrat.className} ${montserrat.variable} -mb-20`} style={FONT_SCOPE}>
      <JsonLd data={[article, menuItemSchema(item), breadcrumbSchema(crumbs), faqSchema(faqs)]} />

      <div className={SAND}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={crumbs} />
        </div>
      </div>

      {/* ── Hero band ────────────────────────────────────────────────────── */}
      <header className="bg-navy px-4 pb-14 pt-10 text-center sm:pb-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Updated <time dateTime={toIsoDate(UPDATED)}>{formatLongDate(UPDATED)}</time>
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-[2.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] text-white sm:text-[3.4rem]">
          {BRAND.name} Cheese Pizza <span className="mt-2 inline-block bg-white px-4 pb-1 pt-1.5 text-brand">Price</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-white/90 sm:text-[18.5px]">
          What a large really costs, what the other sizes work out to, and the three ways to pay less for the
          plainest pizza on the menu.
        </p>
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

      {/* ── Short answer + intro ─────────────────────────────────────────── */}
      <section className={`${CREAM} ${BAND}`}>
        <div className="mx-auto max-w-2xl">
          <div className="flex gap-3 border border-[#EBC873] bg-[#FFF8E1] p-5">
            <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-[#B7791F]" aria-hidden="true" />
            <div>
              <p className="text-[16px] font-bold text-[#5C2E0B]">
                Short answer: {usd(large.price)} for a large, before tax
              </p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#7A4A1E]">
                That is the price of a 14-inch hand-tossed cheese pizza in the carryout cart of the {BRAND.name}{' '}
                at 628 N High St, Columbus, Ohio, on {checkedOn}. It works out to{' '}
                <strong>{usd(large.price / 8)} a slice</strong>. Your store sets its own prices, so check the cart
                before you pay.
              </p>
            </div>
          </div>

          <p className="mt-8 text-[17px] leading-[1.75] text-[#111827]">
            A cheese pizza is the most useful price on the {BRAND.name} menu, and not because it is the one most
            people order. It is the baseline. Every topping charge, every specialty pizza and every deal can be
            measured against it, so once you know this number the rest of the menu turns into simple arithmetic.
          </p>
          <p className="mt-4 text-[16px] leading-[1.75] text-[#6B7280]">
            Below are the four sizes, what a specialty pizza costs you over cheese, how much food each large pizza
            gives per dollar, and the deals that bring the price down.
          </p>
        </div>
      </section>

      {/* ── Sizes ────────────────────────────────────────────────────────── */}
      <section aria-labelledby="sizes" className={`${SAND} ${BAND}`}>
        <h2 id="sizes" className={H2}>
          Cheese pizza prices by size
        </h2>
        <p className={SUB}>Only the large was checked in the cart. The other three are our estimates.</p>
        <div className={`mx-auto mt-9 max-w-2xl overflow-hidden ${EDGE} ${CREAM}`}>
          <table className="w-full text-left text-[14.5px]">
            <thead className="bg-navy text-[13.5px] font-bold text-white">
              <tr>
                <th scope="col" className="px-4 py-3.5">Size</th>
                <th scope="col" className="hidden px-4 py-3.5 sm:table-cell">Crust</th>
                <th scope="col" className="px-4 py-3.5">Price</th>
                <th scope="col" className="px-4 py-3.5">Per sq in</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-[#374151]">
              {sizes.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className="px-4 py-3.5 font-semibold">
                    {s.name} <span className="font-normal text-[#6B7280]">{s.inches}&quot;</span>
                  </th>
                  <td className="hidden px-4 py-3.5 text-[#6B7280] sm:table-cell">
                    {s.detail.replace(/^\d+ inch, /, '').replace(/^\w/, (c) => c.toUpperCase())}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-bold tabular-nums">{usd(s.price)}</span>{' '}
                    <span className={`text-[12px] ${s.verified ? 'font-bold text-navy-dark' : 'text-[#6B7280]'}`}>
                      {s.verified ? 'checked' : 'est.'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">{s.cents.toFixed(1)}¢</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-center text-[14px] text-[#6B7280]">
          The bigger the pizza, the less each square inch costs. Our extra large price is for New York Style crust.
        </p>
      </section>

      {/* ── Cheese or specialty ──────────────────────────────────────────── */}
      <section aria-labelledby="specialty" className={`${CREAM} ${BAND}`}>
        <h2 id="specialty" className={H2}>
          Cheese or specialty?
        </h2>
        <p className={SUB}>
          A specialty large costs {usd(premium)} more, or {Math.round((premium / large.price) * 100)}% on top.
          Here is what that money buys instead.
        </p>
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-2">
          {swaps.map((c) => (
            <div key={c.title} className={`${SAND} ${EDGE} p-6`}>
              <IconBox icon={c.icon} />
              <h3 className="mt-4 text-[18px] font-bold leading-snug text-[#111827]">{c.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#4B5563]">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-[14.5px] text-[#6B7280]">
          The topping figures are estimates. The{' '}
          <Link href="/menus-prices/hand-tossed-build-your-own" className={LINK}>
            build-your-own page
          </Link>{' '}
          shows the math step by step.
        </p>
      </section>

      {/* ── Calories per dollar ──────────────────────────────────────────── */}
      <Photo
        src="/images/menu/classic-cheese-pizza.jpg"
        alt="Classic cheese pizza cut into eight slices on a white plate"
        title="$1.75 a slice"
        layout="right"
        tone="white"
      >
        At $13.99 a large cheese pizza works out at just under $1.75 for each of its eight slices, and 290 calories. It was the cheapest large in the cart we checked, $6.00 under every specialty.
      </Photo>

      <section aria-labelledby="per-dollar" className={`${SAND} ${BAND}`}>
        <h2 id="per-dollar" className={H2}>
          The most food for the money
        </h2>
        <p className={SUB}>
          All {ranking.length} large pizzas in the cart, ranked by calories per dollar. Cheese comes first.
        </p>
        <div className={`mx-auto mt-9 max-w-2xl ${EDGE} ${CREAM} p-6 sm:p-7`}>
          <ol className="space-y-3.5" aria-label="Calories per dollar, large pizzas">
            {ranking.map((r) => (
              <li
                key={r.name}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 text-[14px] sm:grid-cols-[13rem_1fr_2.5rem] sm:gap-y-0"
              >
                <span className={r.cheese ? 'font-bold text-[#111827]' : 'text-[#4B5563]'}>{r.name}</span>
                <span className="order-last col-span-2 h-2 bg-[#EEF0F3] sm:order-none sm:col-span-1">
                  <span
                    className={`block h-2 ${r.cheese ? 'bg-brand' : 'bg-navy/60'}`}
                    style={{ width: `${(r.perDollar / top) * 100}%` }}
                  />
                </span>
                <span className={`text-right tabular-nums ${r.cheese ? 'font-bold text-brand-dark' : 'text-[#4B5563]'}`}>
                  {r.perDollar}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mx-auto mt-7 max-w-2xl space-y-4">
          <p className={PROSE}>
            We multiplied the calories per slice printed in the cart by eight and divided by the price. Cheese
            gives {top} calories per dollar. {runnerUp.name} is close behind at {runnerUp.perDollar}, because at{' '}
            {runnerUp.whole / 8} calories a slice it is the heaviest specialty. {lowest.name} comes last at{' '}
            {lowest.perDollar}.
          </p>
          <p className="text-[16px] leading-[1.75] text-[#6B7280]">
            More calories per dollar does not mean better food. It measures how much food the money buys, which is
            the question that matters when you are feeding a group on a budget.
          </p>
        </div>
      </section>

      {/* ── Ways to pay ──────────────────────────────────────────────────── */}
      <section aria-labelledby="pay-less" className={`${CREAM} ${BAND}`}>
        <h2 id="pay-less" className={H2}>
          Three ways to pay for one
        </h2>
        <p className={SUB}>From full menu price down to the cheapest reported deal.</p>
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-3">
          {ways.map((w) => (
            <div key={w.title} className={`${SAND} ${EDGE} p-5`}>
              <IconBox icon={w.icon} />
              <h3 className="mt-4 text-[16px] font-bold text-[#111827]">{w.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#4B5563]">{w.text}</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-4 max-w-3xl ${SAND} ${EDGE} p-5 text-[15px] leading-relaxed text-[#374151]`}>
          <strong>Reported deals are not tested at checkout</strong> and vary by store. The{' '}
          <Link href="/coupons" className={LINK}>
            deals page
          </Link>{' '}
          lists what we could confirm, and{' '}
          <Link href="/posts/large-vs-medium-pizza-value" className={LINK}>
            large vs medium
          </Link>{' '}
          explains the size math.
        </div>
      </section>

      {/* ── Calories and what is on it ───────────────────────────────────── */}
      <section aria-labelledby="nutrition" className={`${SAND} ${BAND}`}>
        <h2 id="nutrition" className={H2}>
          Calories and what is on it
        </h2>
        <div className={`mx-auto mt-9 max-w-2xl ${EDGE} ${CREAM} p-6 sm:p-7`}>
          <div className="flex items-start gap-3">
            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            <div>
              <p className="text-[17px] font-bold text-[#111827]">
                {item.calories} calories a slice, {wholeCalories.toLocaleString('en-US')} for the whole large
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#374151]">
                As printed in the cart for a large hand-tossed pizza cut into eight. Thin crust is lighter; the{' '}
                <Link href="/menus-prices/thin-crust-build-your-own" className={LINK}>
                  thin crust page
                </Link>{' '}
                has the numbers.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-[#374151]">
                A cheese-only pizza also gets more cheese than one with toppings: {CHEESE_ONLY_LARGE} calories of cheese
                per eighth of a large against {CHEESE_WITH_TOPPINGS_LARGE}, in {BRAND.name} {GUIDE_DATE} nutrition
                guide. The{' '}
                <Link href="/menus-prices/hand-tossed-build-your-own#calories" className={LINK}>
                  topping calorie chart
                </Link>{' '}
                shows what that does to each topping.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-[#374151]">
                <strong>Main components:</strong> {item.ingredients.join(', ').toLowerCase()}.
              </p>
            </div>
          </div>
        </div>
        <div className={`mx-auto mt-6 max-w-2xl ${EDGE} ${CREAM}`}>
          <table className="w-full text-left text-[14.5px]">
            <caption className="border-b border-[#E5E7EB] px-5 py-3 text-left text-[15px] font-bold text-[#111827]">
              Whole cheese pizza, by size
              <span className="block text-[12.5px] font-normal text-[#6B7280]">
                Calories from the {GUIDE_DATE} nutrition guide (large: the cart). Only the large price was checked.
              </span>
            </caption>
            <thead className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-5 py-3">Size</th>
                <th scope="col" className="px-5 py-3 text-right">Calories</th>
                <th scope="col" className="px-5 py-3 text-right">Per dollar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] tabular-nums text-[#374151]">
              {bySize.map((r) => (
                <tr key={r.name} className={r.name === bestSize.name ? 'bg-navy-soft' : ''}>
                  <th scope="row" className="px-5 py-3 font-semibold text-[#111827]">
                    {r.name} <span className="font-normal text-[#6B7280]">{r.inches}&quot;</span>
                  </th>
                  <td className="px-5 py-3 text-right">{r.whole.toLocaleString('en-US')}</td>
                  <td className={`px-5 py-3 text-right font-bold ${r.name === bestSize.name ? 'text-brand-dark' : 'text-[#111827]'}`}>
                    {r.perDollar}
                    {r.verified ? '' : '*'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-[#E5E7EB] px-5 py-3 text-[13px] leading-relaxed text-[#6B7280]">
            *Uses our estimated price. The large gives the most calories per dollar of the four sizes. The extra large
            row is New York Style, which the guide counts in sixths; the others are hand tossed.
          </p>
        </div>
      </section>

      <LighterSwaps
        head={
          <>
            <h2 id="lighter" className={H2}>
              A lighter cheese pizza
            </h2>
            <p className={SUB}>Thin crust and light cheese, per eighth of a large.</p>
          </>
        }
        name="cheese pizza"
        sliceCal={item.calories}
        variant="table"
        tone="white"
      >
        <p>
          With only sauce and cheese on top, the crust is most of the story. On Crunchy Thin a slice works out to about{' '}
          {item.calories - 75} calories by our sums, close to the 210 the guide’s own parts give for a thin cheese
          slice, and light cheese brings it to about {item.calories - 95}. If thin is the same price, as we estimate, the
          calories per dollar fall from {top} to about {Math.round(((item.calories - 75) * 8) / large.price)}: lighter, and
          less food for the money.
        </p>
        <p className="text-[14.5px] text-[#6B7280]">
          Our sums from the {GUIDE_DATE} guide’s crust and cheese rows. The thin crust price is an estimate.
        </p>
      </LighterSwaps>

      <AllergenFacts
        head={
          <h2 id="allergens" className={H2}>
            Allergens
          </h2>
        }
        variant="grid"
        tone="gray"
      >
        <p>
          The guide’s allergen table marks a hand tossed cheese pizza for milk, soy and wheat: milk from the cheese,
          and all three from the crust. Egg, fish, nuts and sesame are not marked. Switching to Crunchy Thin removes the
          crust’s milk mark, but the cheese keeps the pizza marked for milk.
        </p>
        <p className="text-[14.5px] text-[#6B7280]">
          The guide notes that suppliers vary and kitchens are shared. With a serious allergy, check with the store.
        </p>
      </AllergenFacts>

      {/* ── Not checked ──────────────────────────────────────────────────── */}
      <section aria-labelledby="not-checked" className={`${CREAM} ${BAND}`}>
        <h2 id="not-checked" className={H2}>
          What we have not checked yet
        </h2>
        <p className={SUB}>So you know exactly which numbers to double-check.</p>
        <ul className="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-2">
          {[
            'Small, medium and extra large prices, shown above as estimates.',
            'Cheese pizza on Crunchy Thin, Handmade Pan or Gluten Free crust.',
            'The charge for extra cheese or a single topping.',
            'Whether the $7.99 carryout deal and Mix & Match run at the Columbus store.',
          ].map((t) => (
            <li key={t} className={`flex gap-3 ${SAND} ${EDGE} p-4 text-[14.5px] leading-relaxed text-[#374151]`}>
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section aria-labelledby="faq" className={`${SAND} ${BAND}`}>
        <h2 id="faq" className={H2}>
          {BRAND.name} cheese pizza: common questions
        </h2>
        <div className="mx-auto mt-9 max-w-2xl space-y-3.5">
          {faqs.map((f) => (
            <div key={f.question} className={`${EDGE} ${CREAM} p-6`}>
              <h3 className="text-[18px] font-bold leading-snug text-[#111827]">{f.question}</h3>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[#374151]">{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA band ─────────────────────────────────────────────────────── */}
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

      {/* ── More pages ───────────────────────────────────────────────────── */}
      <nav aria-label="More menu prices" className={`${CREAM} px-4 pb-24 pt-12`}>
        <p className="mx-auto max-w-3xl text-[14px] font-bold text-[#111827]">More from the menu</p>
        <ul className="mx-auto mt-4 flex max-w-3xl flex-wrap gap-2.5">
          {[
            { href: '/menus-prices/pepperoni-pizza', label: 'Pepperoni Pizza' },
            { href: '/menus-prices/hand-tossed-build-your-own', label: 'Hand Tossed' },
            { href: '/menus-prices/thin-crust-build-your-own', label: 'Thin Crust' },
            { href: '/menus-prices/pan-pizza-build-your-own', label: 'Pan Pizza' },
            { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`inline-flex items-center gap-1.5 ${EDGE} bg-white px-4 py-2 text-[14px] font-semibold text-[#374151] transition hover:border-brand hover:text-brand-dark`}
              >
                {l.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-10 max-w-3xl text-[12.5px] text-[#6B7280]">{NOT_AFFILIATED_SHORT}</p>
      </nav>
    </div>
  );
}
