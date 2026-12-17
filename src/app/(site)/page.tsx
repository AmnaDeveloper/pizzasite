import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Calculator, Car, Clock3, ExternalLink, Gift, HandCoins, Layers, Maximize2, MessageSquareWarning, ReceiptText, ShieldCheck, Star, Tag, Truck, Utensils } from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import MenuGuideSection from '@/components/MenuGuideSection';
import SectionHeading from '@/components/SectionHeading';
import PostCard from '@/components/PostCard';
import LastUpdated from '@/components/LastUpdated';
import AdSlot from '@/components/AdSlot';
import JsonLd from '@/components/JsonLd';
import { MontserratScope } from '@/components/menu-pages/ui';
import { REWARD_PER_ORDER, REWARD_VALUE_EST } from '@/components/menu-pages/extras';
import SizeValueChart, { sizeValueRows } from '@/components/SizeValueChart';
import { generatePageSEO } from '@/lib/seo-config';
import { faqSchema, priceListSchema } from '@/lib/seo/schema';
import PriceNote from '@/components/PriceNote';
import PriceTag from '@/components/PriceTag';
import MenuPriceTable from '@/components/MenuPriceTable';
import {
  getAllPosts,
  getCategoryPriceRanges,
  getFeaturedPosts,
  getHeadlinePrices,
  getMenuByCategory,
  getMenuCategories,
  getMenuItem,
  getPopularMenuItems,
  menuItems,
  posts,
} from '@/lib/content';
import type { MenuCategory } from '@/data/types';
import { authors } from '@/data/authors';
import { coupons } from '@/data/coupons';
import { BRAND, CURRENCY_SYMBOL } from '@/lib/site-config';
import { monthYearOf } from '@/lib/utils/date';
import { PAGE_DATES } from '@/lib/page-dates';
import { N as HOURS_N, STATE_COUNT as HOURS_STATES, clock, dayStats } from '@/lib/store-hours';
import verifiedPrices from '../../../data/verified-prices-2026-10-25.json';
import { priceSourceSentence, PRICE_ADJ, checkedDate } from '@/lib/price-source';

/** Day this page's content last really changed — update it with the content. */
const PAGE_UPDATED = PAGE_DATES['/'];

const money = (n: number) => `${CURRENCY_SYMBOL}${n.toFixed(2)}`;

/*
 * The size-value numbers are computed once here so the section, the FAQ and
 * the "pay less" steps all quote the same figures. The cheese pizza is used
 * because its large is a checked price (the other sizes are estimates).
 */
const VALUE_ITEM = getMenuItem('classic-cheese-pizza');
const VALUE_ROWS = VALUE_ITEM ? sizeValueRows(VALUE_ITEM) : [];
const smallRow = VALUE_ROWS.find((r) => r.size === 'Small');
const largeRow = VALUE_ROWS.find((r) => r.size === 'Large');
const xlRow = VALUE_ROWS.find((r) => r.size === 'Extra Large');
const mediumRow = VALUE_ROWS.find((r) => r.size === 'Medium');
const SMALL_TO_XL_SAVING =
  smallRow && xlRow ? Math.round((1 - xlRow.centsPerSqIn / smallRow.centsPerSqIn) * 100) : 0;
const MEDIUM_TO_LARGE_MORE_FOOD =
  mediumRow && largeRow ? Math.round((largeRow.area / mediumRow.area - 1) * 100) : 0;

/*
 * Crusts and the sizes each one is sold in, read from the menu data. The
 * extra large is priced on New York Style (the cheese pizza's 16-inch row).
 */
const DIAMETERS: Record<string, number> = { Small: 10, Medium: 12, Large: 14, 'Extra Large': 16 };
const HAND = getMenuItem('hand-tossed-build-your-own');
const THIN = getMenuItem('thin-crust-build-your-own');
const PAN = getMenuItem('pan-pizza-build-your-own');
const NY_XL = VALUE_ITEM?.sizes.find((x) => x.name === 'Extra Large');
const sizeList = (names: string[]) =>
  names.map((n) => `${DIAMETERS[n]}″ ${n.toLowerCase()}`).join(', ');
const cheapest = (sizes: { name: string; price: number; verified?: boolean }[]) =>
  sizes.reduce((a, b) => (b.price < a.price ? b : a));
const CRUSTS = [
  HAND && {
    name: 'Hand Tossed',
    href: `/menus-prices/${HAND.slug}`,
    sizes: sizeList(HAND.sizes.map((x) => x.name)),
    from: cheapest(HAND.sizes),
    cal: `${HAND.calories} cal`,
    calNote: 'slice of a large',
    body: 'The default crust, and the only one in our price list sold in small, medium and large, so it gives you the most room to size up.',
  },
  THIN && {
    name: 'Crunchy Thin',
    href: `/menus-prices/${THIN.slug}`,
    sizes: sizeList(THIN.sizes.map((x) => x.name)),
    from: cheapest(THIN.sizes),
    cal: `${THIN.calories} cal`,
    calNote: 'slice of a large',
    body: 'Cracker-thin and cut in squares. The lightest slice on the pizza menu, at the same large price as Hand Tossed by our numbers.',
  },
  PAN && {
    name: 'Handmade Pan',
    href: `/menus-prices/${PAN.slug}`,
    sizes: sizeList(PAN.sizes.map((x) => x.name)),
    from: cheapest(PAN.sizes),
    cal: `${PAN.calories} cal`,
    calNote: 'slice of a medium',
    body: 'A thick crust baked in a pan. Sold as a medium only, so when you need more food the answer is a second pizza, not a bigger one.',
  },
  NY_XL && VALUE_ITEM && {
    name: 'New York Style',
    href: `/menus-prices/${VALUE_ITEM.slug}`,
    sizes: sizeList(['Extra Large']),
    from: NY_XL,
    cal: null,
    calNote: '',
    body: 'Thin, wide, foldable slices. Our extra large prices are for this crust, and it is the best value per square inch.',
  },
].filter((c): c is NonNullable<typeof c> => Boolean(c));
const THIN_LARGE = THIN?.sizes.find((x) => x.name === 'Large');
const HAND_MEDIUM = HAND?.sizes.find((x) => x.name === 'Medium');
const PAN_MEDIUM = PAN?.sizes.find((x) => x.name === 'Medium');

