import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import {
  BAND,
  BODY,
  Byline,
  EDGE,
  FaqNumbered,
  GRAY,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  NotChecked,
  SectionHead,
  SourceTable,
  WHITE,
  checkedPrice,
  usd,
} from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, faqSchema } from '@/lib/seo/schema';
import { PAGE_DATES } from '@/lib/page-dates';
import { BRAND } from '@/lib/site-config';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/drinks'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Sides & Drinks', path: '/drinks' },
];

const GUIDE_URL =
  'https://cache.dominos.com/olo/6_164_0/assets/build/market/US/_en/pdf/DominosNutritionGuide.pdf';

/*
 * Prices are the Columbus cart (data/verified-prices-2026-10-25.json). Weight,
 * calories and protein are the Domino's Nutrition Guide (September 2025) per
 * serving, multiplied up to the whole order. Nothing here is estimated.
 */
type Row = {
  item: string;
  /** Label for the hero chart. */
  short: string;
  href: string;
  price: number;
  grams: number;
  calories: number;
  protein: number;
  kind: 'bread' | 'chicken' | 'meal' | 'dessert';
};

const ROWS: Row[] = [
  { item: '16 Garlic Bread Bites', short: 'Garlic Bread Bites', href: '/menus-prices/bread-bites', price: checkedPrice('16-Piece Garlic Bread Bites'), grams: 248, calories: 840, protein: 20, kind: 'bread' },
  { item: 'Stuffed Cheesy Bread (8 pieces)', short: 'Stuffed Cheesy Bread', href: '/menus-prices/stuffed-cheesy-bread', price: checkedPrice('Stuffed Cheesy Bread'), grams: 392, calories: 1200, protein: 48, kind: 'bread' },
  { item: '8 plain wings', short: 'Plain wings', href: '/menus-prices/chicken-wings', price: checkedPrice('8-piece Plain Wings'), grams: 182, calories: 500, protein: 28, kind: 'chicken' },
  { item: '8 Honey BBQ wings', short: 'Honey BBQ wings', href: '/menus-prices/chicken-wings', price: checkedPrice('8-piece Honey BBQ Wings'), grams: 238, calories: 620, protein: 30, kind: 'chicken' },
  { item: 'Chicken Bacon Ranch sandwich', short: 'Chicken Bacon Ranch', href: '/menus-prices/oven-baked-sandwiches', price: checkedPrice('Chicken Bacon Ranch Sandwich'), grams: 314, calories: 900, protein: 46, kind: 'meal' },
  { item: 'Chicken Parm sandwich', short: 'Chicken Parm', href: '/menus-prices/oven-baked-sandwiches', price: checkedPrice('Chicken Parm Sandwich'), grams: 322, calories: 800, protein: 48, kind: 'meal' },
  { item: 'Chicken Alfredo pasta', short: 'Chicken Alfredo', href: '/menus-prices/chicken-alfredo-pasta', price: checkedPrice('Chicken Alfredo Pasta'), grams: 326, calories: 590, protein: 24, kind: 'meal' },
  { item: '5-Cheese Mac & Cheese', short: 'Mac & Cheese', href: '/menus-prices/chicken-alfredo-pasta', price: checkedPrice('5-Cheese Mac & Cheese'), grams: 360, calories: 830, protein: 30, kind: 'meal' },
  { item: '16 Cinnamon Bread Bites with icing', short: 'Cinnamon Bites', href: '/menus-prices/cinnamon-bread-bites', price: checkedPrice('16-Piece Cinnamon Bread Bites (with icing)'), grams: 324, calories: 1140, protein: 20, kind: 'dessert' },
  { item: 'Lava Cake Flight (3 cakes)', short: 'Lava Cakes', href: '/menus-prices/lava-cake-flight', price: checkedPrice('Build Your Own Lava Cake Flight (3 cakes)'), grams: 255, calories: 1050, protein: 12, kind: 'dessert' },
];

const perDollar = (n: number, price: number) => n / price;
const BY_PROTEIN = [...ROWS].sort((a, b) => perDollar(b.protein, b.price) - perDollar(a.protein, a.price));

const PIZZA = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
const SOFT_2L = checkedPrice('2-Liter Coke');
const WATER = checkedPrice('20oz Dasani Bottled Water');
const DIP = 0.99;
const MIX = 6.99;
const CARRYOUT = 7.99;

