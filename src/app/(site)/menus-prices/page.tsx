import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import MenuItemCard from '@/components/MenuItemCard';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import PriceTag from '@/components/PriceTag';
import {
  BAND,
  BODY,
  CtaBand,
  EDGE,
  FaqList,
  GRAY,
  Byline,
  INK,
  LINK,
  MUTED,
  MontserratScope,
  NotChecked,
  SectionHead,
  SourceTable,
  WHITE,
  usd,
} from '@/components/menu-pages/ui';
import { generatePageSEO } from '@/lib/seo-config';
import { breadcrumbSchema, collectionPageSchema, faqSchema } from '@/lib/seo/schema';
import verified from '../../../../data/verified-prices-2026-10-25.json';
import { getAllMenuItems, getMenuCategories, getMenuItem } from '@/lib/content';
import { BRAND, PRICE_SOURCE } from '@/lib/site-config';
import { checkedDate } from '@/lib/price-source';
import { PAGE_DATES } from '@/lib/page-dates';

/** Day this page's content last really changed. Update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/menus-prices'];

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'Menu & Prices', path: '/menus-prices' },
];

/* ── The store check: every price the carryout cart showed ──────────────── */
type Checked = { section: string; name: string; size?: string; price: number; calories?: string };
const CHECKED = verified.items as Checked[];
const N_CHECKED = CHECKED.length;
const SECTIONS = [...new Set(CHECKED.map((i) => i.section))];
const sectionLabel = (s: string) => (s === 'Pizza' ? 'Pizza (cheese)' : s);

const find = (name: string) => CHECKED.find((i) => i.name === name);
const LARGE = find('Large (14") Hand Tossed Pizza (cheese)');
const SPECIALTY = CHECKED.filter((i) => i.section === 'Specialty Pizza');
const SPECIALTY_PRICES = new Set(SPECIALTY.map((i) => i.price));
const FOOD = CHECKED.filter((i) => i.section !== 'Extras');
const CHEAPEST_FOOD = [...FOOD].sort((a, b) => a.price - b.price)[0];
const UNDER_10 = FOOD.filter((i) => i.price < 10).length;

/* ── Price tiers: how few prices cover the whole menu ───────────────────── */
const TIERS = [...new Set(CHECKED.map((i) => i.price))]
  .sort((a, b) => a - b)
  .map((price) => {
    const items = CHECKED.filter((i) => i.price === price);
    return { price, count: items.length, sections: [...new Set(items.map((i) => i.section))] };
  });
const BIGGEST_TIER = [...TIERS].sort((a, b) => b.count - a.count)[0];

/* ── Food per dollar: whole-item calories from the cart, per dollar ─────── */
const kcal = (c?: string) => Number((c ?? '').match(/^\d+/)?.[0] ?? 0);
const FOOD_PER_DOLLAR = [
  { name: 'ExtravaganZZa (large)', from: 'ExtravaganZZa', times: 8, note: '8 slices' },
  { name: 'Large cheese pizza', from: 'Large (14") Hand Tossed Pizza (cheese)', times: 8, note: '8 slices' },
  { name: '16 Cinnamon Bread Bites', from: '16-Piece Cinnamon Bread Bites (with icing)', times: 4, note: 'without the icing' },
  { name: '16 Parmesan Bread Bites', from: '16-Piece Parmesan Bread Bites', times: 4, note: '16 pieces' },
  { name: 'Lava Cake Flight', from: 'Build Your Own Lava Cake Flight (3 cakes)', times: 3, note: '3 cakes' },
  { name: '5-Cheese Mac & Cheese', from: '5-Cheese Mac & Cheese', times: 1, note: 'one dish' },
  { name: 'Italian Sandwich', from: 'Italian Sandwich', times: 2, note: 'whole sandwich' },
  { name: 'Chicken Alfredo Pasta', from: 'Chicken Alfredo Pasta', times: 1, note: 'one dish' },
  { name: '8 Plain Wings', from: '8-piece Plain Wings', times: 2, note: '8 wings' },
]
  .map((r) => {
    const c = find(r.from);
    if (!c) return null;
    const total = kcal(c.calories) * r.times;
    return { ...r, price: c.price, total, perDollar: Math.round(total / c.price) };
  })
  .filter((r): r is NonNullable<typeof r> => Boolean(r && r.total))
  .sort((a, b) => b.perDollar - a.perDollar);