/*
 * Headline findings from the research pages, worked out from the same data
 * those pages use, so the homepage never quotes a figure they do not.
 */
const LARGE_CHEESE = VALUE_ITEM?.sizes.find((x) => x.name === 'Large');
const LARGE_P = LARGE_CHEESE?.price ?? 13.99;
const CARRYOUT = 7.99;
const DELIVERY_EXTRA = LARGE_P + 5.99 + 3 - CARRYOUT; // mid fee $5.99, $3 tip; see /delivery-near-me
const MORE_PIZZA_PCT = Math.round((LARGE_P / CARRYOUT - 1) * 100); // same 14-inch pizza, deal vs menu
const BITES = getMenuItem('bread-bites')?.sizes.find((x) => x.name === 'Parmesan');
const BEST_POINT_CENTS = BITES ? Math.round((BITES.price / 20) * 100) : 30;
const CHECKED_COUNT = verifiedPrices.items.length;
const SAT = dayStats('saturday');
const MON = dayStats('monday');
const WINGS = getMenuItem('chicken-wings')?.sizes[0];
const FOOD_X = WINGS ? Math.round((2320 / LARGE_P) / (500 / WINGS.price)) : 4; // cart calories: 290 x 8 slices, 250 per 4 wings

const RESEARCH = [
  {
    icon: Clock3,
    value: clock(SAT.close),
    title: 'Typical Saturday close',
    body: `From the posted hours of ${HOURS_N} stores in ${HOURS_STATES} states. Weeknights close at ${clock(MON.close)}.`,
    href: '/hours',
    link: 'Store hours, day by day',
  },
  {
    icon: Truck,
    value: `+${money(DELIVERY_EXTRA)}`,
    title: 'To have one large pizza delivered',
    body: 'Menu price instead of the $7.99 carryout deal, plus a mid-range fee and a $3 tip.',
    href: '/delivery-near-me',
    link: 'What delivery really costs',
  },
  {
    icon: Tag,
    value: `${MORE_PIZZA_PCT}%`,
    title: 'More pizza per dollar on carryout',
    body: `The same 14-inch large for $7.99 on the carryout deal, against ${money(LARGE_P)} on the menu.`,
    href: '/coupons',
    link: 'Every deal, worked out',
  },
  {
    icon: Gift,
    value: `${BEST_POINT_CENTS}¢`,
    title: 'Best value per Rewards point',
    body: `16 Bread Bites for 20 points. The free medium pizza works out at about ${Math.round((REWARD_VALUE_EST / 60) * 100)}¢ a point by our estimate.`,
    href: '/rewards',
    link: 'Every reward, priced',
  },
  {
    icon: ReceiptText,
    value: String(CHECKED_COUNT),
    title: 'Prices copied from a real cart',
    body: `One Columbus, Ohio store on ${checkedDate}, with the calories the cart lists.`,
    href: '/menus-prices',
    link: 'All the checked prices',
  },
  {
    icon: Utensils,
    value: `${FOOD_X}x`,
    title: 'More food per dollar: pizza vs wings',
    body: 'By the calories in the cart, a large cheese pizza is about four times the food per dollar of 8 wings.',
    href: '/menus-prices#food',
    link: 'Most food for your money',
  },
];

/** Outside sources the site relies on, linked so readers can check them. */
const EXTERNAL_SOURCES = [
  { href: 'https://www.dominos.com', label: 'Domino’s official site', note: 'Where every order and live price is.' },
  {
    href: 'https://cache.dominos.com/olo/6_164_0/assets/build/market/US/_en/pdf/DominosNutritionGuide.pdf',
    label: 'Domino’s Nutrition Guide (PDF)',
    note: 'Calories by crust, size and topping.',
  },
  { href: 'https://pizza.dominos.com/', label: 'Domino’s store pages', note: 'Posted hours we sampled.' },
  { href: 'https://media.dominos.com/', label: 'Domino’s newsroom', note: 'Launch dates and official announcements.' },
  {
    href: 'https://www.fool.com/earnings/call-transcripts/2026/02/23/dominos-dpz-q4-2025-earnings-call-transcript/',
    label: 'Q4 2025 earnings call',
    note: 'Store count and the delivery and carryout split.',
  },
];

/**
 * FAQ set is written against the questions people actually type, not against
 * what is convenient to answer. Each one is also emitted as FAQPage structured
 * data, so the wording has to stand on its own out of context.
 */
