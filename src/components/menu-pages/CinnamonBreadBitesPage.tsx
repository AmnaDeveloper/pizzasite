import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight, CircleHelp } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { CINNAMON_BITES_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, aUsd, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * Cinnamon Bread Bites. Price and calories from the Columbus cart (16 pieces,
 * with a Sweet Icing cup). Weight, sugar and sodium from Domino’s Nutrition
 * Guide (September 2025). Launch details, order sizes and the Mix & Match
 * inclusion of 32-piece orders from Domino’s release of 2 September 2025.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = CINNAMON_BITES_UPDATED;
const PIECES = 16;
const MIX_MATCH = 6.99; // announced for 32-piece orders, two or more items
const LAUNCHED = 'September 2, 2025';

/* Same guide: 4 pieces of each flavor, and one icing cup. */
const CINNAMON_FOUR = { weight: 65, sodium: 160, added: 4, protein: 5 };
const GARLIC_FOUR = { cal: 210, sodium: 200 };
const ICING = { weight: 64, cal: 220, sodium: 110, added: 52 };
/* Cinnamon Bread Twists, 2 pieces, Domino’s Nutrition Guide July 2020 (the same guide lists the icing cup unchanged). */
const TWISTS_TWO = { weight: 70, cal: 250, added: 5 };
const TWISTS_LAUNCHED = 'June 26, 2017';

function Head({ id, title, sub }: { id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-4">
        <h2 id={id} className={`text-[1.5rem] sm:shrink-0 font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.9rem]`}>
          {title}
        </h2>
        <span className="hidden h-0.5 flex-1 bg-navy sm:block" aria-hidden="true" />
      </div>
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function CinnamonBreadBitesPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const row = verified.items.find((x) => x.name === '16-Piece Cinnamon Bread Bites (with icing)')!;
  const garlic = verified.items.find((x) => x.name === '16-Piece Garlic Bread Bites')!;
  const price = row.price;
  const calFour = parseInt(row.calories ?? '', 10);
  const bitesCal = calFour * (PIECES / 4);
  const orderCal = bitesCal + ICING.cal;
  const bitesAdded = CINNAMON_FOUR.added * (PIECES / 4);
  const orderAdded = bitesAdded + ICING.added;
  const icingSugarShare = Math.round((ICING.added / orderAdded) * 100);
  const icingCalShare = Math.round((ICING.cal / orderCal) * 100);
  const perPiece = price / PIECES;
  const mmPerPiece = MIX_MATCH / 32;

  const faqs: Faq[] = [
    {
      question: `How much are Cinnamon Bread Bites at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for 16 pieces with a Sweet Icing cup, in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. That is about ${Math.round(perPiece * 100)} cents a piece.`,
    },
    {
      question: 'How many calories are in Cinnamon Bread Bites?',
      answer: `${calFour} per 4 pieces as printed in the cart, so ${bitesCal} for all 16. The icing cup adds ${ICING.cal}, for ${orderCal.toLocaleString('en-US')} with everything.`,
    },
    {
      question: 'How much sugar is in the icing cup?',
      answer: `${ICING.added} g of added sugar in one cup, in the ${GUIDE_DATE} nutrition guide, which is ${pctDv(ICING.added, DAILY_VALUE.addedSugars)}% of the 50 g daily value. All 16 bites together have ${bitesAdded} g.`,
    },
    {
      question: 'Is there a bigger order?',
      answer: `${BRAND.name} ${LAUNCHED} announcement says Bread Bites come in orders of 16 or 32, and that 32-piece orders are in the Mix & Match deal at ${usd(MIX_MATCH)} each when you choose two or more items. Our cart showed the 16-piece order, so check how your store prices the 32.`,
    },
    {
      question: 'Is “2 for $11.98” a deal?',
      answer: `Not in the cart we checked. It showed Cinnamon Bread Bites as 2 for $11.98, which is exactly two orders at ${usd(price)}, so the pair saves nothing.`,
    },
    {
      question: 'When did Cinnamon Bread Bites come out?',
      answer: `${BRAND.name} announced them on ${LAUNCHED}, alongside Garlic Bread Bites, joining the existing Parmesan flavor.`,
    },
    {
      question: 'What happened to Cinnamon Bread Twists?',
      answer: `${BRAND.name} launched Bread Twists, including a cinnamon version with sweet icing, on ${TWISTS_LAUNCHED}. News coverage reports they left the menu in 2025, and the Cinnamon Bread Bites arrived that September with the same cinnamon-and-sugar topping and icing cup.`,
    },
    {
      question: 'Are Cinnamon Bread Bites heavier than the old Twists?',
      answer: `Gram for gram they are almost the same. In ${BRAND.name} 2020 guide, two Cinnamon Twists were ${TWISTS_TWO.cal} calories for ${TWISTS_TWO.weight} g; in the 2025 guide, four Cinnamon Bites are ${calFour} for ${CINNAMON_FOUR.weight} g. The icing cup is listed at ${ICING.cal} calories and ${ICING.added} g of added sugar in both.`,
    },
    {
      question: 'Do Cinnamon Bread Bites contain milk?',
      answer: 'Yes. The guide marks the bites for milk, soy and wheat, and the Sweet Icing cup separately for milk.',
    },
    {
      question: 'Do they earn Rewards points?',
      answer: `${aUsd(price).replace(/^a/, 'A')} signed-in order clears the reported $5 minimum, so a dessert-only order of Cinnamon Bread Bites earns 10 points, about ${rewardPct(price)}% back at our estimate.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Cinnamon Bread Bites: Price, Calories and the Icing`}
      description={`16 ${BRAND.name} Cinnamon Bread Bites were ${usd(price)} with an icing cup. The cup holds ${icingSugarShare}% of the order's added sugar.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: bites against the cup */}
      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto max-w-4xl">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Desserts · 16 pieces with icing</p>
          <h1 className={`mt-3 max-w-3xl text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
            {BRAND.name} Cinnamon Bread Bites: Price, Calories and the Icing
          </h1>
          <p className={`mt-5 max-w-2xl text-[17px] leading-[1.75] ${BODY}`}>
            Sixteen Cinnamon Bread Bites with a Sweet Icing cup were <strong className={INK}>{usd(price)}</strong> before
            tax at the {BRAND.name} we checked in Columbus, Ohio. The bites are the cheapest dessert in the cart per person.
            The small cup on the side is where most of the sugar is.
          </p>
          <div className="mt-6">
            <Byline updated={UPDATED} />
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className={`${EDGE} ${GRAY} p-6`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>16 bites</p>
              <p className={`mt-2 text-[2.4rem] font-extrabold leading-none tabular-nums ${INK}`}>{bitesCal}</p>
              <p className={`text-[13px] ${SOFT}`}>calories, {CINNAMON_FOUR.weight * 4} g</p>
              <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[15px] font-bold ${INK}`}>{bitesAdded} g added sugar</p>
            </div>
            <div className="border-2 border-navy bg-navy-soft p-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">1 icing cup</p>
              <p className={`mt-2 text-[2.4rem] font-extrabold leading-none tabular-nums ${INK}`}>{ICING.cal}</p>
              <p className={`text-[13px] ${SOFT}`}>calories, {ICING.weight} g</p>
              <p className={`mt-3 border-t border-navy/30 pt-3 text-[15px] font-bold ${INK}`}>{ICING.added} g added sugar</p>
            </div>
          </div>
          <p className={`mt-3 text-[13px] ${MUTED}`}>Calories from the cart; weight and sugar from the {GUIDE_DATE} nutrition guide.</p>
        </div>
      </header>

      {/* The icing */}
      <section aria-labelledby="icing" className={`${GRAY} ${BAND}`}>
        <Head id="icing" title="The cup is small; the sugar is not" sub="Share of the whole order, bites plus one cup." />
        <div className={`mx-auto mt-8 max-w-3xl space-y-5 ${EDGE} ${WHITE} p-5 sm:p-6`}>
          {[
            { k: 'Calories', cup: icingCalShare, total: `${orderCal.toLocaleString('en-US')} in all` },
            { k: 'Added sugar', cup: icingSugarShare, total: `${orderAdded} g in all` },
            { k: 'Weight', cup: Math.round((ICING.weight / (ICING.weight + CINNAMON_FOUR.weight * 4)) * 100), total: `${ICING.weight + CINNAMON_FOUR.weight * 4} g in all` },
          ].map((r) => (
            <div key={r.k}>
              <div className="flex justify-between gap-3 text-[14.5px]">
                <span className={`font-semibold ${INK}`}>{r.k}</span>
                <span className={`shrink-0 ${MUTED}`}>{r.total}</span>
              </div>
              <div className="mt-1.5 flex h-5 overflow-hidden" aria-hidden="true">
                <span className="bg-[#D1D5DB]" style={{ width: `${100 - r.cup}%` }} />
                <span className="grid place-items-center bg-navy text-[11px] font-bold text-white" style={{ width: `${r.cup}%` }}>
                  {r.cup}%
                </span>
              </div>
              <p className="sr-only">
                The icing cup is {r.cup}% of the order’s {r.k.toLowerCase()}.
              </p>
            </div>
          ))}
          <p className={`text-[12.5px] ${MUTED}`}>Blue is the icing cup; gray is the 16 bites.</p>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The icing cup weighs about a fifth of the order and carries about a fifth of the calories, but{' '}
            {icingSugarShare}% of the added sugar: {ICING.added} g, against {bitesAdded} g across all sixteen bites. One cup
            on its own is {pctDv(ICING.added, DAILY_VALUE.addedSugars)}% of the 50 g daily value, and the whole order{' '}
            {pctDv(orderAdded, DAILY_VALUE.addedSugars)}%.
          </p>
          <p>
            So the cup decides how sweet this dessert is. Leave it on the side and the bites are a lightly sweet bread,{' '}
            {bitesAdded} g of added sugar for the lot. Use it all and the order carries {orderAdded} g, more added sugar than two
            chocolate lava cakes; the{' '}
            <Link href="/menus-prices/lava-cake-flight" className={LINK}>
              Lava Cake Flight page
            </Link>{' '}
            has the cake figures.
          </p>
        </div>
      </section>

      {/* Cinnamon against the savory bites */}
      <Photo
        src="/images/menu/cinnamon-twists.jpg"
        alt="Cinnamon sugar dough pieces with a small bowl of icing dip"
        title="The cup counts as four bites"
        layout="right"
        tone="white"
      >
        Four bites are 230 calories and the icing cup is 220. Two people who share the box and finish the cup have about 570 calories each; without it, 460.
      </Photo>

      <section aria-labelledby="flavors" className={`${WHITE} ${BAND}`}>
        <Head id="flavors" title="Cinnamon or Garlic, same price" sub="Four pieces of each. Calories from the cart; sodium and sugar from the guide." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5" />
                <th scope="col" className="px-4 py-3 text-right text-navy-dark sm:px-5">Cinnamon</th>
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Garlic</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {[
                ['Price, 16 pieces', usd(price), usd(garlic.price)],
                ['Calories, 4 pieces', String(calFour), String(GARLIC_FOUR.cal)],
                ['Sodium, 4 pieces', `${CINNAMON_FOUR.sodium} mg`, `${GARLIC_FOUR.sodium} mg`],
                ['Cup in the cart listing', 'Sweet Icing', 'None listed'],
              ].map(([k, a, b]) => (
                <tr key={k}>
                  <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>{k}</th>
                  <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{a}</td>
                  <td className="px-4 py-3 text-right sm:px-5">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          At the same {usd(price)}, the cinnamon version is 20 calories heavier per four pieces and a little lower in sodium,
          and it is the one listed with a cup. Dipping cups were $0.99 each in the cart if you want one with the savory
          bites; the{' '}
          <Link href="/menus-prices/bread-bites" className={LINK}>
            Bread Bites page
          </Link>{' '}
          covers those and their dips.
        </p>
      </section>

      {/* Order sizes and deals */}
      <section aria-labelledby="deals" className={`${GRAY} ${BAND}`}>
        <Head id="deals" title="16, 32, and the “2 for” price" />
        <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { k: '16 pieces', v: usd(price), n: `${Math.round(perPiece * 100)}¢ a piece, checked` },
            { k: '2 × 16 pieces', v: '$11.98', n: 'Shown in the cart; no saving' },
            { k: '32 pieces', v: usd(MIX_MATCH), n: `${Math.round(mmPerPiece * 100)}¢ a piece, Mix & Match, announced` },
          ].map((c, i) => (
            <div key={c.k} className={`${EDGE} ${i === 2 ? 'border-navy bg-navy-soft' : WHITE} p-5 text-center`}>
              <p className={`text-[12.5px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.8rem] font-extrabold tabular-nums ${INK}`}>{c.v}</p>
              <p className={`text-[13px] leading-snug ${SOFT}`}>{c.n}</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The cart’s “2 for $11.98” line is not a discount: it is two orders at {usd(price)}. The better route, if your
            store follows {BRAND.name} {LAUNCHED} announcement, is the 32-piece order, which the announcement puts in Mix{' '}
            {'&'} Match at {usd(MIX_MATCH)} when you choose two or more items. That would be about{' '}
            {Math.round(mmPerPiece * 100)} cents a piece instead of {Math.round(perPiece * 100)}.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            We have not seen the 32-piece order in a cart, so we cannot say how many icing cups it includes or whether
            your store’s Mix {'&'} Match price matches. Build the order and check the total.
          </p>
        </div>
      </section>

      {/* History and the old Twists */}
      <section aria-labelledby="history" className={`${WHITE} ${BAND}`}>
        <Head id="history" title="From Twists to Bites" sub={`${BRAND.name} own releases, plus the 2020 and 2025 nutrition guides.`} />
        <ol className="mx-auto mt-8 max-w-3xl space-y-4">
          {[
            { when: TWISTS_LAUNCHED, what: 'Bread Twists launch in Parmesan, Garlic and Cinnamon. The cinnamon version is sprinkled with cinnamon and sugar and served with sweet icing, made with the Handmade Pan dough, and sold in the $5.99 Mix & Match of the time.' },
            { when: '2025', what: 'News coverage reports the Bread Twists leaving the menu. We have not seen a Domino’s statement on the date.' },
            { when: LAUNCHED, what: 'Cinnamon and Garlic Bread Bites launch next to Parmesan: buttery-tasting dough, a cinnamon-and-sugar topping, and a Sweet Icing dip cup.' },
          ].map((e) => (
            <li key={e.when} className={`grid gap-1 ${EDGE} ${GRAY} p-4 sm:grid-cols-[9rem_1fr] sm:gap-4 sm:p-5`}>
              <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-navy-dark">{e.when}</span>
              <span className={`text-[15px] leading-relaxed ${BODY}`}>{e.what}</span>
            </li>
          ))}
        </ol>
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14.5px] sm:text-[15px]">
            <caption className={`${GRAY} border-b border-[#E5E7EB] px-5 py-3 text-left text-[14px] font-bold ${INK}`}>
              Old Twists against new Bites, per 100 g
            </caption>
            <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-4 py-3 sm:px-5" />
                <th scope="col" className="px-4 py-3 text-right sm:px-5">Twists, 2020</th>
                <th scope="col" className="px-4 py-3 text-right text-navy-dark sm:px-5">Bites, 2025</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              <tr>
                <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>Calories</th>
                <td className="px-4 py-3 text-right sm:px-5">{Math.round((TWISTS_TWO.cal / TWISTS_TWO.weight) * 100)}</td>
                <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{Math.round((calFour / CINNAMON_FOUR.weight) * 100)}</td>
              </tr>
              <tr>
                <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>Added sugar</th>
                <td className="px-4 py-3 text-right sm:px-5">{((TWISTS_TWO.added / TWISTS_TWO.weight) * 100).toFixed(1)} g</td>
                <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{((CINNAMON_FOUR.added / CINNAMON_FOUR.weight) * 100).toFixed(1)} g</td>
              </tr>
              <tr>
                <th scope="row" className={`px-4 py-3 font-semibold sm:px-5 ${INK}`}>Icing cup</th>
                <td className="px-4 py-3 text-right sm:px-5">{ICING.cal} cal, {ICING.added} g</td>
                <td className={`px-4 py-3 text-right font-bold sm:px-5 ${INK}`}>{ICING.cal} cal, {ICING.added} g</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Weight for weight, the new bites and the old twists are close to the same bread: about{' '}
          {Math.round((calFour / CINNAMON_FOUR.weight) * 100)} calories per 100 g against{' '}
          {Math.round((TWISTS_TWO.cal / TWISTS_TWO.weight) * 100)}, with slightly less sugar in the bites. The icing cup
          has not changed between the two guides. What changed is the shape, and with it the count: sixteen bites to an
          order, where reviews at launch counted eight twists.
        </p>
      </section>

      <AllergenFacts head={<Head id="allergens" title="Allergens, bites and cup" />} variant="list" tone="gray">
        <p>
          The guide marks Cinnamon Bread Bites for milk, soy and wheat, the same as the Garlic and Parmesan bites. The
          Sweet Icing cup has a row of its own and is marked for milk only, so leaving it out does not remove any mark
          the bites do not already carry.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Ingredients vary by supplier and kitchens are shared, the guide notes. With a serious allergy, ask the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" title="A cheap order that earns full points" />} name="Cinnamon Bread Bites" price={price} variant="bar" tone="white">
        <p>
          Dessert on its own still counts. At {usd(price)}, a Cinnamon Bread Bites order clears the reported $5 minimum and
          earns the same 10 points as a large pizza order, about {rewardPct(price)}% of what you paid. Placed as the one
          order of the day, it is one of the best points-per-dollar orders on the menu.
        </p>
      </RewardsMath>

      {/* FAQ with question icons */}
      <section aria-labelledby="faq" className={`${GRAY} ${BAND}`}>
        <Head id="faq" title="Cinnamon Bread Bites questions" />
        <div className="mx-auto mt-8 grid max-w-4xl gap-x-8 gap-y-6 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.question} className="flex gap-3">
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <h3 className={`text-[16px] font-bold leading-snug ${INK}`}>{f.question}</h3>
                <p className={`mt-1.5 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
              </div>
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
          <dl className={`mt-4 grid gap-3 text-[14.5px] leading-relaxed sm:grid-cols-3`}>
            {[
              ['Checked', `${usd(price)}, ${calFour} calories per 4 pieces, the icing cup’s ${ICING.cal}, the 2 for $11.98 line and Garlic Bread Bites at ${usd(garlic.price)}: carryout cart, ${PRICE_SOURCE.store}, ${checkedOn}.`],
              ['Published', `Weight, sodium, added sugar and allergen marks for the bites and the cup: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}.`],
              ['Announced', `Launch, the cinnamon-and-sugar topping, 16 and 32-piece orders and Mix & Match for 32 pieces: ${BRAND.name}, ${LAUNCHED}. Bread Twists: ${BRAND.name}, ${TWISTS_LAUNCHED}; twist nutrition from the July 2020 guide.`],
            ].map(([k, v]) => (
              <div key={k} className={`${EDGE} ${GRAY} p-4`}>
                <dt className={`text-[12.5px] font-bold uppercase tracking-[0.08em] text-navy-dark`}>{k}</dt>
                <dd className={`mt-1 ${SOFT}`}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link
          href="/menus-prices/two-liter-soda"
          className={`group mx-auto flex max-w-3xl items-center justify-between gap-4 ${EDGE} border-l-4 border-l-navy p-5 transition hover:border-navy`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Something to drink</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>2-liter sodas, by the ounce</span>
          </span>
          <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
          { href: '/menus-prices/lava-cake-flight', label: 'Lava Cake Flight' },
          { href: '/menus-prices/two-liter-soda', label: '2-liter soda' },
          { href: '/menus-prices/stuffed-cheesy-bread', label: 'Stuffed Cheesy Bread' },
        ]}
      />
    </PageShell>
  );
}
