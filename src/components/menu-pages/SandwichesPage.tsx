import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { SANDWICHES_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { RewardsMath, rewardPct } from './extras';

/*
 * Oven-baked sandwiches. Prices and calories per half from the Columbus cart;
 * weight, sodium, protein and allergen marks per half from Domino’s Nutrition
 * Guide (September 2025). Launch ingredients and the 2008 price are from
 * Domino’s launch release of 18 August 2008.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = SANDWICHES_UPDATED;
const LAUNCH_PRICE = 4.99;

const SANDWICHES: {
  name: string;
  cart: string;
  weight: number;
  sodium: number;
  satFat: number;
  protein: number;
  marks: string[];
  launch: string | null;
}[] = [
  { name: 'Chicken Bacon Ranch', cart: 'Chicken Bacon Ranch Sandwich', weight: 157, sodium: 1190, satFat: 8, protein: 23, marks: ['Egg', 'Milk', 'Wheat'], launch: 'seasoned white meat chicken breast, bacon, ranch and provolone' },
  { name: 'Italian', cart: 'Italian Sandwich', weight: 163, sodium: 1530, satFat: 9, protein: 21, marks: ['Milk', 'Wheat'], launch: 'pepperoni, Genoa salami, ham, provolone, banana peppers, green peppers and onions' },
  { name: 'Buffalo Chicken', cart: 'Buffalo Chicken Sandwich', weight: 174, sodium: 1300, satFat: 7, protein: 20, marks: ['Egg', 'Milk', 'Wheat'], launch: null },
  { name: 'Chicken Parm', cart: 'Chicken Parm Sandwich', weight: 161, sodium: 1050, satFat: 7, protein: 24, marks: ['Milk', 'Soy', 'Wheat'], launch: 'seasoned white meat chicken breast, tomato basil marinara, Parmesan-Asiago and provolone' },
  { name: 'Philly Cheese Steak', cart: 'Philly Cheese Steak', weight: 164, sodium: 1280, satFat: 8, protein: 20, marks: ['Milk', 'Soy', 'Wheat'], launch: 'steak, American and provolone cheeses, onions, green peppers and mushrooms' },
];

const COLUMNS = ['Egg', 'Milk', 'Soy', 'Wheat'];

/* In the same guide but not in the Columbus cart. */
const HABANERO_HALF = { calories: 390, sodium: 1080, protein: 21 };

function Head({ id, title, sub }: { id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h2 id={id} className={`inline-block border-b-2 border-dotted border-navy pb-1.5 text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function SandwichesPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const rows = SANDWICHES.map((s) => {
    const row = verified.items.find((x) => x.section === 'Sandwiches' && x.name === s.cart);
    if (!row) throw new Error(`Missing cart row: ${s.cart}`);
    const half = parseInt(row.calories ?? '', 10);
    return { ...s, price: row.price, half, whole: half * 2, sodiumWhole: s.sodium * 2, proteinWhole: s.protein * 2 };
  });
  const price = rows[0].price;
  const samePrice = rows.every((r) => r.price === price);
  const byCal = [...rows].sort((a, b) => b.half - a.half);
  const bySodium = [...rows].sort((a, b) => b.sodiumWhole - a.sodiumWhole);
  const byProtein = [...rows].sort((a, b) => b.proteinWhole - a.proteinWhole);
  const overDv = rows.filter((r) => r.sodiumWhole > DAILY_VALUE.sodium);
  const maxSodium = bySodium[0].sodiumWhole;
  const maxHalf = byCal[0].half;
  const rise = Math.round((price / LAUNCH_PRICE - 1) * 100);

  const alfredo = verified.items.find((x) => x.name === 'Chicken Alfredo Pasta')!;
  const pizza = verified.items.find((x) => x.name === 'Large (14") Hand Tossed Pizza (cheese)')!;

  const faqs: Faq[] = [
    {
      question: `How much is a sandwich at ${BRAND.name}?`,
      answer: `${usd(price)} before tax in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}${samePrice ? ', for all five sandwiches' : ''}.`,
    },
    {
      question: `Which ${BRAND.name} sandwich has the fewest calories?`,
      answer: `${byCal[byCal.length - 1].name}, at ${byCal[byCal.length - 1].half} calories per half in the cart, so ${byCal[byCal.length - 1].whole} for the whole sandwich. ${byCal[0].name} is the highest at ${byCal[0].half} per half.`,
    },
    {
      question: 'How much sodium is in a Domino’s sandwich?',
      answer: `From ${bySodium[bySodium.length - 1].sodiumWhole.toLocaleString('en-US')} mg for a whole ${bySodium[bySodium.length - 1].name} to ${maxSodium.toLocaleString('en-US')} mg for the ${bySodium[0].name}, in the ${GUIDE_DATE} nutrition guide. ${overDv.length} of the 5 go over the 2,300 mg daily value in one sandwich.`,
    },
    {
      question: 'Which sandwich has the most protein?',
      answer: `${byProtein[0].name}, at ${byProtein[0].proteinWhole} g for the whole sandwich in the guide, which is also the most protein per dollar of the five.`,
    },
    {
      question: 'What comes on each sandwich?',
      answer: `${BRAND.name} 2008 launch release listed four: ${rows
        .filter((r) => r.launch)
        .map((r) => `${r.name} with ${r.launch}`)
        .join('; ')}. Buffalo Chicken came later and was not in that release. Recipes can change, so check the current description when you order.`,
    },
    {
      question: 'Is one sandwich enough for two people?',
      answer: `The cart prints calories per half, so a sandwich is made in two halves, but at ${byCal[byCal.length - 1].whole} to ${byCal[0].whole} calories for the whole thing it is closer to one full meal than two. For two people the Philly page compares two sandwiches with one pizza.`,
    },
    {
      question: 'Which sandwiches contain egg?',
      answer: `In the guide’s allergen table, ${rows.filter((r) => r.marks.includes('Egg')).map((r) => r.name).join(' and ')} are marked for egg. All five are marked for milk and wheat; Chicken Parm and Philly Cheese Steak also for soy.`,
    },
    {
      question: `Does ${BRAND.name} have other sandwiches?`,
      answer: `The ${GUIDE_DATE} nutrition guide also lists a Sweet & Spicy Chicken Habanero sandwich, at ${HABANERO_HALF.calories} calories and ${HABANERO_HALF.sodium.toLocaleString('en-US')} mg of sodium per half, and a line of hoagies marked as available only in select markets. Neither was in the cart we checked, so we have no price for them.`,
    },
    {
      question: 'How much were Domino’s sandwiches when they launched?',
      answer: `${usd(LAUNCH_PRICE)} at the national launch in August 2008, according to ${BRAND.name} release. The cart we checked showed ${usd(price)}, about ${rise}% more.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Sandwich Prices: All Five Ranked`}
      description={`All five ${BRAND.name} oven-baked sandwiches were ${usd(price)}. Ranked by calories, sodium and protein from cart and nutrition guide figures.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero with half-sandwich bars */}
      <header className={`${GRAY} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Oven-baked sandwiches · Five at one price</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Sandwich Prices: All Five Ranked
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              Every oven-baked sandwich was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we
              checked in Columbus, Ohio. With the price the same, what separates them is in the numbers: up to{' '}
              {byCal[0].half - byCal[byCal.length - 1].half} calories a half, and sodium that in {overDv.length} of the 5
              passes a full day’s value in one sandwich.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className={`${WHITE} ${EDGE} p-5 sm:p-6`}>
            <figcaption className={`text-[12.5px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>Calories in half a sandwich</figcaption>
            <ul className="mt-4 space-y-3">
              {byCal.map((r) => (
                <li key={r.name}>
                  <div className="flex justify-between text-[14px]">
                    <span className={`font-semibold ${INK}`}>{r.name}</span>
                    <span className={`font-bold tabular-nums ${INK}`}>{r.half}</span>
                  </div>
                  <span className="mt-1 block h-4 rounded-full bg-navy" style={{ width: `${(r.half / maxHalf) * 100}%` }} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </header>

      {/* Ranked list */}
      <section aria-labelledby="ranked" className={`${WHITE} ${BAND}`}>
        <Head id="ranked" title="All five, ranked" sub="By calories in the whole sandwich, from the cart’s per-half figures. Sodium and protein from the guide." />
        <ol className="mx-auto mt-8 max-w-3xl space-y-3">
          {byCal.map((r, i) => (
            <li key={r.name} className={`grid grid-cols-[2.25rem_1fr] gap-3 ${EDGE} ${GRAY} p-4 sm:grid-cols-[2.5rem_1fr_auto] sm:items-center sm:p-5`}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-[15px] font-extrabold text-white">{i + 1}</span>
              <div>
                <p className={`text-[16.5px] font-extrabold ${INK}`}>{r.name}</p>
                <p className={`mt-0.5 text-[13.5px] ${SOFT}`}>
                  {r.proteinWhole} g protein · {r.sodiumWhole.toLocaleString('en-US')} mg sodium · {r.weight * 2} g
                </p>
              </div>
              <p className={`col-span-2 text-right text-[1.4rem] font-extrabold tabular-nums leading-none sm:col-span-1 ${INK}`}>
                {r.whole} <span className={`text-[12px] font-semibold ${MUTED}`}>cal</span>
              </p>
            </li>
          ))}
        </ol>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          {byCal[0].name} tops the list at {byCal[0].whole} calories for the whole sandwich, and{' '}
          {byCal[byCal.length - 1].name} sits at the bottom with {byCal[byCal.length - 1].whole}. The other three are within{' '}
          {byCal[1].half - byCal[3].half} calories a half of each other. The cart prints every sandwich per half, which is a hint at how they are cut,
          not at how many people one feeds.
        </p>
        <p className={`mx-auto mt-4 max-w-3xl text-[14.5px] leading-relaxed ${MUTED}`}>
          The nutrition guide lists a sixth sandwich, Sweet {'&'} Spicy Chicken Habanero, at {HABANERO_HALF.calories}{' '}
          calories per half, and hoagies for select markets. Neither was in the Columbus cart, so they are not ranked
          here.
        </p>
      </section>

      {/* Sodium */}
      <section aria-labelledby="sodium" className={`${GRAY} ${BAND}`}>
        <Head
          id="sodium"
          title={`${overDv.length} of 5 pass a day’s sodium`}
          sub={`Whole sandwich, from the ${GUIDE_DATE} guide’s per-half figures. The line marks the 2,300 mg daily value.`}
        />
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 ${EDGE} ${WHITE} p-5 sm:p-6`}>
          {bySodium.map((r) => (
            <div key={r.name}>
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{r.name}</span>
                <span className={`shrink-0 font-bold tabular-nums ${INK}`}>
                  {r.sodiumWhole.toLocaleString('en-US')} mg <span className={`font-normal ${MUTED}`}>({pctDv(r.sodiumWhole, DAILY_VALUE.sodium)}%)</span>
                </span>
              </div>
              <div className="relative mt-1.5 h-4 bg-[#F3F4F6]">
                <span
                  className={`absolute inset-y-0 left-0 ${r.sodiumWhole > DAILY_VALUE.sodium ? 'bg-brand' : 'bg-navy'}`}
                  style={{ width: `${(r.sodiumWhole / maxSodium) * 100}%` }}
                />
                <span className="absolute inset-y-[-4px] w-0.5 bg-[#374151]" style={{ left: `${(DAILY_VALUE.sodium / maxSodium) * 100}%` }} aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            A whole {bySodium[0].name} carries {bySodium[0].sodiumWhole.toLocaleString('en-US')} mg of sodium,{' '}
            {pctDv(bySodium[0].sodiumWhole, DAILY_VALUE.sodium)}% of the daily value, and only{' '}
            {bySodium[bySodium.length - 1].name} stays under the line, at{' '}
            {bySodium[bySodium.length - 1].sodiumWhole.toLocaleString('en-US')} mg. Half a sandwich of any of the five is
            between {pctDv(bySodium[bySodium.length - 1].sodium, DAILY_VALUE.sodium)}% and{' '}
            {pctDv(bySodium[0].sodium, DAILY_VALUE.sodium)}%.
          </p>
          <p>
            Sodium does not follow calories here. {byCal[0].name} has the most calories but is not the saltiest; the{' '}
            {bySodium[0].name}, with its three cured meats in the launch recipe, is.
          </p>
        </div>
      </section>

      {/* Protein */}
      <Photo
        src="/images/menu/italian-sub-sandwich.jpg"
        alt="Italian sub sandwich with salami, ham, lettuce, tomato and peppers"
        title="The menu counts half of it"
        layout="wide"
        tone="white"
      >
        Calories in the cart are per half sandwich. The Italian is listed at 420, so the whole $8.99 sandwich is 840. Double every sandwich figure before comparing it with a pasta or a slice.
      </Photo>

      <section aria-labelledby="protein" className={`${WHITE} ${BAND}`}>
        <Head id="protein" title={`Protein for your ${usd(price)}`} sub="Whole sandwich, from the guide. All five cost the same, so more protein is more for the money." />
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-5">
          {byProtein.map((r, i) => (
            <div key={r.name} className={`${EDGE} ${i === 0 ? 'border-navy bg-navy-soft' : GRAY} p-4 text-center`}>
              <p className={`text-[13px] font-bold leading-tight ${INK}`}>{r.name}</p>
              <p className={`mt-2 text-[1.8rem] font-extrabold tabular-nums leading-none ${i === 0 ? 'text-navy-dark' : INK}`}>{r.proteinWhole} g</p>
              <p className={`mt-1 text-[12px] ${MUTED}`}>{(r.proteinWhole / r.price).toFixed(1)} g per $</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          {byProtein[0].name} gives the most protein, {byProtein[0].proteinWhole} g, with the lowest sodium and only{' '}
          {byProtein[0].whole} calories, which makes it the strongest all-round pick of the five on these numbers.{' '}
          {byProtein[byProtein.length - 1].name} and {byProtein[byProtein.length - 2].name} trail at{' '}
          {byProtein[byProtein.length - 1].proteinWhole} g.
        </p>
      </section>

      {/* What is on them, and the price since 2008 */}
      <section aria-labelledby="launch" className={`${GRAY} ${BAND}`}>
        <Head id="launch" title="What is on them, since 2008" sub={`${BRAND.name} national launch release of August 18, 2008.`} />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3">
          {rows.map((r) => (
            <div key={r.name} className={`${EDGE} ${WHITE} p-4 sm:p-5`}>
              <p className={`text-[15.5px] font-extrabold ${INK}`}>{r.name}</p>
              <p className={`mt-1 text-[14.5px] leading-relaxed ${r.launch ? BODY : MUTED}`}>
                {r.launch ? `${r.launch.charAt(0).toUpperCase()}${r.launch.slice(1)}.` : 'Added after the 2008 launch; the release does not describe it.'}
              </p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The launch release put all four on artisan Italian bread, baked in the oven, at {usd(LAUNCH_PRICE)} each. The
            cart we checked showed {usd(price)}, about {rise}% more. Those are the recipes as {BRAND.name} described them in
            2008; check the current description in the cart before you order around an ingredient.
          </p>
        </div>
      </section>

      {/* Allergens: per sandwich table */}
      <section aria-labelledby="allergens" className={`${WHITE} ${BAND}`}>
        <Head id="allergens" title="Allergens, sandwich by sandwich" sub={`From the allergen table in the ${GUIDE_DATE} nutrition guide.`} />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Sandwich</th>
                {COLUMNS.map((c) => (
                  <th key={c} scope="col" className="px-2 py-3 text-center sm:px-4">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {rows.map((r) => (
                <tr key={r.name}>
                  <th scope="row" className={`px-3 py-3 font-semibold leading-tight sm:px-5 ${INK}`}>{r.name}</th>
                  {COLUMNS.map((c) => (
                    <td key={c} className="px-2 py-3 text-center sm:px-4">
                      {r.marks.includes(c) ? (
                        <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-navy text-[12px] font-bold text-white">
                          ✓<span className="sr-only">marked</span>
                        </span>
                      ) : (
                        <span className={MUTED}>
                          –<span className="sr-only">not marked</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Every sandwich is marked for milk and wheat, which contains gluten. Chicken Bacon Ranch and Buffalo Chicken are
            also marked for egg, Chicken Parm and Philly Cheese Steak for soy, and the Italian for milk and wheat only. None is marked for fish, nuts or sesame, so those columns are left out.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            The guide says ingredients vary by supplier and kitchens are shared. With a serious allergy, check the current
            official list and speak to the store.
          </p>
        </div>
      </section>

      {/* Against other one-person meals */}
      <section aria-labelledby="meals" className={`${GRAY} ${BAND}`}>
        <Head id="meals" title="A sandwich or another meal for one?" sub="Checked prices and cart calories, before tax." />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { k: `${byProtein[0].name} sandwich`, p: price, cal: byProtein[0].whole },
            { k: 'Chicken Alfredo Pasta', p: alfredo.price, cal: parseInt(alfredo.calories ?? '', 10), href: '/menus-prices/chicken-alfredo-pasta' },
            { k: 'Half a large cheese pizza', p: pizza.price / 2, cal: parseInt(pizza.calories ?? '', 10) * 4, href: '/menus-prices/classic-cheese-pizza' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${WHITE} p-5`}>
              <p className={`text-[13.5px] font-bold leading-tight ${INK}`}>
                {c.href ? (
                  <Link href={c.href} className="hover:text-navy-dark hover:underline">
                    {c.k}
                  </Link>
                ) : (
                  c.k
                )}
              </p>
              <p className={`mt-2 text-[1.6rem] font-extrabold tabular-nums ${INK}`}>{usd(c.p)}</p>
              <p className={`text-[13.5px] ${SOFT}`}>
                {c.cal.toLocaleString('en-US')} calories, {Math.round(c.cal / c.p)} per dollar
              </p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          A sandwich lands between the pasta and a shared pizza. It gives more food per dollar than the{' '}
          {usd(alfredo.price)} Alfredo, and far less than half a cheese pizza split with someone. If two of you are eating,
          the{' '}
          <Link href="/menus-prices/philly-cheese-steak-pizza" className={LINK}>
            Philly pizza page
          </Link>{' '}
          shows when one pizza beats two sandwiches.
        </p>
      </section>

      <RewardsMath head={<Head id="rewards" title="Rewards on a sandwich order" />} name="sandwich" price={price} variant="bar" tone="white">
        <p>
          A single sandwich clears the reported $5 minimum on its own, so a lunch order of one earns the full 10 points,
          about {rewardPct(price)}% back at our estimate. Two sandwiches in the same order still earn 10, which is why the
          one-sandwich lunch is the better points deal.
        </p>
      </RewardsMath>

      {/* FAQ as disclosure rows with a chevron */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="Sandwich questions" />
        <div className={`mx-auto mt-8 max-w-3xl divide-y divide-[#E5E7EB] ${EDGE} ${WHITE}`}>
          {faqs.map((f, i) => (
            <details key={f.question} className="group" open={i < 2}>
              <summary className={`flex cursor-pointer list-none items-center gap-3 px-5 py-4 text-[16px] font-bold ${INK} [&::-webkit-details-marker]:hidden`}>
                <ChevronRight className="h-5 w-5 shrink-0 text-navy transition group-open:rotate-90" aria-hidden="true" />
                {f.question}
              </summary>
              <p className={`px-5 pb-5 pl-[3.25rem] text-[15px] leading-[1.75] ${BODY}`}>{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${WHITE} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <ul className={`mt-4 space-y-2 text-[14.5px] leading-relaxed ${SOFT}`}>
            <li>
              <strong className={INK}>Checked:</strong> {usd(price)} and calories per half for each sandwich, and the
              Alfredo and cheese pizza prices, from the carryout cart of {PRICE_SOURCE.store} on {checkedOn}.
            </li>
            <li>
              <strong className={INK}>Published:</strong> weight, sodium, saturated fat, protein and allergen marks per half,
              {BRAND.name} Nutrition Guide, {GUIDE_DATE}. Daily values from the FDA.
            </li>
            <li>
              <strong className={INK}>Announced:</strong> launch ingredients, bread and the {usd(LAUNCH_PRICE)} price,{' '}
              {BRAND.name} release of August 18, 2008.
            </li>
          </ul>
        </div>
      </section>

      <section className={`${WHITE} px-4`}>
        <Link
          href="/menus-prices/lava-cake-flight"
          className={`group mx-auto flex max-w-3xl items-center justify-between gap-4 ${EDGE} border-l-4 border-l-navy p-5 transition hover:border-navy`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>After the sandwich</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>Lava Cake Flight, cake by cake</span>
          </span>
          <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/philly-cheese-steak-pizza', label: 'Philly pizza vs sandwich' },
          { href: '/menus-prices/chicken-alfredo-pasta', label: 'Chicken Alfredo' },
          { href: '/menus-prices/loaded-chicken', label: 'Loaded Chicken' },
          { href: '/menus-prices/lava-cake-flight', label: 'Lava Cake Flight' },
        ]}
      />
    </PageShell>
  );
}