const HOME_FAQS = [
  {
    question: `How much is a large pizza at ${BRAND.name}?`,
    answer:
      'A large (14-inch) hand-tossed cheese pizza was $13.99, and every large specialty pizza $19.99, at the Columbus, Ohio store we checked on October 25, 2026, before tax. A flat-rate carryout deal, where a store runs one, can bring a large 1-topping pizza down to about $7.99, which is why the offer you order under matters more than the item you choose. Franchise stores set their own prices, so confirm the total at checkout.',
  },
  {
    question: `What is the cheapest way to order ${BRAND.name}?`,
    answer:
      'Collect it yourself. Carryout removes the delivery fee and the tip, and it unlocks flat-rate offers that do not exist in delivery mode. Together that is about $13 to $19 on a large 1-topping pizza, depending on your store’s fee and your tip. The next biggest saving is ordering from a bundle rather than the standard menu, then leaving out the drinks: a 2-liter was $4.49.',
  },
  {
    question: `Which ${BRAND.name} pizza size is the best value?`,
    answer:
      smallRow && xlRow && largeRow
        ? `The extra large. Using our cheese pizza prices (the large checked, the other sizes estimated), a 10-inch small works out at about ${smallRow.centsPerSqIn.toFixed(1)} cents per square inch, a 14-inch large at ${largeRow.centsPerSqIn.toFixed(1)} cents and a 16-inch extra large at ${xlRow.centsPerSqIn.toFixed(1)} cents, roughly ${SMALL_TO_XL_SAVING}% cheaper per bite than the small. The extra large comes only in the thin, foldable New York Style crust. Every step up the size ladder lowers the unit cost, so size up before adding a second pizza.`
        : 'The biggest size you will actually finish. Every step up the size ladder lowers the price per square inch, so size up before adding a second pizza.',
  },
  {
    question: `What sizes does ${BRAND.name} pizza come in?`,
    answer:
      'Four: a 10-inch small, 12-inch medium, 14-inch large and 16-inch extra large. Not every crust comes in every size. Hand Tossed is sold from small to large, Crunchy Thin in medium and large on our price list (the nutrition guide adds a small), and Handmade Pan in medium only. We price the extra large on New York Style; the nutrition guide also lists a 16-inch Hand Tossed, so check your store’s builder for which crusts it offers in that size.',
  },
  {
    question: `Which ${BRAND.name} crust has the fewest calories?`,
    answer:
      THIN && HAND && PAN
        ? `Crunchy Thin. A slice of a large thin crust cheese pizza is about ${THIN.calories} calories, against ${HAND.calories} for Hand Tossed. Handmade Pan is ${PAN.calories} calories a slice, but that is a slice of a medium, the only size it comes in.`
        : 'Crunchy Thin, by a clear margin over Hand Tossed at the same size.',
  },
  {
    question: `Are ${BRAND.name} prices the same at every location?`,
    answer:
      'No. Most stores are run by independent franchisees who set their own menu prices, hours, delivery zones and promotional participation. Two stores a few miles apart can charge different amounts for the same pizza and show different deals. That is why every price on this site is labeled either as checked at one named store or as an estimate.',
  },
  {
    question: 'Is carryout actually cheaper than delivery?',
    answer:
      `Yes, and by more than most people expect. The gap is three separate charges pointing the same way: the delivery fee, the tip, and the carryout-only deal price you give up by choosing delivery. On a large 1-topping pizza that adds up to about $13 to $19, and about ${money(DELIVERY_EXTRA)} with a $5.99 fee and a $3 tip. The saving shrinks in percentage terms on a large multi-item order.`,
  },
  {
    question: `Do ${BRAND.name} coupon codes still work?`,
    answer:
      'Most everyday discounts now appear as deal tiles on the store deals page rather than as typed codes. Codes still exist for targeted and email promotions, but codes listed on coupon sites are often expired or tied to another store. The reliable place to look is your own store deals page after entering your address, because franchisees opt into promotions individually.',
  },
  {
    question: `What time does ${BRAND.name} close?`,
    answer: `Most stores close at ${clock(MON.close)} from Sunday to Thursday and at ${clock(SAT.close)} on Friday and Saturday, based on the posted hours of ${HOURS_N} stores we read across ${HOURS_STATES} states. ${SAT.pastMidnight}% stay open past midnight on Saturday. Each store sets its own hours, so check yours before a late order.`,
  },
  {
    question: 'How many people does a large pizza feed?',
    answer:
      'Two to three adults as a meal, or four when there are sides on the table. A large is cut into eight slices, and the planning number that holds up is three slices per adult when pizza is the whole meal and two when it is not.',
  },
  {
    question: `Is this the official ${BRAND.name} website?`,
    answer: `No. We are an independent guide with no affiliation to ${BRAND.name}. We do not take orders, we cannot access your account, and we are not able to resolve problems with an order. For anything transactional you need the official site or app.`,
  },
  {
    question: 'Where do your prices come from?',
    answer:
      priceSourceSentence(),
  },
  {
    question: 'How often is the site updated?',
    answer:
      'Every page shows the date its content last changed. Checked prices come from one check of a Columbus, Ohio store’s official online menu on October 25, 2026, and the date shown with them tells you how old they are. Deal structures change less often than the promotions built on top of them, which is why our guides explain the structures rather than chasing individual offers.',
  },
  {
    question: 'Do you make money from this site?',
    answer:
      'Yes, through display advertising. Advertisers have no involvement in what we write, and we do not receive commission on anything you order, which means we have no reason to push you toward a more expensive basket.',
  },
];

/**
 * "Pay less" steps, ordered by how much each one typically saves. Every step
 * links to the guide that works it through in full, so the homepage passes
 * authority down to the articles that rank for the long-tail version.
 */