const PIZZA_PD = FOOD_PER_DOLLAR.find((r) => r.name === 'Large cheese pizza')?.perDollar ?? 0;
const WINGS_PD = FOOD_PER_DOLLAR.find((r) => r.name === '8 Plain Wings')?.perDollar ?? 1;

/* ── Size ladder: price per square inch of a cheese pizza ───────────────── */
const DIAM: Record<string, number> = { Small: 10, Medium: 12, Large: 14, 'Extra Large': 16 };
const CHEESE = getMenuItem('classic-cheese-pizza');
const LADDER = (CHEESE?.sizes ?? [])
  .filter((s) => DIAM[s.name])
  .map((s) => {
    const area = Math.PI * (DIAM[s.name] / 2) ** 2;
    return { size: s.name, inches: DIAM[s.name], area, price: s.price, verified: s.verified, cents: (s.price / area) * 100 };
  });
const BEST_SIZE = [...LADDER].sort((a, b) => a.cents - b.cents)[0];
const WORST_SIZE = [...LADDER].sort((a, b) => b.cents - a.cents)[0];

/* ── A short buying note per menu section ───────────────────────────────── */
const SECTION_NOTE: Record<string, string> = {
  'Specialty Pizza':
    'Every large specialty pizza we checked cost $19.99, whether it carried four toppings or nine, so the most loaded ones give the most for the money. They are not part of the $7.99 carryout deal, which covers a 1-topping pizza.',
  'Build Your Own':
    'A large hand-tossed cheese pizza was $13.99 in our check. With one or two toppings, build your own. With four or more, a $19.99 specialty pizza usually costs less. Hand tossed stops at large, and Handmade Pan comes as a 12-inch medium only.',
  Sides:
    'Sixteen Bread Bites for $5.99 cover about four people alongside pizza. Stuffed Cheesy Bread is $8.49 and is the better side to put in a $6.99 Mix & Match slot.',
  Chicken:
    'The dearest way to feed a group: eight wings were $10.99, and part of what you pay for is bone. Loaded Chicken gives eight boneless pieces for $8.99.',
  'Pasta & Sandwiches':
    'One adult portion each: pasta $8.49 and sandwiches $8.99, whichever filling you pick. As Mix & Match items at $6.99 they save $1.50 to $2.00 each.',
  Desserts:
    'Sixteen Cinnamon Bread Bites ($5.99) stretch further across a group than the three-cake Lava Cake Flight ($9.99). Lava cakes travel badly, so collect them if you can.',
  Drinks:
    'The easiest line to cut. A 2-liter was $4.49 and a 20-ounce bottle $3.49, well above supermarket prices, so buying drinks elsewhere trims a family order without anyone eating less.',
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const FAQS = [
  {
    question: `How much is a large pizza at ${BRAND.name}?`,
    answer: `A large hand-tossed cheese pizza was ${LARGE ? usd(LARGE.price) : '$13.99'} at the Columbus, Ohio store we checked on ${checkedDate}, before tax. Every large specialty pizza was ${usd([...SPECIALTY_PRICES][0] ?? 19.99)}. Your store sets its own prices, so yours may differ.`,
  },
  {
    question: `What is the cheapest thing on the ${BRAND.name} menu?`,
    answer: `Leaving out sauces and extras at $0.99, the cheapest item we checked was ${CHEAPEST_FOOD.name.replace(/^20oz /, 'a 20 oz ')} at ${usd(CHEAPEST_FOOD.price)}. The cheapest food was 16 Bread Bites at $5.99. ${UNDER_10} of the ${FOOD.length} food and drink items we checked cost under $10.`,
  },
  {
    question: `Are all ${BRAND.name} specialty pizzas the same price?`,
    answer: `At the store we checked, yes: all ${SPECIALTY.length} large specialty pizzas cost ${usd([...SPECIALTY_PRICES][0] ?? 19.99)}, from Pacific Veggie to ExtravaganZZa. Calories per slice ran from 310 to 410, so the price does not follow the toppings.`,
  },
  {
    question: 'Which pizza size is the best value?',
    answer: BEST_SIZE
      ? `The ${BEST_SIZE.size.toLowerCase()} at ${BEST_SIZE.cents.toFixed(1)}¢ per square inch, against ${WORST_SIZE.cents.toFixed(1)}¢ for a ${WORST_SIZE.size.toLowerCase()}. Bigger pizzas cost less per bite, because the price goes up more slowly than the area.`
      : 'The largest size costs least per square inch, because price rises more slowly than area.',
  },
  {
    question: 'What gives the most food for the money?',
    answer: `Pizza. By the calories the cart lists, a large cheese pizza gives about ${PIZZA_PD} calories per dollar and 8 plain wings about ${WINGS_PD}, so pizza is roughly ${Math.round(PIZZA_PD / WINGS_PD)} times as much food for the money.`,
  },
  {
    question: 'Are these prices before tax?',
    answer: 'Yes. They are the carryout prices the cart showed before tax, delivery fee and tip. Delivery orders can cost more, because the best deals are carryout only.',
  },
  {
    question: 'How often are these prices checked?',
    answer: `The prices marked checked come from one store check on ${checkedDate}. Prices marked est. are our estimates for sizes we have not checked. We update the page when we check again and change its date.`,
  },
  {
    question: 'Do the calories include toppings?',
    answer: 'The calories are as the cart prints them, with its serving size: per slice of a large for pizzas, per four pieces for wings and bread bites, per dish for pasta. Build-your-own figures are before toppings.',
  },
];

export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Menu Prices (${PAGE_UPDATED.slice(0, 4)})`,
  description: `${N_CHECKED} ${BRAND.name} menu prices checked at a real store: large cheese pizza ${LARGE ? usd(LARGE.price) : '$13.99'}, every specialty pizza $19.99, sides from $5.99, with calories.`,
  path: '/menus-prices',
  image: '/images/menus-prices-hero.jpg',
  imageAlt: 'An overhead spread of pizzas, wings, bread and dessert on a wooden table',
  keywords: [
    'dominos menu prices',
    'dominos menu with prices',
    'dominos pizza prices',
    'dominos large pizza price',
    'dominos specialty pizza price',
    'dominos prices 2026',
  ],
});

const TH = 'px-4 py-3 font-bold';
const THR = 'px-4 py-3 text-right font-bold';

export default function MenuIndexPage() {
  const items = getAllMenuItems();
  const categories = getMenuCategories();

  return (
    <MontserratScope className="-mb-20">
      <JsonLd
        data={[
          breadcrumbSchema(CRUMBS),
          faqSchema(FAQS),
          collectionPageSchema({
            name: `${BRAND.name} menu prices`,
            description: `Prices for ${items.length} menu items, with ${N_CHECKED} prices checked at a real store.`,
            path: '/menus-prices',
            items: items.map((i) => ({ name: i.title, path: `/menus-prices/${i.slug}` })),
          }),
        ]}
      />
      <div className={GRAY}>
        <div className="mx-auto max-w-5xl px-4">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
      </div>

      <header className="relative overflow-hidden">
        <Image src="/images/menus-prices-hero.jpg" alt="An overhead spread of pizzas, wings, bread and dessert on a wooden table" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy-dark/90 to-navy-dark/40" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 text-white sm:py-20">
          <p className="inline-block bg-brand px-3 py-1 text-[12px] font-extrabold uppercase tracking-[0.12em]">
            {N_CHECKED} prices checked in store
          </p>
          <h1 className="mt-5 max-w-2xl font-heading text-[2.3rem] font-extrabold uppercase leading-[1.05] sm:text-[3.3rem]">
            {BRAND.name} menu prices
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/90">
            Copied from the carryout cart of a real {BRAND.name} store, with the calories it lists, and worked through to
            show which sizes and items give the most for your money.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {[
              { v: LARGE ? usd(LARGE.price) : '', l: 'large cheese' },
              { v: usd([...SPECIALTY_PRICES][0] ?? 19.99), l: 'any large specialty' },
              { v: '$5.99', l: '16 Bread Bites' },
            ].map((c) => (
              <li key={c.l} className="border border-white/30 bg-white/10 px-4 py-2.5">
                <span className="block font-heading text-[1.4rem] font-extrabold leading-none">{c.v}</span>
                <span className="mt-1 block text-[12px] uppercase tracking-[0.08em] text-white/85">{c.l}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-white/85">
            <Byline updated={PAGE_UPDATED} light />
          </div>
        </div>
      </header>

      {/* ── Short answer ───────────────────────────────────────────────── */}
      <section aria-labelledby="answer" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="answer"
          title="The prices most people want"
          sub={`From ${PRICE_SOURCE.store}, checked on ${checkedDate}, before tax.`}
        />
        <div className={`mx-auto mt-10 max-w-5xl ${EDGE} ${GRAY} p-6 sm:p-8`}>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">The menu board</p>
          <ul className="mt-4 grid gap-x-12 gap-y-3 sm:grid-cols-2">
            {[
              { item: 'Large hand-tossed cheese pizza', price: LARGE ? usd(LARGE.price) : '' },
              { item: `Any of ${SPECIALTY.length} large specialty pizzas`, price: usd([...SPECIALTY_PRICES][0] ?? 19.99) },
              { item: '8 wings, any flavor', price: '$10.99' },
              { item: 'Oven-baked sandwich', price: '$8.99' },
              { item: 'Pasta or mac and cheese', price: '$8.49' },
              { item: 'Stuffed Cheesy Bread', price: '$8.49' },
              { item: '16 Bread Bites', price: '$5.99' },
              { item: '2-liter soda', price: '$4.49' },
            ].map((r) => (
              <li key={r.item} className="flex items-baseline gap-2 text-[15.5px]">
                <span className={`font-semibold ${INK}`}>{r.item}</span>
                <span aria-hidden="true" className="flex-1 border-b-2 border-dotted border-[#D1D5DB]" />
                <span className="font-heading font-extrabold text-brand">{r.price}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          {UNDER_10} of the {FOOD.length} food and drink items we checked cost under $10. Most {BRAND.name} stores are
          franchises that set their own prices, so treat these as one store’s menu and confirm yours at checkout.
        </p>
      </section>

      {/* ── Every price checked ────────────────────────────────────────── */}
      <section aria-labelledby="checked" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="checked"
          title={`All ${N_CHECKED} prices we checked`}
          sub="Exactly what the carryout cart showed, one of each item, with the calories and serving it printed."
        />
        <div className={`relative mx-auto mt-10 max-w-5xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[36rem] text-left text-[14.5px]">
            <caption className="sr-only">
              {BRAND.name} prices checked at {PRICE_SOURCE.store} on {checkedDate}
            </caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Item</th>
                <th scope="col" className={TH}>Calories (as listed)</th>
                <th scope="col" className={THR}>Price</th>
              </tr>
            </thead>
            {SECTIONS.map((sec) => (
              <tbody key={sec} className={`divide-y divide-[#E5E7EB] ${BODY}`}>
                <tr className="bg-[#F9FAFB]">
                  <th colSpan={3} scope="colgroup" className={`px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] ${INK}`}>
                    {sectionLabel(sec)}
                  </th>
                </tr>
                {CHECKED.filter((i) => i.section === sec).map((i) => (
                  <tr key={i.name} className="border-t border-[#E5E7EB]">
                    <th scope="row" className={`px-4 py-2.5 font-semibold ${INK}`}>
                      {i.name}
                      {i.size ? <span className={`ml-1.5 text-[12.5px] font-medium ${MUTED}`}>{i.size}</span> : null}
                    </th>
                    <td className={`px-4 py-2.5 text-[13.5px] ${MUTED}`}>{i.calories || 'Not listed'}</td>
                    <td className="px-4 py-2.5 text-right font-extrabold text-brand">
                      <PriceTag price={i.price} verified />
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <p className={`mx-auto mt-5 max-w-5xl text-[14px] leading-relaxed ${MUTED}`}>
          Method: {verified.method}. Nothing in this table is estimated.
        </p>
      </section>

      {/* ── Price tiers ────────────────────────────────────────────────── */}
      <section aria-labelledby="tiers" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="tiers"
          title={`${TIERS.length} prices for ${N_CHECKED} items`}
          sub="The menu is priced in tiers. Most items share a price with several others."
        />
        <ul className="mx-auto mt-10 max-w-4xl space-y-2.5">
          {TIERS.map((t) => (
            <li key={t.price} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 sm:grid-cols-[5rem_1fr_15rem_2.5rem]">
              <span className={`text-right font-heading text-[16px] font-extrabold tabular-nums ${INK}`}>{usd(t.price)}</span>
              <span className="h-5 bg-[#E5E7EB]" aria-hidden="true">
                <span className="block h-full bg-navy" style={{ width: `${(t.count / BIGGEST_TIER.count) * 100}%` }} />
              </span>
              <span className={`hidden text-[13px] sm:block ${MUTED}`}>{t.sections.map(sectionLabel).join(', ')}</span>
              <span className="text-right font-bold tabular-nums text-brand">{t.count}</span>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          The busiest tier is {usd(BIGGEST_TIER.price)}, shared by {BIGGEST_TIER.count} items. Inside a tier the price
          does not change with what you pick, so choose the one you want most. Every wing flavor costs the same, every
          sandwich costs the same and every large specialty pizza costs the same.
        </p>
      </section>

      {/* ── Size ladder ────────────────────────────────────────────────── */}
      <section aria-labelledby="sizes" className={`${GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="sizes"
          title="Which pizza size is the best value"
          sub="A cheese pizza priced by the square inch. A 16-inch pizza has more than twice the area of a 10-inch one."
        />
        <div className={`relative mx-auto mt-10 max-w-4xl overflow-x-auto ${EDGE} ${WHITE}`}>
          <table className="w-full min-w-[32rem] text-left text-[14.5px]">
            <caption className="sr-only">Cheese pizza price per square inch by size</caption>
            <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
              <tr>
                <th scope="col" className={TH}>Size</th>
                <th scope="col" className={THR}>Area</th>
                <th scope="col" className={THR}>Price</th>
                <th scope="col" className={THR}>Per sq in</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {LADDER.map((r) => (
                <tr key={r.size} className={r === BEST_SIZE ? 'bg-navy-soft' : ''}>
                  <th scope="row" className={`px-4 py-3 font-bold ${INK}`}>
                    {r.size} <span className={`font-medium ${MUTED}`}>{r.inches}″</span>
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">{Math.round(r.area)} sq in</td>
                  <td className="px-4 py-3 text-right">
                    <PriceTag price={r.price} verified={r.verified} />
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold tabular-nums text-brand">{r.cents.toFixed(1)}¢</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          The price per square inch falls at every step up. Only the large was checked at the store; the other sizes are
          our estimates, marked est. More in our{' '}
          <Link href="/posts/large-vs-medium-pizza-value" className={LINK}>
            large or medium guide
          </Link>
          .
        </p>
      </section>

      {/* ── Food per dollar ────────────────────────────────────────────── */}
      <section aria-labelledby="food" className={`${WHITE} ${BAND}`}>
        <SectionHead
          align="left"
          id="food"
          title="Most food for your money"
          sub="Calories per dollar, using the whole item and the calories the cart lists. Not a health measure, just how much food a dollar buys."
        />
        <ul className="mx-auto mt-10 max-w-4xl space-y-3">
          {FOOD_PER_DOLLAR.map((r, i) => (
            <li key={r.name} className={`${EDGE} ${i === 0 ? GRAY : WHITE} px-4 py-3`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[14.5px]">
                  <span className={`font-bold ${INK}`}>{r.name}</span>
                  <span className={MUTED}>
                    {' '}
                    · {usd(r.price)} · {r.total.toLocaleString('en-US')} cal, {r.note}
                  </span>
                </p>
                <p className="shrink-0 text-[14.5px] font-extrabold tabular-nums text-brand">{r.perDollar} cal/$</p>
              </div>
              <div className="mt-2 h-2.5 bg-[#E5E7EB]" aria-hidden="true">
                <div className="h-full bg-navy" style={{ width: `${(r.perDollar / FOOD_PER_DOLLAR[0].perDollar) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className={`mx-auto mt-6 max-w-5xl text-[15.5px] leading-[1.75] ${BODY}`}>
          Pizza and bread give the most food per dollar. Wings give the least: a large cheese pizza is about{' '}
          {Math.round(PIZZA_PD / WINGS_PD)} times as much food for the money as 8 wings. If you are feeding a group on a
          budget, spend on pizza and keep wings as a small side.
        </p>
      </section>

      {/* ── The menu, section by section ───────────────────────────────── */}
      <nav aria-label="Menu sections" className={`${GRAY} border-b border-[#E5E7EB] px-4 pb-4 pt-12`}>
        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <li key={cat}>
              <a
                href={`#${slugify(cat)}`}
                className={`inline-block ${EDGE} ${WHITE} px-4 py-2 text-[13px] font-bold uppercase tracking-[0.06em] ${INK} transition-colors hover:bg-navy hover:text-white`}
              >
                {cat}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {categories.map((cat, ci) => {
        const inCat = items.filter((i) => i.category === cat);
        const id = slugify(cat);
        return (
          <section key={cat} id={id} aria-labelledby={`${id}-h`} className={`${ci % 2 ? WHITE : GRAY} ${BAND} scroll-mt-28`}>
            <SectionHead align="left" id={`${id}-h`} title={`${BRAND.name} ${cat.toLowerCase()} prices`} sub={SECTION_NOTE[cat]} />
            <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {inCat.map((item) => (
                <MenuItemCard key={item.id} item={item} flat />
              ))}
            </div>
          </section>
        );
      })}

      <AdSlot slotId="menu-index" className="bg-[#F9FAFB] py-4" />

      {/* ── Sources ────────────────────────────────────────────────────── */}
      <section aria-labelledby="sources" className={`${categories.length % 2 ? WHITE : GRAY} ${BAND}`}>
        <SectionHead
          align="left"
          id="sources"
          title="Where these prices come from"
          sub="One store, one check, every price labelled."
        />
        <SourceTable
          rows={[
            { figure: 'Prices copied from the cart', value: String(N_CHECKED), source: 'Checked' },
            { figure: 'Store', value: 'Columbus, OH', source: 'Checked' },
            { figure: 'Large cheese pizza', value: LARGE ? usd(LARGE.price) : '', source: 'Checked' },
            { figure: 'Large specialty pizzas', value: usd([...SPECIALTY_PRICES][0] ?? 19.99), source: 'Checked' },
            { figure: 'Small, medium and XL pizzas', value: 'From the menu data', source: 'Estimate' },
            { figure: 'Pizza diameters', value: '10, 12, 14, 16 in', source: 'Published' },
          ]}
        />
        <p className={`mx-auto mt-5 max-w-3xl text-[14px] leading-relaxed ${MUTED}`}>
          Checked: {PRICE_SOURCE.store}, {checkedDate}. {verified.method}. Prices marked est. on the item pages are our
          estimates for sizes the cart did not price.
        </p>
        <div className="mx-auto mt-10 max-w-3xl">
          <h3 className={`text-[16px] font-extrabold uppercase tracking-[0.03em] ${INK}`}>What we have not checked yet</h3>
          <NotChecked
            items={[
              'Small, medium and extra large cheese pizzas, and specialty pizzas in sizes other than large.',
              'The price of one extra topping, which needs a 1-topping large in the cart.',
              'Plain Crunchy Thin, Handmade Pan, Parmesan Stuffed and Gluten Free crusts.',
              'Boneless Chicken, which the cart did not price.',
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" title="Menu price questions" faqs={FAQS} tone={categories.length % 2 ? 'gray' : 'white'} />
      <CtaBand />
    </MontserratScope>
  );
}
