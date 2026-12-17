import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { STUFFED_CHEESY_BREAD_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, aUsd, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * Stuffed Cheesy Bread. Prices and calories per piece from the Columbus cart.
 * Weight, sodium, fat and protein per piece from Domino’s Nutrition Guide
 * (September 2025). Piece count, ingredients, flavor history and the Mix &
 * Match inclusion are from Domino’s own announcement of 25 August 2023
 * (media.dominos.com/stories/pscb).
 */

const PUBLISHED = '2026-09-17';
const UPDATED = STUFFED_CHEESY_BREAD_UPDATED;

const FLAVORS: { name: string; cart: string; weight: number; guideCal: number; fat: number; sodium: number; protein: number }[] = [
  { name: 'Cheese', cart: 'Stuffed Cheesy Bread', weight: 49, guideCal: 150, fat: 7, sodium: 250, protein: 6 },
  { name: 'Spinach & Feta', cart: 'Spinach & Feta Stuffed Cheesy Bread', weight: 52, guideCal: 160, fat: 7, sodium: 270, protein: 6 },
  { name: 'Pepperoni', cart: 'Pepperoni Stuffed Cheesy Bread', weight: 52, guideCal: 170, fat: 8, sodium: 310, protein: 7 },
  { name: 'Bacon & Jalapeño', cart: 'Bacon & Jalapeno Stuffed Cheesy Bread', weight: 54, guideCal: 170, fat: 8, sodium: 350, protein: 7 },
];

const PIECES = 8; // "Each eight-piece order", Domino’s, 25 August 2023
const MIX_MATCH = 6.99; // announced in the same release, two or more items
const ANNOUNCED = 'August 25, 2023';

/* Bread Bites, 4 pieces, same guide; 16 pieces an order. */
const BREAD_BITES_FOUR = { cal: 210, protein: 5, weight: 62 };

function Head({ id, title, tag, sub }: { id: string; title: string; tag: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-[#E5E7EB] pb-3">
        <h2 id={id} className={`text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
          {title}
        </h2>
        <span className="bg-navy-soft px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-navy-dark">{tag}</span>
      </div>
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function StuffedCheesyBreadPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const dipPrice = verified.items.find((x) => x.section === 'Extras' && x.name.startsWith('Dipping cups'))!.price;
  const bbPrice = checkedPrice('16-Piece Garlic Bread Bites');

  const flavors = FLAVORS.map((f) => {
    const row = verified.items.find((x) => x.name === f.cart);
    if (!row) throw new Error(`Missing cart row: ${f.cart}`);
    return { ...f, price: row.price, cal: parseInt(row.calories ?? '', 10) };
  });
  const price = flavors[0].price;
  const samePrice = flavors.every((f) => f.price === price);
  const lightest = [...flavors].sort((a, b) => a.cal - b.cal || a.sodium - b.sodium)[0];
  const saltiest = [...flavors].sort((a, b) => b.sodium - a.sodium)[0];
  const leastSalt = [...flavors].sort((a, b) => a.sodium - b.sodium)[0];
  const sodiumGap = Math.round((saltiest.sodium / leastSalt.sodium - 1) * 100);

  // Bread Bites per dollar, from the cart (calories) and the guide (protein, weight).
  const bbCalPerDollar = (BREAD_BITES_FOUR.cal * 4) / bbPrice;
  const bbProteinPerDollar = (BREAD_BITES_FOUR.protein * 4) / bbPrice;
  const piecesToBeat = (perDollar: number, perPiece: number) => Math.ceil((perDollar * price) / perPiece);
  const cheese = flavors[0];
  const beatCal = piecesToBeat(bbCalPerDollar, cheese.cal);
  const beatProtein = piecesToBeat(bbProteinPerDollar, cheese.protein);
  const orderCal = cheese.cal * PIECES;
  const orderProtein = cheese.protein * PIECES;
  const orderGrams = cheese.weight * PIECES;
  const bbOrderCal = BREAD_BITES_FOUR.cal * 4;
  const bbOrderProtein = BREAD_BITES_FOUR.protein * 4;
  const bbOrderGrams = BREAD_BITES_FOUR.weight * 4;

  const faqs: Faq[] = [
    {
      question: `How much is Stuffed Cheesy Bread at ${BRAND.name}?`,
      answer: `${usd(price)} before tax in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. ${samePrice ? 'All four flavors were the same price.' : 'Prices varied by flavor.'}`,
    },
    {
      question: 'How many calories are in a piece of Stuffed Cheesy Bread?',
      answer: `The cart printed ${flavors.map((f) => `${f.cal} for ${f.name}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}, per piece. The ${GUIDE_DATE} nutrition guide lists the plain Cheese version a little lower, at ${cheese.guideCal}.`,
    },
    {
      question: 'Which flavor has the least sodium?',
      answer: `${leastSalt.name}, at ${leastSalt.sodium} mg a piece in the nutrition guide. ${saltiest.name} is the highest at ${saltiest.sodium} mg, about ${sodiumGap}% more for the same price.`,
    },
    {
      question: 'How many pieces come in an order?',
      answer: `Eight. ${BRAND.name} own announcement of ${ANNOUNCED} describes “each eight-piece order”. Our cart showed the price and calories per piece but not the count, so the figure on this page comes from that announcement.`,
    },
    {
      question: 'Is Stuffed Cheesy Bread better value than Bread Bites?',
      answer: `On food per dollar, yes, narrowly. Eight Cheese pieces are ${orderCal.toLocaleString('en-US')} calories for ${usd(price)}, about ${Math.round(orderCal / price)} per dollar, against ${Math.round(bbCalPerDollar)} for ${usd(bbPrice)} Bread Bites. On protein it is not close: ${orderProtein} g against ${bbOrderProtein} g.`,
    },
    {
      question: 'Is Stuffed Cheesy Bread part of Mix & Match?',
      answer: `${BRAND.name} ${ANNOUNCED} announcement said it was included in Mix & Match at ${usd(MIX_MATCH)} each when you choose two or more items. That would be ${usd(price - MIX_MATCH)} below the ${usd(price)} we saw. Deals change, so confirm the current offer in your cart.`,
    },
    {
      question: 'Does Stuffed Cheesy Bread come with a dip?',
      answer: `The cart listed dipping cups separately at ${usd(dipPrice)} each. If your order includes one, the cart will show it; otherwise budget for a cup.`,
    },
    {
      question: 'Does Stuffed Cheesy Bread contain milk?',
      answer: 'Yes. The guide marks all four flavors for milk, soy and wheat, and none of them for egg, fish, nuts or sesame.',
    },
    {
      question: 'Does it earn Rewards points?',
      answer: `Yes, if it is a signed-in order of the reported $5 minimum or more. At ${usd(price)} it earns the same 10 points as a large pizza order, about ${rewardPct(price)}% of the price back at our estimate.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Stuffed Cheesy Bread: Price and Calories by Flavor`}
      description={`${BRAND.name} Stuffed Cheesy Bread was ${usd(price)} in all four flavors, ${cheese.cal} to ${Math.max(...flavors.map((f) => f.cal))} calories a piece.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: title, then the four flavors as a card row */}
      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 pb-12 pt-10 sm:pt-14`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Breads · Four flavors</p>
          <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
            {BRAND.name} Stuffed Cheesy Bread: Price and Calories by Flavor
          </h1>
          <p className={`mx-auto mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            An eight-piece order of Stuffed Cheesy Bread was <strong className={INK}>{usd(price)}</strong> before tax at
            the {BRAND.name} we checked in Columbus, Ohio, in every flavor. Same price, but not the same bread: the flavors
            differ by 10 calories a piece and by up to {sodiumGap}% in sodium.
          </p>
          <div className="mt-6 flex justify-center">
            <Byline updated={UPDATED} />
          </div>
        </div>
        <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-4">
          {flavors.map((f, i) => (
            <li key={f.name} className={`${EDGE} border-t-4 ${i % 2 === 0 ? 'border-t-navy' : 'border-t-brand'} ${GRAY} p-4 text-center`}>
              <p className={`text-[15px] font-extrabold ${INK}`}>{f.name}</p>
              <p className={`mt-2 text-[2rem] font-extrabold leading-none tabular-nums ${INK}`}>{f.cal}</p>
              <p className={`text-[12px] ${MUTED}`}>calories a piece</p>
              <p className={`mt-2 border-t border-[#E5E7EB] pt-2 text-[13px] tabular-nums ${SOFT}`}>{f.sodium} mg sodium</p>
            </li>
          ))}
        </ul>
      </header>

      {/* What comes in an order */}
      <section aria-labelledby="order" className={`${GRAY} ${BAND}`}>
        <Head id="order" title="What comes in an order" tag={`${BRAND.name}, 2023`} sub={`From ${BRAND.name} own announcement of ${ANNOUNCED}, plus the cart and guide figures multiplied by eight.`} />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 md:grid-cols-[1fr_1.3fr]">
          <ul className={`space-y-3 ${EDGE} ${WHITE} p-5 text-[15px] leading-relaxed ${BODY}`}>
            <li><strong className={INK}>Eight pieces</strong> of oven-baked breadsticks, stuffed with cheese.</li>
            <li><strong className={INK}>Topped</strong> with a mozzarella and cheddar blend, seasoned with garlic and Parmesan.</li>
            <li><strong className={INK}>Since 2011</strong> in Original, Spinach {'&'} Feta and Bacon {'&'} Jalapeño; Pepperoni joined in August 2023.</li>
          </ul>
          <div className={`overflow-hidden ${EDGE} ${WHITE}`}>
            <table className="w-full text-left text-[14px]">
              <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
                <tr className="border-b border-[#E5E7EB]">
                  <th scope="col" className="px-3 py-3 sm:px-4">8 pieces</th>
                  <th scope="col" className="px-3 py-3 text-right sm:px-4">Calories</th>
                  <th scope="col" className="px-3 py-3 text-right sm:px-4">Sodium</th>
                  <th scope="col" className="px-3 py-3 text-right sm:px-4">Protein</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
                {flavors.map((f) => (
                  <tr key={f.name}>
                    <th scope="row" className={`px-3 py-2.5 font-semibold sm:px-4 ${INK}`}>{f.name}</th>
                    <td className="px-3 py-2.5 text-right sm:px-4">{(f.cal * PIECES).toLocaleString('en-US')}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right sm:px-4">{(f.sodium * PIECES).toLocaleString('en-US')} mg</td>
                    <td className="px-3 py-2.5 text-right sm:px-4">{f.protein * PIECES} g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          A whole order runs from {orderCal.toLocaleString('en-US')} calories for Cheese to{' '}
          {(Math.max(...flavors.map((f) => f.cal)) * PIECES).toLocaleString('en-US')} for the meat flavors, which makes it
          a side for three or four people rather than one. At {usd(price)} for eight, each piece costs about{' '}
          {usd(price / PIECES)}. The cart we checked did not print the count, so the eight comes from {BRAND.name}
          announcement; the calories and sodium are the cart and guide figures multiplied by it.
        </p>
      </section>

      {/* Full comparison */}
      <section aria-labelledby="flavors" className={`${WHITE} ${BAND}`}>
        <Head id="flavors" title="Four flavors, side by side" tag="Cart + guide" sub="One piece of each. Calories as the cart printed them; the rest from the nutrition guide." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE} ${GRAY}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Flavor</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Cal</th>
                <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">Weight</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Sodium</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Protein</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {flavors.map((f) => (
                <tr key={f.name}>
                  <th scope="row" className={`px-3 py-3 font-semibold sm:px-5 ${INK}`}>
                    {f.name}
                    <span className={`block text-[12px] font-normal sm:hidden ${MUTED}`}>{f.weight} g</span>
                  </th>
                  <td className={`px-3 py-3 text-right font-bold sm:px-5 ${INK}`}>{f.cal}</td>
                  <td className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">{f.weight} g</td>
                  <td className={`px-3 py-3 text-right sm:px-5 ${f.name === saltiest.name ? 'font-bold text-brand-dark' : ''}`}>{f.sodium} mg</td>
                  <td className="px-3 py-3 text-right sm:px-5">{f.protein} g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Cheese and Spinach {'&'} Feta are the lighter pair at {lightest.cal} calories a piece in the cart; Pepperoni and
            Bacon {'&'} Jalapeño are 10 more. The bigger difference is salt. A piece of {saltiest.name} carries{' '}
            {saltiest.sodium} mg, {saltiest.sodium - leastSalt.sodium} mg more than {leastSalt.name}, which over six pieces
            adds up to {((saltiest.sodium - leastSalt.sodium) * 6).toLocaleString('en-US')} mg.
          </p>
          <p>
            The two meat flavors add a gram of protein a piece, and Bacon {'&'} Jalapeño is the heaviest at 54 g. Since all four cost the same, the
            choice is taste first; if you watch sodium, {leastSalt.name} is the one to pick.
          </p>
        </div>
      </section>

      {/* Break-even against Bread Bites */}
      <Photo
        src="/images/menu/cheesy-bread.webp"
        alt="Photo of stuffed cheesy bread pulled apart showing melted cheese"
        title="Eight pieces, $1.06 each"
        layout="wide"
        tone="white"
      >
        Dipping cups were $0.99 extra in the cart. At 160 calories a piece, four pieces make a 640-calorie plate, more than the Chicken Alfredo at the same $8.49.
      </Photo>

      <section aria-labelledby="value" className={`${GRAY} ${BAND}`}>
        <Head
          id="value"
          title="Stuffed Cheesy Bread or Bread Bites?"
          tag="Our math"
          sub={`Stuffed Cheesy Bread costs ${usd(price - bbPrice)} more than 16 Bread Bites. How many pieces it needs to earn that, and whether eight is enough.`}
        />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: 'Calories per dollar', bb: Math.round(bbCalPerDollar), need: beatCal, unit: 'calories' },
            { k: 'Protein per dollar', bb: bbProteinPerDollar.toFixed(1), need: beatProtein, unit: 'g protein' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${WHITE} p-6`}>
              <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-3 text-[15px] ${BODY}`}>
                Bread Bites give <strong className={INK}>{c.bb}</strong> {c.k.startsWith('Protein') ? 'g' : ''} per dollar.
              </p>
              <p className={`mt-3 text-[2.4rem] font-extrabold leading-none tabular-nums text-navy-dark`}>{c.need}+</p>
              <p className={`mt-1 text-[14px] ${SOFT}`}>Cheese pieces needed to beat them</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Each piece of Cheese Stuffed Cheesy Bread is {cheese.cal} calories and {cheese.protein} g of protein. To match
            the {Math.round(bbCalPerDollar)} calories per dollar of {usd(bbPrice)} Bread Bites, {aUsd(price)} order needs{' '}
            {beatCal} pieces. On protein the bar is lower: {beatProtein} pieces, because the cheese filling packs more
            protein than plain bread.
          </p>
          <p>
            An order is eight pieces, so it clears both bars, the calorie one only just. Eight Cheese pieces come to{' '}
            {orderCal.toLocaleString('en-US')} calories, {orderProtein} g of protein and about {orderGrams} g of food,
            against {bbOrderCal} calories, {bbOrderProtein} g of protein and about {bbOrderGrams} g for 16 Bread Bites. If
            Mix {'&'} Match brings it to {usd(MIX_MATCH)}, as {BRAND.name} announced in 2023, it beats those 16. The deal also
            sells 32 Bread Bites for the same {usd(MIX_MATCH)}, though, and that is {(bbOrderCal * 2).toLocaleString('en-US')}{' '}
            calories, so for sheer food the bites still win. The{' '}
            <Link href="/menus-prices/bread-bites" className={LINK}>
              Bread Bites page
            </Link>{' '}
            ranks the rest of the non-pizza menu the same way.
          </p>
        </div>
      </section>

      {/* Sodium in context */}
      <section aria-labelledby="sodium" className={`${WHITE} ${BAND}`}>
        <Head id="sodium" title="Sodium, piece by piece" tag="Guide" sub={`Running total for each flavor against the 2,300 mg daily value.`} />
        <div className={`mx-auto mt-8 max-w-3xl ${EDGE} ${GRAY} p-5 sm:p-6`}>
          <div className={`grid grid-cols-[7.5rem_repeat(4,1fr)] gap-2 border-b border-[#E5E7EB] pb-2 text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
            <span>Flavor</span>
            {[2, 4, 6, 8].map((n) => (
              <span key={n} className="text-right">
                {n} pcs
              </span>
            ))}
          </div>
          {flavors.map((f) => (
            <div key={f.name} className="grid grid-cols-[7.5rem_repeat(4,1fr)] items-center gap-2 border-b border-[#F3F4F6] py-2.5 text-[14px] last:border-b-0">
              <span className={`font-semibold leading-tight ${INK}`}>{f.name}</span>
              {[2, 4, 6, 8].map((n) => {
                const pct = pctDv(f.sodium * n, DAILY_VALUE.sodium);
                return (
                  <span key={n} className={`text-right tabular-nums ${pct >= 100 ? 'font-bold text-brand-dark' : BODY}`}>
                    {pct}%
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-6 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Shared between three or four people, any flavor is a modest share of the day. Eaten by one person it adds up
          fast: a whole eight-piece order of {saltiest.name} comes to {(saltiest.sodium * 8).toLocaleString('en-US')} mg, more
          than the daily value on its own. The last column is one full order.
        </p>
      </section>

      <AllergenFacts head={<Head id="allergens" title="Allergens in all four flavors" tag="Guide" />} variant="grid" tone="gray">
        <p>
          The guide’s allergen table gives the four flavors identical marks: milk, soy and wheat. The fillings change the
          calories and the salt, not the allergen list, so the Spinach {'&'} Feta version is no different here from the
          Pepperoni. Egg, fish, nuts and sesame are not marked for any of them.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          If you add a dip, check it separately: in the same table the Ranch and Blue Cheese cups are marked for egg and
          milk. The guide also notes shared kitchens and varying suppliers.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" title="Rewards on a side-only order" tag="Reported" />} name="Stuffed Cheesy Bread" price={price} variant="line" tone="white">
        <p>
          Ordered on its own, Stuffed Cheesy Bread passes the reported $5 minimum and earns the same 10 points as a large
          pizza order, about {rewardPct(price)}% of the price back. Added to a pizza order it earns nothing extra, because
          points are counted once per order, and only one order a day counts.
        </p>
      </RewardsMath>

      {/* FAQ in two flowing columns */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="Stuffed Cheesy Bread questions" tag="FAQ" />
        <div className="mx-auto mt-8 max-w-4xl gap-10 md:columns-2">
          {faqs.map((f) => (
            <div key={f.question} className="mb-7 break-inside-avoid">
              <h3 className={`text-[16.5px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <table className={`mt-4 w-full text-left text-[14px] ${WHITE} ${EDGE}`}>
            <tbody className="divide-y divide-[#E5E7EB]">
              {[
                ['Checked', `${usd(price)} for each flavor, calories per piece, Bread Bites at ${usd(bbPrice)} and dip cups at ${usd(dipPrice)}: carryout cart, ${PRICE_SOURCE.store}, ${checkedOn}.`],
                ['Published', `Weight, sodium, fat, protein and allergen marks: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}. Daily value from the FDA.`],
                ['Announced', `Eight pieces an order, the ingredients, the flavor history and Mix & Match at ${usd(MIX_MATCH)}: ${BRAND.name} announcement, ${ANNOUNCED}.`],
              ].map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className={`w-28 px-4 py-3 align-top text-[12.5px] font-bold uppercase tracking-[0.06em] ${INK}`}>{k}</th>
                  <td className={`px-4 py-3 leading-relaxed ${SOFT}`}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link
          href="/menus-prices/chicken-wings"
          className="group mx-auto flex max-w-3xl items-center justify-between gap-4 bg-navy p-6 text-white transition hover:bg-navy-dark"
        >
          <span>
            <span className="block text-[12px] font-bold uppercase tracking-[0.1em] text-white/80">Next side</span>
            <span className="block text-[1.2rem] font-extrabold">Chicken wings, flavor by flavor</span>
          </span>
          <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
          { href: '/menus-prices/chicken-wings', label: 'Chicken wings' },
          { href: '/menus-prices/cinnamon-bread-bites', label: 'Cinnamon Bread Bites' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
        ]}
      />
    </PageShell>
  );
}