const SAVING_STEPS = [
  {
    icon: Car,
    title: 'Switch to carryout before you build the order',
    body: 'No delivery fee, no tip, and carryout-only offers that never show in delivery mode.',
    saves: 'Carryout deal: large 1-topping $7.99',
    href: '/posts/carryout-vs-delivery-which-is-cheaper',
    image: '/images/posts/carryout-vs-delivery-which-is-cheaper.jpg',
    imageAlt: "Side by side: a customer collecting a pizza box at a counter, and a pizza handed over at a front door",
    link: 'Carryout vs delivery',
  },
  {
    icon: Layers,
    title: 'Start from a deal tile, not the menu',
    body: 'Build the order inside a deal. Starting from the menu means full price.',
    saves: 'Mix & Match items at $6.99 each',
    href: '/posts/mix-and-match-deal-explained',
    image: '/images/posts/mix-and-match-deal-explained.jpg',
    imageAlt: "Several pizzas, breadsticks, wings and salads spread across a table",
    link: 'The Mix & Match deal explained',
  },
  {
    icon: Maximize2,
    title: 'Size up before you add a second pizza',
    body: `A large is ${MEDIUM_TO_LARGE_MORE_FOOD}% more pizza than a medium, for a little more.`,
    saves:
      mediumRow && largeRow
        ? `+${MEDIUM_TO_LARGE_MORE_FOOD}% pizza for ${money(largeRow.price - mediumRow.price)} more`
        : `+${MEDIUM_TO_LARGE_MORE_FOOD}% more pizza`,
    href: '/posts/large-vs-medium-pizza-value',
    image: '/images/posts/large-vs-medium-pizza-value.jpg',
    imageAlt: "Two pizzas of different sizes side by side on wooden boards",
    link: 'Large vs medium: the math',
  },
  {
    icon: ReceiptText,
    title: 'Drop the drinks and check the fees line',
    body: 'A 2-liter was $4.49 in the cart we checked, and the delivery fee is not a tip.',
    saves: 'No drink markup, no surprise fees',
    href: '/posts/delivery-fee-vs-tip-what-goes-to-driver',
    image: '/images/posts/delivery-fee-vs-tip-what-goes-to-driver.jpg',
    imageAlt: "A delivery driver handing a pizza box to a customer at her front door",
    link: 'Where the delivery fee goes',
  },
  {
    icon: Star,
    title: 'Sign in every time, even for carryout',
    body: 'Points only count on signed-in orders. Six qualifying orders is usually a free pizza.',
    saves: `Worth about ${money(REWARD_PER_ORDER)} an order`,
    href: '/rewards',
    image: '/images/rewards-hero.jpg',
    imageAlt: 'A phone showing a pizza ordering app next to a wrapped pizza box',
    link: 'What points are worth',
  },
];

const JUMP_LINKS = [
  { href: '#prices', label: 'Price list' },
  { href: '#best-value', label: 'Best-value size' },
  { href: '#crusts', label: 'Crusts & sizes' },
  { href: '#menu-guide', label: 'Menu guide' },
  { href: '#pay-less', label: 'How to pay less' },
  { href: '#deals', label: 'Deal types' },
  { href: '#research', label: 'Our research' },
  { href: '#guides', label: 'Guides' },
  { href: '#faq-title', label: 'FAQ' },
];

/*
 * Title and description are kept inside Google's display limits on purpose.
 * The root layout appends " | Slice & Save" to the title, so the string below
 * has to leave room for it — roughly 45 characters is the ceiling.
 */
export const metadata: Metadata = generatePageSEO({
  title: `${BRAND.name} Menu Prices & Coupons (${PAGE_UPDATED.slice(0, 4)})`,
  description:
    `${BRAND.name} menu prices for every pizza size, sides, wings and drinks, plus ` +
    'which deals and sizes actually save you money. Independent guide.',
  path: '/',
  keywords: [
    'dominos menu prices',
    'dominos prices',
    'dominos coupons',
    'dominos deals',
    'how much is a large pizza at dominos',
    'dominos pizza sizes and prices',
    'dominos carryout deal',
    'dominos menu with prices',
    'dominos pizza sizes',
    'dominos crust types',
  ],
});

/**
 * HOMEPAGE STRUCTURE
 *
 *   1. Hero            headline, quick-answer price card, four-fact bar
 *   2. Jump links      on-page navigation (also feeds Google's jump-to links)
 *   3. Prices          key facts, then the two full price tables
 *   4. Best value      price per square inch — the site's own analysis
 *   5. Menu            four cards
 *   6. Pay less        five steps, each linking to its guide
 *   7. Deals           four cards
 *   8. Guides          four cards
 *   9. Method          who prices the menu and how
 *  10. FAQ
 *
 * Sections share one wrapper: the same max width, gutter and vertical padding,
 * and they alternate white and light gray bands so the long page has a rhythm.
 * Headings are centered, uppercase and black; cards are flat with a thin border.
 */
const WHITE_BAND = 'border-t border-[#E5E7EB] bg-white';
const GRAY_BAND = 'border-t border-[#E5E7EB] bg-[#F9FAFB]';
const H3 = 'text-balance text-center font-heading text-[1.25rem] font-extrabold uppercase tracking-[0.02em] text-[#111827] sm:text-[1.45rem]';
const INNER = 'mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24';