/* 2 liters is 67.6 US fluid ounces. */
const OZ_2L = 67.6;
const CENTS_2L = (SOFT_2L / OZ_2L) * 100;
const CENTS_WATER = (WATER / 20) * 100;

/** What each side does to the bill when it goes into a deal slot instead of being bought off the menu. */
const DEAL_SWAPS = [
  { item: 'Oven-baked sandwich', menu: checkedPrice('Chicken Bacon Ranch Sandwich'), deal: MIX, via: 'Mix & Match' },
  { item: 'Pasta or Mac & Cheese', menu: checkedPrice('Chicken Alfredo Pasta'), deal: MIX, via: 'Mix & Match' },
  { item: 'Stuffed Cheesy Bread', menu: checkedPrice('Stuffed Cheesy Bread'), deal: MIX, via: 'Mix & Match' },
  { item: '32 Bread Bites, against two 16s', menu: 2 * checkedPrice('16-Piece Garlic Bread Bites'), deal: MIX, via: 'Mix & Match' },
  { item: '8 wings', menu: checkedPrice('8-piece Plain Wings'), deal: CARRYOUT, via: 'Carryout deal' },
];

/** Dipping cups, 99¢ each in the cart; calories per cup from the Nutrition Guide. */
const DIPS = [
  { name: 'Garlic', cal: 250 },
  { name: 'Sweet icing', cal: 220 },
  { name: 'Blue cheese', cal: 200 },
  { name: 'Ranch', cal: 160 },
  { name: 'Nacho cheese', cal: 120 },
  { name: 'Honey BBQ', cal: 70 },
  { name: 'Mango habanero', cal: 70 },
  { name: 'Marinara', cal: 30 },
  { name: 'Hot Buffalo', cal: 15 },
];