export default function HomePage() {
  const popularItems = getPopularMenuItems(4);

  // Featured guides first, topped up with the most recent so the row is full.
  const featured = getFeaturedPosts(4);
  const guides = [
    ...featured,
    ...getAllPosts().filter((p) => !featured.some((f) => f.slug === p.slug)),
  ].slice(0, 4);

  const dealTypes = coupons.slice(0, 4);

  // Price tables — computed from the menu data, never typed by hand.
  const headlinePrices = getHeadlinePrices();
  const ranges = getCategoryPriceRanges();
  const rangeOf = (cats: MenuCategory[]) => {
    const rs = ranges.filter((r) => cats.includes(r.category));
    return rs.length
      ? { low: Math.min(...rs.map((r) => r.low)), high: Math.max(...rs.map((r) => r.high)) }
      : null;
  };
  const keyFacts = [
    { label: 'Pizzas', range: rangeOf(['Specialty Pizza', 'Build Your Own']) },
    { label: 'Sides', range: rangeOf(['Sides']) },
    { label: 'Chicken', range: rangeOf(['Chicken']) },
    { label: 'Pasta & sandwiches', range: rangeOf(['Pasta & Sandwiches']) },
    { label: 'Desserts', range: rangeOf(['Desserts']) },
    { label: 'Drinks', range: rangeOf(['Drinks']) },
  ].filter((f) => f.range);

  // Pizzas share a size ladder; everything else does not. See MenuPriceTable.
  const PIZZA_CATEGORIES: MenuCategory[] = ['Specialty Pizza', 'Build Your Own'];
  const allGroups = getMenuCategories().map((category) => ({
    category,
    items: getMenuByCategory(category),
  }));
  const pizzaGroups = allGroups.filter((g) => PIZZA_CATEGORIES.includes(g.category));
  const otherGroups = allGroups.filter((g) => !PIZZA_CATEGORIES.includes(g.category));

  return (
    <MontserratScope className="-mb-20">
      <JsonLd
        data={[
          faqSchema(HOME_FAQS),
          // Structured data for the visible price tables. Every one of the 20
          // items is rendered on this page, so all 20 belong in the list.
          priceListSchema({
            name: `${BRAND.name} menu prices`,
            items: menuItems.map((item) => ({
              name: item.title,
              price: item.price,
              path: `/menus-prices/${item.slug}`,
            })),
          }),
        ]}
      />

      {/* 1 ── Hero ───────────────────────────────────────────────────────── */}
      <HeroSection />

      {/* 2 ── Jump links ─────────────────────────────────────────────────── */}
      <nav aria-label="On this page" className="border-b border-[#E5E7EB] bg-white">
        <div className="relative mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-5 py-3 sm:px-8 lg:justify-center">
          <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            On this page
          </span>
          {JUMP_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="shrink-0 border border-[#E5E7EB] px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-[#111827] transition-colors hover:border-navy hover:bg-navy hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 3 ── Price overview ─────────────────────────────────────────────── */}
      <section aria-labelledby="prices" className="bg-white">
        <div className={INNER}>
          <SectionHeading
            id="prices"
            eyebrow="Prices at a glance"
            title={`${BRAND.name} menu prices for ${monthYearOf(PAGE_UPDATED)}`}
            intro={`Checked prices come from one Columbus, Ohio store on ${checkedDate}; the rest are labelled estimates. Your store may differ.`}
          />

          {/* Key facts — the answer-first summary Google can lift as a snippet. */}
          <div className="mt-10 grid gap-6 border border-[#E5E7EB] bg-[#F9FAFB] p-5 sm:p-7 lg:grid-cols-[1fr_2fr]">
            <div>
              <h3 className="font-heading text-[1.05rem] font-extrabold uppercase tracking-[0.02em] text-[#111827]">
                {BRAND.name} price ranges by section
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                Lowest to highest {PRICE_ADJ.toLowerCase()} price across every size, for all{' '}
                {menuItems.length} items on this page.
              </p>
            </div>
            <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
              {keyFacts.map((f) => (
                <li
                  key={f.label}
                  className="flex items-baseline justify-between gap-3 border-b border-[#E5E7EB] pb-2 text-[15px]"
                >
                  <span className="font-semibold text-ink">{f.label}</span>
                  <span className="font-bold tabular-nums text-brand">
                    {f.range!.low === f.range!.high
                      ? money(f.range!.low)
                      : `${money(f.range!.low)} to ${money(f.range!.high)}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick answers — the four figures people most often arrive looking for.
              Price first and large, label underneath: the number is the answer. */}
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {headlinePrices.slice(0, 4).map((row) => (
              <li key={row.label}>
                <Link
                  href={`/menus-prices/${row.slug}`}
                  className="group flex h-full flex-col items-center gap-2 border border-[#E5E7EB] bg-white px-3 py-4 sm:px-5 sm:py-5 text-center transition-colors hover:border-navy"
                >
                  <PriceTag
                    price={row.price}
                    verified={row.verified}
                    className="font-heading text-[1.35rem] font-extrabold leading-none text-brand sm:text-[1.6rem]"
                  />
                  <span className="text-[13px] font-semibold leading-snug text-ink-muted group-hover:text-navy">
                    {row.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Pizzas: one shared size ladder, so they belong in columns. */}
          <h3 className={`mt-16 ${H3}`}>
            {BRAND.name} pizza prices by size
          </h3>
          <p className="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-relaxed text-[#4B5563]">
            Sizes are 10″ small, 12″ medium, 14″ large and 16″
            extra large. Calories are per slice of a large, except Handmade Pan,
            which is sold in medium only, so its figure is per slice of a medium.
          </p>
          <div className="mt-6">
            <MenuPriceTable
              groups={pizzaGroups}
              variant="pizza"
              caption={`${PRICE_ADJ} ${BRAND.name} pizza prices by size and crust`}
            />
          </div>

          {/* Everything else: each item has its own size names. */}
          <h3 className={`mt-16 ${H3}`}>
            Sides, chicken, pasta, desserts and drinks
          </h3>
          <p className="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-relaxed text-[#4B5563]">
            Calories are per piece or per serving; the exact basis is listed on each
            item’s own page.
          </p>
          <div className="mt-6">
            <MenuPriceTable
              groups={otherGroups}
              variant="other"
              caption={`${PRICE_ADJ} ${BRAND.name} prices for sides, chicken, pasta, desserts and drinks`}
            />
          </div>

          <PriceNote className="mt-5" />
        </div>
      </section>

      {/* 4 ── Best value by size ─────────────────────────────────────────── */}
      {VALUE_ITEM && smallRow && xlRow ? (
        <section aria-labelledby="best-value" className={GRAY_BAND}>
          <div className={INNER}>
            <SectionHeading
              id="best-value"
              eyebrow="Our analysis"
              title="Which pizza size is the best value?"
              intro={`Pizza is sold by diameter but eaten by area, and the two don't scale together. We divided each price by the size of the pizza. The result: a 16-inch extra large costs about ${SMALL_TO_XL_SAVING}% less per square inch than a 10-inch small.`}
              ctaHref="/posts/large-vs-medium-pizza-value"
              ctaLabel="Read the full breakdown"
            />

            <div className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
              <SizeValueChart item={VALUE_ITEM} />

              <div className="flex flex-col gap-4">
                <div className="border border-[#E5E7EB] bg-white p-5">
                  <p className="text-[2rem] font-extrabold leading-none tabular-nums text-brand">
                    +{MEDIUM_TO_LARGE_MORE_FOOD}%
                  </p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                    more pizza in a 14″ large than a 12″ medium, for{' '}
                    {mediumRow && largeRow ? money(largeRow.price - mediumRow.price) : 'a few dollars'}{' '}
                    more at menu price.
                  </p>
                </div>
                <div className="border border-[#E5E7EB] bg-white p-5">
                  <h3 className="font-heading text-[14px] font-extrabold uppercase tracking-[0.04em] text-[#111827]">The rule that follows</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                    Need more pizza? Size up first, and add a second pizza only once
                    you’ve run out of sizes, unless a deal prices two mediums close
                    to one large, which flips the math.
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-5 text-center text-[13px] leading-relaxed text-[#6B7280]">
              Based on {PRICE_ADJ.toLowerCase()} {VALUE_ITEM.title.toLowerCase()} prices,
              hand-tossed crust up to large; the 16″ extra large is sold as New York Style
              only. Other pizzas follow the same pattern.
            </p>
          </div>
        </section>
      ) : null}

      {/* 4b ── Crusts and sizes ─────────────────────────────────────────── */}
      {CRUSTS.length ? (
        <section aria-labelledby="crusts" className={WHITE_BAND}>
          <div className={INNER}>
            <SectionHeading
              id="crusts"
              eyebrow="Crusts & sizes"
              title={`${BRAND.name} crusts and the sizes they come in`}
              intro="Four crusts, and not every one is sold in every size. Pick the crust first, because it decides which sizes, prices and calories you can choose from."
              ctaHref="/posts/hand-tossed-vs-thin-crust-vs-pan"
              ctaLabel="Hand tossed vs thin vs pan"
            />

            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CRUSTS.map((c) => (
                <li key={c.name}>
                  <Link
                    href={c.href}
                    className="group flex h-full flex-col border border-[#E5E7EB] bg-[#F9FAFB] px-5 pb-6 pt-7 text-center transition-colors hover:border-navy"
                  >
                    <span className="font-heading text-[17px] font-extrabold uppercase tracking-[0.02em] text-[#111827] group-hover:text-navy">
                      {c.name}
                    </span>
                    <span className="mt-2 text-[12px] font-bold uppercase tracking-[0.1em] text-brand">
                      {c.sizes}
                    </span>
                    <span className="mt-3 flex-1 text-[14.5px] leading-relaxed text-[#4B5563]">{c.body}</span>
                    <span className={`mt-5 grid border border-[#E5E7EB] bg-white ${c.cal ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      <span className="block px-2 py-3">
                        <span className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                          From
                        </span>
                        <span className="mt-1 block font-heading text-[18px] font-extrabold leading-none text-brand">
                          <PriceTag price={c.from.price} verified={c.from.verified} />
                        </span>
                      </span>
                      {c.cal ? (
                        <span className="block border-l border-[#E5E7EB] px-2 py-3">
                          <span className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                            Per {c.calNote.replace('slice of a ', '')} slice
                          </span>
                          <span className="mt-1 block font-heading text-[18px] font-extrabold leading-none text-[#111827]">
                            {c.cal}
                          </span>
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mx-auto mt-8 grid max-w-4xl gap-4 text-[15px] leading-relaxed text-[#374151] md:grid-cols-2">
              {THIN && HAND && THIN_LARGE ? (
                <p className="border-l-4 border-navy bg-[#F9FAFB] px-5 py-4">
                  <strong className="text-[#111827]">Lightest swap:</strong> a large Crunchy Thin
                  slice is {THIN.calories} calories against {HAND.calories} for Hand Tossed, and
                  we list both larges at {money(THIN_LARGE.price)} (the thin price is our estimate). Same
                  price, fewer calories.
                </p>
              ) : null}
              {PAN_MEDIUM && HAND_MEDIUM ? (
                <p className="border-l-4 border-brand bg-[#F9FAFB] px-5 py-4">
                  <strong className="text-[#111827]">Pan costs more:</strong> a medium Handmade
                  Pan is {money(PAN_MEDIUM.price)} by our estimates, {money(PAN_MEDIUM.price - HAND_MEDIUM.price)}{' '}
                  more than a medium Hand Tossed, and there is no large to size up to.
                </p>
              ) : null}
            </div>
            <p className="mt-5 text-center text-[13px] leading-relaxed text-[#6B7280]">
              Calories are per slice of a cheese pizza. Prices marked est. are our estimates;
              check your store’s builder, since crust and size options vary by location.
            </p>
          </div>
        </section>
      ) : null}

      {/* 5 ── Menu ───────────────────────────────────────────────────────── */}
      <MenuGuideSection
        items={popularItems}
        eyebrow="Menu & prices"
        title={`The core ${BRAND.name} menu and what it costs`}
        intro="Prices by size and calories on every item, plus an honest note on whether it is worth ordering at menu price or only inside a deal."
        ctaHref="/menus-prices"
        ctaLabel={`All ${menuItems.length} items`}
        prioritiseFirstImage
        tone="gray"
      />

      {/* 6 ── How to pay less ────────────────────────────────────────────── */}
      <section aria-labelledby="pay-less" className={WHITE_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="pay-less"
            eyebrow="Save money"
            title={`How to pay less for ${BRAND.name}: 5 steps`}
            intro="Ordered by how much each typically saves. None of them need a coupon code. They are about which buttons you press, and in what order."
            ctaHref="/posts/how-to-save-money-on-pizza-delivery"
            ctaLabel="The full breakdown"
          />

          {/* Three steps on top, two centered underneath, all the same card. */}
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {SAVING_STEPS.map((step, i) => (
              <li
                key={step.title}
                className={`group flex flex-col items-center border border-[#E5E7EB] bg-[#F9FAFB] px-6 pb-6 text-center transition-colors hover:border-navy lg:col-span-2 ${
                  i === 3 ? 'lg:col-start-2' : ''
                } ${i === SAVING_STEPS.length - 1 ? 'sm:col-span-2 lg:col-span-2' : ''}`}
              >
                <div className="relative -mx-6 aspect-[16/9] w-[calc(100%+3rem)] overflow-hidden border-b border-[#E5E7EB]">
                  <Image
                    src={step.image}
                    alt={step.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="relative -mt-6 flex h-12 w-12 items-center justify-center border border-[#E5E7EB] bg-white text-navy">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
                  Step {i + 1}
                </p>
                <h3 className="mt-1.5 text-balance font-heading text-[16px] font-extrabold uppercase leading-snug tracking-[0.01em] text-[#111827]">
                  {step.title}
                </h3>
                <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-[#4B5563]">{step.body}</p>
                <p className="mt-5 w-full border-y border-[#E5E7EB] py-2.5 font-heading text-[13.5px] font-extrabold text-[#111827]">
                  {step.saves}
                </p>
                <Link
                  href={step.href}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-navy-dark hover:text-brand"
                >
                  {step.link}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7 ── Deals ──────────────────────────────────────────────────────── */}
      <section aria-labelledby="deals" className={GRAY_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="deals"
            eyebrow="Coupons & deals"
            title={`${BRAND.name} deal types worth knowing`}
            intro="Promotions rotate constantly. The structures underneath them barely change from year to year, and once you can recognize which one you are looking at, judging it takes about ten seconds."
            ctaHref="/coupons"
            ctaLabel={`All ${coupons.length} deal types`}
          />

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dealTypes.map((coupon) => (
              <li key={coupon.id}>
                <Link href={`/coupons#${coupon.id}`} className="group flex h-full flex-col border border-[#E5E7EB] bg-white p-6 text-center transition-colors hover:border-navy">
                  <p className="self-center bg-navy-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-navy-dark">
                    {coupon.type}
                  </p>
                  <p className="mt-4 font-heading text-[1.7rem] font-extrabold leading-none text-brand">
                    {coupon.discount}
                  </p>
                  <h3 className="mt-3 font-heading text-[15px] font-extrabold uppercase leading-snug text-[#111827] group-hover:text-navy">
                    {coupon.title.split(':')[0]}
                  </h3>
                  <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-muted">{coupon.bestFor}</p>
                  <span className="mt-4 inline-flex items-center justify-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-navy-dark group-hover:text-brand">
                    What it saves
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7b ── Research highlights ──────────────────────────────────────── */}
      <section aria-labelledby="research" className={WHITE_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="research"
            eyebrow="Our research"
            title="What we found when we checked"
            intro="Six numbers from our own research pages. Each comes from data we collected or worked out ourselves, and each links to the page that shows how."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH.map((r) => (
              <li key={r.title}>
                <Link
                  href={r.href}
                  className="group flex h-full flex-col border border-[#E5E7EB] bg-[#F9FAFB] p-6 transition-colors hover:border-navy"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                      <r.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-[2rem] font-extrabold leading-none text-brand">{r.value}</span>
                  </span>
                  <span className="mt-4 font-heading text-[15px] font-extrabold uppercase leading-snug text-[#111827]">
                    {r.title}
                  </span>
                  <span className="mt-2 flex-1 text-[14.5px] leading-relaxed text-[#4B5563]">{r.body}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-navy-dark group-hover:text-brand">
                    {r.link}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AdSlot slotId="home-mid" className="bg-[#F9FAFB] py-4" />

      {/* 8 ── Guides ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="guides" className={GRAY_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="guides"
            eyebrow="Money-saving guides"
            title="Where the money actually goes"
            intro="Long-form guides on the decisions that change what you pay (carryout versus delivery, sizes, toppings, tips and rewards), each worked through with the arithmetic shown."
            ctaHref="/posts"
            ctaLabel={`All ${posts.length} guides`}
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {guides.map((post) => (
              <PostCard key={post.slug} post={post} flat />
            ))}
          </div>
        </div>
      </section>

      {/* 9 ── Method & people ────────────────────────────────────────────── */}
      <section aria-labelledby="method" className={WHITE_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="method"
            eyebrow="How we work"
            title="Where our numbers come from"
            intro="Four rules every price and figure on this site has to pass, and the two people behind them."
          />
          {/* Four rules as equal icon cards, then the two people who apply them. */}
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Honest about prices',
                body: (
                  <>
                    Every price is labelled. “Checked” prices were copied from one Columbus,
                    Ohio store on {checkedDate}; “est.” prices are our estimates until we
                    check them.
                  </>
                ),
              },
              {
                icon: Calculator,
                title: 'Working shown',
                body: (
                  <>
                    If a figure can’t be shown with its arithmetic, like the price per
                    square inch table above, it doesn’t get published as fact.
                  </>
                ),
              },
              {
                icon: MessageSquareWarning,
                title: 'Corrections welcome',
                body: (
                  <>
                    Seen a different price at your store?{' '}
                    <Link href="/contact" className="font-semibold text-navy-dark underline underline-offset-2 hover:text-brand">
                      Tell us
                    </Link>{' '}
                    and we update the page when a report holds up.
                  </>
                ),
              },
              {
                icon: HandCoins,
                title: 'No commission',
                body: (
                  <>
                    The site is ad-supported. We earn nothing from what you order, so a
                    bigger basket never pays us more.
                  </>
                ),
              },
            ].map((rule) => (
              <li
                key={rule.title}
                className="flex flex-col items-center border border-[#E5E7EB] bg-[#F9FAFB] px-6 py-7 text-center"
              >
                <span className="flex h-12 w-12 items-center justify-center border border-navy/25 bg-navy-soft text-navy">
                  <rule.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-[15px] font-extrabold uppercase tracking-[0.03em] text-[#111827]">
                  {rule.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#4B5563]">{rule.body}</p>
              </li>
            ))}
          </ul>

          <h3 className={`mt-14 ${H3}`}>Who writes and checks the guides</h3>
          <ul className="mx-auto mt-7 grid max-w-4xl gap-5 md:grid-cols-2">
            {authors.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/team#${a.slug}`}
                  className="group flex h-full flex-col items-center border border-[#E5E7EB] bg-[#F9FAFB] px-6 py-7 text-center transition-colors hover:border-navy"
                >
                  <Image
                    src={a.avatar}
                    alt={a.avatarAlt}
                    width={72}
                    height={72}
                    className="h-[72px] w-[72px] rounded-full object-cover"
                  />
                  <span className="mt-4 font-heading text-[17px] font-extrabold text-[#111827] group-hover:text-navy">
                    {a.name}
                  </span>
                  <span className="mt-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand">
                    {a.role}
                  </span>
                  <span className="mt-3 block text-[14.5px] leading-relaxed text-[#4B5563]">
                    {a.credentials}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <h3 className={`mt-14 ${H3}`}>Sources we rely on</h3>
          <p className="mx-auto mt-3 max-w-2xl text-center text-[15px] leading-relaxed text-[#4B5563]">
            Outside sources behind the figures on this site. Each research page lists the exact source of every number.
          </p>
          <ul className="mx-auto mt-7 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXTERNAL_SOURCES.map((src) => (
              <li key={src.href}>
                <a
                  href={src.href}
                  target="_blank"
                  rel="noopener"
                  className="group flex h-full items-start gap-3 border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3.5 transition-colors hover:border-navy"
                >
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                  <span>
                    <span className="block text-[14.5px] font-bold text-[#111827] group-hover:text-navy">{src.label}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[#6B7280]">{src.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 ── FAQ ───────────────────────────────────────────────────────── */}
      <section aria-labelledby="faq-title" className={GRAY_BAND}>
        <div className={INNER}>
          <SectionHeading
            id="faq-title"
            eyebrow="Questions"
            title={`${BRAND.name} prices and deals: FAQ`}
            intro={`The questions people ask most about what ${BRAND.name} costs, plus what this site is and how it pays for itself.`}
          />

          {/* Every answer open, each in its own flat card, as on the menu pages. */}
          <div className="mx-auto mt-10 max-w-3xl space-y-3.5">
            {HOME_FAQS.map((f) => (
              <div key={f.question} className="border border-[#E5E7EB] bg-white p-6">
                <h3 className="text-[18px] font-bold leading-snug text-[#111827]">{f.question}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#374151]">{f.answer}</p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-between gap-4 border border-[#E5E7EB] bg-white px-6 py-5">
            <div>
              <h3 className="font-heading text-[15px] font-extrabold uppercase tracking-[0.03em] text-[#111827]">
                Something we have not answered?
              </h3>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-muted">
                Price corrections are the most useful thing you can send us, and real people
                read the inbox.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 bg-navy px-5 py-3 text-[13px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-navy-dark"
            >
              Get in touch
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mx-auto mt-6 max-w-3xl"><LastUpdated date={PAGE_UPDATED} /></div>
        </div>
      </section>
    </MontserratScope>
  );
}