const FAQS = [
  {
    question: `How much are drinks at ${BRAND.name}?`,
    answer: `At the Columbus, Ohio store we checked, a 2-liter Coke, Diet Coke, Cherry Coke, Sprite or Fanta was ${usd(SOFT_2L)}, and a 20-ounce Dasani water or a Gold Peak sweet tea ${usd(WATER)}, before tax. Prices vary by store.`,
  },
  {
    question: 'Which side gives the most protein for the money?',
    answer:
      'Stuffed Cheesy Bread, at about 5.7 grams of protein per dollar, followed by the Chicken Parm and Chicken Bacon Ranch sandwiches at about 5. Eight wings give about 2.5 grams per dollar, less than half as much.',
  },
  {
    question: 'Are wings good value at Domino’s?',
    answer: `Not by the Nutrition Guide figures. Eight plain wings are 500 calories and 28 g of protein for ${usd(checkedPrice('8-piece Plain Wings'))}. Stuffed Cheesy Bread gives more of both for ${usd(checkedPrice('Stuffed Cheesy Bread'))}. On the ${usd(CARRYOUT)} carryout deal wings improve, but a large pizza on the same deal gives far more food.`,
  },
  {
    question: 'Should I put Bread Bites in Mix & Match?',
    answer: `Yes, if you will eat 32. Domino’s lists the 32-piece order in the deal at ${usd(MIX)}, against ${usd(2 * checkedPrice('16-Piece Garlic Bread Bites'))} for two orders of 16. For 16 only, buy them off the menu at ${usd(checkedPrice('16-Piece Garlic Bread Bites'))}. A sandwich saves ${usd(checkedPrice('Chicken Bacon Ranch Sandwich') - MIX)} and pasta or Stuffed Cheesy Bread ${usd(checkedPrice('Chicken Alfredo Pasta') - MIX)}.`,
  },
  {
    question: 'How many calories are in a Domino’s garlic dipping cup?',
    answer:
      '250, the most of any dip in the Nutrition Guide and more than four Garlic Bread Bites (210). Marinara is 30 and Hot Buffalo 15.',
  },
  {
    question: 'Is a 2-liter cheaper than bottled drinks?',
    answer: `By far, per ounce. The 2-liter works out at about ${CENTS_2L.toFixed(1)}¢ an ounce and the 20-ounce water at about ${CENTS_WATER.toFixed(1)}¢, roughly ${(CENTS_WATER / CENTS_2L).toFixed(1)} times as much.`,
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Sides & Drinks: Prices, Protein, Value`,
  description:
    'Ten Domino’s sides priced at a real store and weighed against the Nutrition Guide: protein per dollar, which belong in Mix & Match, and what each dip adds.',
  path: '/drinks',
  keywords: [
    'dominos sides prices',
    'dominos drinks prices',
    'dominos 2 liter price',
    'dominos dipping cups calories',
    'dominos best value side',
  ],
});

export default function DrinksPage() {
  const top = BY_PROTEIN[0];
  const maxProtein = perDollar(top.protein, top.price);

  return (
    <MontserratScope className="-mb-20">
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema(FAQS)]} />
      <div className={WHITE}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      {/* ── Hero: headline left, a protein-per-dollar bar chart right ─────── */}
      <header className={`${WHITE} border-b-4 border-navy px-4 pb-14 pt-8 sm:pb-16`}>
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-end">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Sides, desserts, drinks</p>
            <h1 className={`mt-3 text-[2.2rem] font-extrabold uppercase leading-[1.05] tracking-[0.01em] ${INK} sm:text-[3rem]`}>
              What the rest of the order really buys
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              We priced ten {BRAND.name} sides at one store and set each against the company’s own
              Nutrition Guide: grams, calories and protein for the whole order. The cheesy bread
              that looks like a snack carries more protein per dollar than the wings.
            </p>
            <div className="mt-6">
              <Byline updated={PAGE_UPDATED} />
            </div>
          </div>

          <figure className={`${GRAY} ${EDGE} p-5 sm:p-6`}>
            <figcaption className={`text-[13px] font-bold uppercase tracking-[0.08em] ${INK}`}>
              Grams of protein per dollar
            </figcaption>
            <ul className="mt-4 space-y-2.5">
              {BY_PROTEIN.map((r) => {
                const v = perDollar(r.protein, r.price);
                return (
                  <li key={r.item} className="grid grid-cols-[8.4rem_1fr_2.2rem] items-center gap-2 text-[13px] sm:grid-cols-[9.5rem_1fr_2.4rem]">
                    <span className={BODY}>{r.short}</span>
                    <span className="h-3.5 bg-white">
                      <span
                        className={`block h-full ${r.kind === 'chicken' ? 'bg-brand' : 'bg-navy'}`}
                        style={{ width: `${(v / maxProtein) * 100}%` }}
                      />
                    </span>
                    <span className={`text-right font-bold tabular-nums ${INK}`}>{v.toFixed(1)}</span>
                  </li>
                );
              })}
            </ul>
            <p className={`mt-4 text-[12.5px] leading-relaxed ${MUTED}`}>
              Red bars are wings. Menu prices from the Columbus cart, October 25, 2026.
            </p>
          </figure>
        </div>
      </header>

      {/* ── The full table ─────────────────────────────────────────────── */}
      <section aria-labelledby="table" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="table"
          title="Ten sides, weighed and priced"
          sub="Whole-order figures. Click an item for its own page."
        />
        <div className="table-scroll mx-auto mt-10 max-w-5xl">
          <table className={`w-full min-w-[44rem] ${EDGE} ${WHITE} text-left text-[14.5px]`}>
            <thead className="bg-navy text-[12px] font-bold uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className="px-4 py-3">Item</th>
                <th scope="col" className="px-4 py-3 text-right">Price</th>
                <th scope="col" className="px-4 py-3 text-right">Weight</th>
                <th scope="col" className="px-4 py-3 text-right">Calories</th>
                <th scope="col" className="px-4 py-3 text-right">Protein</th>
                <th scope="col" className="px-4 py-3 text-right">Calories per $1</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {ROWS.map((r) => (
                <tr key={r.item}>
                  <th scope="row" className="px-4 py-3 font-semibold">
                    <Link href={r.href} className="text-navy-dark hover:text-brand hover:underline">
                      {r.item}
                    </Link>
                  </th>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-brand-dark">{usd(r.price)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.grams} g</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.calories.toLocaleString('en-US')}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.protein} g</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums">{Math.round(r.calories / r.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            For comparison, a large cheese pizza at {usd(PIZZA)} works out at about 163 calories per
            dollar, more than any side here except the Cinnamon Bread Bites with their 220-calorie
            icing cup. Sides are what people want alongside the pizza, not a cheaper way to fill
            them; our <Link href="/posts/group-ordering-pizza-for-a-party" className={LINK}>party planner</Link>{' '}
            prices that out per 1,000 calories.
          </p>
          <p>
            Weight tells a different story from calories. Eight plain wings weigh 182 g in the guide,
            about three-quarters of the 248 g in 16 Bread Bites, for almost twice the price. And the
            two chicken sandwiches carry the most protein of anything on the side menu, 46 to 48 g
            each, in about a third of a kilo of food.
          </p>
        </div>
      </section>

      {/* ── In the deal or off it ─────────────────────────────────────────── */}
      <section aria-labelledby="deals" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="deals"
          align="left"
          title="Put it in a deal, or buy it off the menu?"
          sub={`Mix & Match charges ${usd(MIX)} for every item, so the dearer the item, the more it saves.`}
        />
        <div className="mx-auto mt-9 grid max-w-5xl gap-px bg-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-5">
          {DEAL_SWAPS.map((d) => {
            const diff = d.menu - d.deal;
            const saves = diff > 0;
            return (
              <div key={d.item} className={`${WHITE} p-5`}>
                <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{d.via}</p>
                <p className={`mt-2 text-[16px] font-bold leading-snug ${INK}`}>{d.item}</p>
                <p className={`mt-4 text-[2rem] font-extrabold leading-none tabular-nums ${saves ? 'text-navy-dark' : 'text-brand'}`}>
                  {saves ? '−' : '+'}
                  {usd(Math.abs(diff))}
                </p>
                <p className={`mt-2 text-[13.5px] ${MUTED}`}>
                  {usd(d.menu)} on the menu, {usd(d.deal)} in the deal
                </p>
              </div>
            );
          })}
        </div>
        <p className={`mx-auto mt-8 max-w-5xl text-[16px] leading-[1.75] ${BODY}`}>
          The Bread Bites in the deal are the 32-piece order. If you only want 16, the menu is a dollar cheaper. Wings, or
          boneless chicken, are the sides on the {usd(CARRYOUT)} carryout deal, which is carryout only. Since November
          16, 2026 a medium specialty pizza is {usd(9.99)} in Mix & Match; the full slot-by-slot sums
          are in our <Link href="/posts/mix-and-match-deal-explained" className={LINK}>Mix & Match guide</Link>,
          and what is running now is on the <Link href="/coupons" className={LINK}>coupons page</Link>.
        </p>
      </section>

      <AdSlot slotId="drinks-mid" className="py-6" />

      {/* ── Drinks per ounce ─────────────────────────────────────────────── */}
      <section aria-labelledby="drinks" className={`bg-navy-soft ${BAND}`}>
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <SectionHead id="drinks" align="left" title="Drinks, by the ounce" />
            <div className={`mt-5 space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
              <p>
                The cart we checked had five 2-liter sodas at {usd(SOFT_2L)} (Coke, Diet Coke, Cherry
                Coke, Sprite and Fanta Orange), plus a 20-ounce Dasani and a Gold Peak sweet tea at{' '}
                {usd(WATER)} each. The tea is 190 calories a bottle; the water and diet soda none.
              </p>
              <p>
                Per ounce, the bottle costs about {(CENTS_WATER / CENTS_2L).toFixed(1)} times the
                2-liter. If someone at the table wants a drink from the order, a 2-liter shared
                between four is the cheap way to do it. Bringing drinks from home saves the whole{' '}
                {usd(SOFT_2L)}, which on our{' '}
                <Link href="/posts/how-to-save-money-on-pizza-delivery" className={LINK}>family order</Link>{' '}
                was 16% of the gap between delivery and carryout.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px bg-[#C9E6F7]">
            <div className="relative col-span-2 aspect-[16/9] bg-white">
              <Image
                src="/images/menu/two-liter-soda.jpg"
                alt="Glasses of cola, lemon-lime and orange soda poured over ice"
                fill
                sizes="(min-width: 1024px) 480px, 100vw"
                className="object-cover"
              />
            </div>
            <div className={`${WHITE} p-6 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>2-liter soda</p>
              <p className="mt-3 text-[2.6rem] font-extrabold leading-none tabular-nums text-navy-dark">
                {CENTS_2L.toFixed(1)}¢
              </p>
              <p className={`mt-2 text-[13.5px] ${MUTED}`}>per ounce, {usd(SOFT_2L)} for 67.6 oz</p>
            </div>
            <div className={`${WHITE} p-6 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>20 oz water</p>
              <p className="mt-3 text-[2.6rem] font-extrabold leading-none tabular-nums text-brand">
                {CENTS_WATER.toFixed(1)}¢
              </p>
              <p className={`mt-2 text-[13.5px] ${MUTED}`}>per ounce, {usd(WATER)} a bottle</p>
            </div>
            <div className={`${WHITE} col-span-2 p-5 text-center text-[14px] ${BODY}`}>
              Sugar, caffeine and bottles per group are on the{' '}
              <Link href="/menus-prices/two-liter-soda" className={LINK}>drinks price page</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Dips ─────────────────────────────────────────────────────────── */}
      <section aria-labelledby="dips" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="dips"
          title={`Nine dips at ${Math.round(DIP * 100)}¢, by calories`}
          sub="One cup each, from the Nutrition Guide. The cheapest add-on can be the heaviest."
        />
        <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-px bg-[#E5E7EB] sm:grid-cols-9">
          {DIPS.map((d) => (
            <li key={d.name} className={`${d.cal >= 200 ? 'bg-brand text-white' : `${WHITE} ${INK}`} p-3 text-center`}>
              <p className="text-[1.35rem] font-extrabold leading-none tabular-nums">{d.cal}</p>
              <p className={`mt-2 text-[12px] font-semibold leading-tight ${d.cal >= 200 ? 'text-white/90' : MUTED}`}>{d.name}</p>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-8 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          One garlic cup is 250 calories, more than four Garlic Bread Bites (210). Two of them with a
          box of Bread Bites add more than half again to the side. Marinara and Hot Buffalo add almost
          nothing, and in Domino’s allergen chart neither lists milk or egg, which makes them the dips
          for a <Link href="/posts/vegetarian-and-vegan-pizza-guide" className={LINK}>dairy-free order</Link>.
          How dips change a whole meal is in our{' '}
          <Link href="/posts/pizza-calories-and-nutrition-guide" className={LINK}>calories guide</Link>.
        </p>
      </section>

      {/* ── What we could not pin down ───────────────────────────────────── */}
      <section aria-labelledby="gaps" className={`${GRAY} ${BAND}`}>
        <SectionHead id="gaps" title="What this page leaves out" />
        <NotChecked
          items={[
            'Loaded Chicken ($8.99): the cart and the Nutrition Guide list different serving sizes, so we have left it out of the per-dollar figures.',
            'Boneless chicken and the Marbled Cookie Brownie: the cart did not give a piece count we could rely on.',
            'Supermarket prices: we have not surveyed them, so we compare drinks with each other, not with a shop.',
            'Other stores: every price is from one Columbus, Ohio store. Yours may charge more or less.',
          ]}
        />
        <SourceTable
          rows={[
            { figure: 'Side and drink prices', value: 'Columbus, OH, Oct 25, 2026', source: 'Checked' },
            { figure: 'Weight, calories, protein', value: 'Nutrition Guide, Sept 2025', source: 'Published' },
            { figure: 'Mix & Match and carryout prices', value: `${usd(MIX)} and ${usd(CARRYOUT)}`, source: 'Reported' },
            { figure: '2-liter in ounces', value: '67.6 US fl oz', source: 'Published' },
          ]}
        />
        <p className={`mx-auto mt-6 max-w-3xl text-center text-[13.5px] ${MUTED}`}>
          Nutrition figures from the{' '}
          <a href={GUIDE_URL} rel="noopener" className={LINK}>
            {BRAND.name} Nutrition Guide
          </a>
          , multiplied up from its serving sizes. We are not affiliated with {BRAND.name}.
        </p>
      </section>

      <FaqNumbered id="faq" title="Sides and drinks questions" faqs={FAQS} />

      <nav aria-label="Related pages" className={`${GRAY} px-4 pb-24 pt-12`}>
        <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2.5">
          {[
            { href: '/menus-prices', label: 'Full menu and prices' },
            { href: '/coupons', label: 'Deals we confirmed' },
            { href: '/rewards', label: 'What Rewards points are worth' },
            { href: '/posts/how-to-save-money-on-pizza-delivery', label: 'Cutting a family order' },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`inline-block ${EDGE} bg-white px-4 py-2 text-[14px] font-semibold ${BODY} transition hover:border-brand hover:text-brand-dark`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </MontserratScope>
  );
}
