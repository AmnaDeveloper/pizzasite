import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { CHICKEN_WINGS_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, aUsd, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * 8-piece wings. Prices and calories from the Columbus cart (per 4 pieces).
 * Weight, sodium, sugars and protein per 4 pieces from Domino’s Nutrition Guide
 * (September 2025). Only the four flavors that were in the cart are shown.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = CHICKEN_WINGS_UPDATED;
const PIECES = 8;

const FLAVORS: { name: string; cart: string; weight: number; sodium: number; carbs: number; added: number; protein: number }[] = [
  { name: 'Plain', cart: '8-piece Plain Wings', weight: 91, sodium: 720, carbs: 8, added: 0, protein: 14 },
  { name: 'Hot Buffalo', cart: '8-piece Hot Buffalo Wings', weight: 119, sodium: 1520, carbs: 9, added: 0, protein: 15 },
  { name: 'Honey BBQ', cart: '8-piece Honey BBQ Wings', weight: 119, sodium: 940, carbs: 22, added: 12, protein: 15 },
  { name: 'Sweet Mango Habanero', cart: '8-piece Sweet Mango Habanero Wings', weight: 119, sodium: 790, carbs: 21, added: 10, protein: 15 },
];

/* Dipping cups often paired with wings, same guide; both were in the cart. */
const DIPS = [
  { name: 'Blue Cheese', cal: 200, marks: 'egg and milk' },
  { name: 'Ranch', cal: 160, marks: 'egg and milk' },
];

/* A large cheese slice in the same guide: protein 5 (crust) + 6 (cheese). */
const CHEESE_SLICE_PROTEIN = 11;

function Head({ id, title, kicker, sub }: { id: string; title: string; kicker: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand">{kicker}</p>
      <h2 id={id} className={`mt-1.5 inline-block border-b-[3px] border-navy pb-1 text-[1.55rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.95rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mt-3 text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function ChickenWingsPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const dipPrice = verified.items.find((x) => x.section === 'Extras' && x.name.startsWith('Dipping cups'))!.price;
  const cheesePizza = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const cheeseSlice = parseInt(verified.items.find((x) => x.name === 'Large (14") Hand Tossed Pizza (cheese)')!.calories ?? '', 10);

  const flavors = FLAVORS.map((f) => {
    const row = verified.items.find((x) => x.name === f.cart);
    if (!row) throw new Error(`Missing cart row: ${f.cart}`);
    const four = parseInt(row.calories ?? '', 10);
    return { ...f, price: row.price, four, order: four * 2, sodiumOrder: f.sodium * 2 };
  });
  const price = flavors[0].price;
  const plain = flavors[0];
  const buffalo = flavors.find((f) => f.name === 'Hot Buffalo')!;
  const bbq = flavors.find((f) => f.name === 'Honey BBQ')!;
  const perWing = price / PIECES;
  const maxSodium = Math.max(...flavors.map((f) => f.sodiumOrder));

  const pizzaCal = cheeseSlice * 8;
  const pizzaProtein = CHEESE_SLICE_PROTEIN * 8;

  const faqs: Faq[] = [
    {
      question: `How much are wings at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for 8 pieces, in every flavor we checked, from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. That is about ${usd(perWing)} a wing.`,
    },
    {
      question: `Does ${BRAND.name} sell more than 8 wings?`,
      answer: `The cart we checked offered the 8-piece box at ${usd(price)}. Older news coverage mentions other counts, but the reports disagree with each other, so we have not listed or priced any. If you need more, order two boxes or check the counts your store shows.`,
    },
    {
      question: 'Are these bone-in wings?',
      answer: `Yes. ${BRAND.name} ${GUIDE_DATE} nutrition guide lists these wings separately from its Boneless Chicken. For a boneless option at a lower price, see Loaded Chicken.`,
    },
    {
      question: 'Which wing flavor has the fewest calories?',
      answer: `Plain, at ${plain.four} calories per 4 pieces in the cart, so ${plain.order} for all eight. Hot Buffalo is close at ${buffalo.four}; Honey BBQ and Sweet Mango Habanero are ${bbq.four} per 4.`,
    },
    {
      question: 'How much sodium is in Hot Buffalo wings?',
      answer: `${buffalo.sodium.toLocaleString('en-US')} mg per 4 pieces in the ${GUIDE_DATE} nutrition guide, so ${buffalo.sodiumOrder.toLocaleString('en-US')} mg for an 8-piece order, ${pctDv(buffalo.sodiumOrder, DAILY_VALUE.sodium)}% of the 2,300 mg daily value. Plain wings are ${plain.sodium} mg per 4.`,
    },
    {
      question: 'How much sugar is in Honey BBQ wings?',
      answer: `The guide lists ${bbq.added} g of added sugar per 4 pieces, so ${bbq.added * 2} g for eight, which is ${pctDv(bbq.added * 2, DAILY_VALUE.addedSugars)}% of the 50 g daily value. Plain and Hot Buffalo list none.`,
    },
    {
      question: 'Are wings or a second pizza better value?',
      answer: `On food per dollar, the pizza wins easily: a ${usd(cheesePizza)} large cheese is ${pizzaCal.toLocaleString('en-US')} calories against ${plain.order} for ${usd(price)} of plain wings. Wings win on protein per calorie, not per dollar.`,
    },
    {
      question: 'Do the wings contain common allergens?',
      answer: 'None of the four flavors in our cart is marked in the guide’s allergen table for egg, fish, milk, soy, wheat, nuts or sesame. The Blue Cheese and Ranch dips are marked for egg and milk, and the kitchen is shared.',
    },
    {
      question: 'Do wings come with a dip?',
      answer: `The cart listed dipping cups separately at ${usd(dipPrice)} each. A Blue Cheese cup adds ${DIPS[0].cal} calories and Ranch ${DIPS[1].cal}.`,
    },
    {
      question: 'Do wings earn Rewards points?',
      answer: `A signed-in order of the reported $5 minimum or more earns 10 points, so ${aUsd(price)} wings order does, about ${rewardPct(price)}% back at our estimate. Wings added to a pizza order earn no extra points.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Wings Price: ${usd(price)} for 8, by Flavor`}
      description={`${BRAND.name} 8-piece wings were ${usd(price)} in every flavor. Calories, sodium and sugar by sauce, and how they compare with a pizza.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: light red, with a sodium scale by sauce */}
      <header className="bg-navy-soft px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand-dark">Chicken · 8 pieces</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Wings Price: {usd(price)} for 8, by Flavor
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              Eight wings were <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name} we checked in
              Columbus, Ohio, whichever of the four flavors you pick. That is about {usd(perWing)} a wing. The sauce does not
              change the price, but it changes almost everything else.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className={`${WHITE} ${EDGE} p-5 sm:p-6`}>
            <figcaption className={`text-[12.5px] font-bold uppercase tracking-[0.12em] ${MUTED}`}>Sodium in an 8-piece order</figcaption>
            <ul className="mt-4 space-y-3">
              {flavors.map((f) => (
                <li key={f.name}>
                  <div className="flex justify-between text-[14px]">
                    <span className={`font-semibold ${INK}`}>{f.name}</span>
                    <span className={`font-bold tabular-nums ${INK}`}>{f.sodiumOrder.toLocaleString('en-US')} mg</span>
                  </div>
                  <div className="relative mt-1 h-3 bg-[#F3F4F6]">
                    <span
                      className={`absolute inset-y-0 left-0 ${f.sodiumOrder > DAILY_VALUE.sodium ? 'bg-brand' : 'bg-navy'}`}
                      style={{ width: `${(f.sodiumOrder / maxSodium) * 100}%` }}
                    />
                    <span className="absolute inset-y-[-4px] w-0.5 bg-[#374151]" style={{ left: `${(DAILY_VALUE.sodium / maxSodium) * 100}%` }} aria-hidden="true" />
                  </div>
                </li>
              ))}
            </ul>
            <p className={`mt-4 text-[12.5px] ${MUTED}`}>The line is the 2,300 mg daily value. {GUIDE_DATE} nutrition guide.</p>
          </figure>
        </div>
      </header>

      {/* Per wing */}
      <section aria-labelledby="per-wing" className={`${WHITE} ${BAND}`}>
        <Head id="per-wing" kicker="Per wing" title="One wing, by flavor" sub="The cart prints calories per 4 pieces; these are divided by four." />
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {flavors.map((f) => (
            <div key={f.name} className={`${EDGE} ${GRAY} p-4`}>
              <p className={`text-[14px] font-extrabold leading-tight ${INK}`}>{f.name}</p>
              <dl className={`mt-3 space-y-1 text-[13.5px] ${SOFT}`}>
                <div className="flex justify-between"><dt>Price</dt><dd className={`font-bold tabular-nums ${INK}`}>{usd(perWing)}</dd></div>
                <div className="flex justify-between"><dt>Calories</dt><dd className={`font-bold tabular-nums ${INK}`}>{f.four / 4}</dd></div>
                <div className="flex justify-between"><dt>Protein</dt><dd className="font-bold tabular-nums">{(f.protein / 4).toFixed(1)} g</dd></div>
                <div className="flex justify-between"><dt>Sodium</dt><dd className="font-bold tabular-nums">{f.sodium / 4} mg</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          At {usd(perWing)} a wing, an 8-piece box gives the least food per dollar of anything on our non-pizza ranking: plain wings give about{' '}
          {Math.round(plain.order / price)} calories per dollar, against {Math.round(pizzaCal / cheesePizza)} for a large
          cheese pizza. The{' '}
          <Link href="/menus-prices/bread-bites" className={LINK}>
            Bread Bites page
          </Link>{' '}
          ranks every non-pizza item this way, and wings come last.
        </p>
      </section>

      {/* What the sauce adds */}
      <section aria-labelledby="sauce" className={`${GRAY} ${BAND}`}>
        <Head id="sauce" kicker="Sauce" title="What the sauce adds to plain wings" sub="Per 4 pieces, against plain. Calories from the cart; the rest from the guide." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE} ${WHITE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">Sauce</th>
                <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">Weight</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Calories</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Sodium</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Added sugar</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {flavors.slice(1).map((f) => {
                const d = (n: number, unit: string) => (n > 0 ? `+${n}${unit}` : n === 0 ? '0' : `${n}${unit}`);
                return (
                  <tr key={f.name}>
                    <th scope="row" className={`px-3 py-3 font-semibold sm:px-5 ${INK}`}>{f.name}</th>
                    <td className="hidden px-3 py-3 text-right sm:table-cell sm:px-5">{d(f.weight - plain.weight, ' g')}</td>
                    <td className="px-3 py-3 text-right sm:px-5">{d(f.four - plain.four, '')}</td>
                    <td className={`px-3 py-3 text-right sm:px-5 ${f.sodium - plain.sodium >= 500 ? 'font-bold text-brand-dark' : ''}`}>{d(f.sodium - plain.sodium, ' mg')}</td>
                    <td className={`px-3 py-3 text-right sm:px-5 ${f.added >= 10 ? 'font-bold text-brand-dark' : ''}`}>{d(f.added - plain.added, ' g')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Each sauce adds {bbq.weight - plain.weight} g to four wings, but what comes with it differs. Hot Buffalo adds
            only {buffalo.four - plain.four} calories and no sugar, yet more than doubles the sodium:{' '}
            {buffalo.sodiumOrder.toLocaleString('en-US')} mg for eight wings, {pctDv(buffalo.sodiumOrder, DAILY_VALUE.sodium)}%
            of the daily value in one box.
          </p>
          <p>
            Honey BBQ and Sweet Mango Habanero go the other way: {bbq.four - plain.four} more calories per four wings, mostly
            from sugar. Eight Honey BBQ wings carry {bbq.added * 2} g of added sugar, about{' '}
            {pctDv(bbq.added * 2, DAILY_VALUE.addedSugars)}% of the daily value, the same as four slices of the{' '}
            <Link href="/menus-prices/memphis-bbq-chicken" className={LINK}>
              Memphis BBQ Chicken pizza
            </Link>{' '}
            at 6 g a slice. Plain is the lowest of the four on all three counts.
          </p>
        </div>
      </section>

      {/* Wings or pizza */}
      <Photo
        src="/images/menu/chicken-wings.jpg"
        alt="Plate of roasted chicken wings with a ranch dip"
        title="Eight wings is a small plate"
        layout="right"
        tone="gray"
      >
        At $1.37 a wing, eight plain wings are 500 calories in all. Two people get four each, which is a starter and not a meal.
      </Photo>

      <section aria-labelledby="versus" className={`${WHITE} ${BAND}`}>
        <Head id="versus" kicker="Compared" title="Wings or a second pizza?" sub={`For ${usd(cheesePizza - price)} more than a box of wings, a large cheese pizza. Checked prices.`} />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            { k: '8 plain wings', p: price, cal: plain.order, prot: plain.protein * 2, tone: 'border-t-brand' },
            { k: 'Large cheese pizza', p: cheesePizza, cal: pizzaCal, prot: pizzaProtein, tone: 'border-t-navy' },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} border-t-4 ${c.tone} ${GRAY} p-6`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.9rem] font-extrabold tabular-nums ${INK}`}>{usd(c.p)}</p>
              <dl className={`mt-3 space-y-1.5 text-[14.5px] ${BODY}`}>
                <div className="flex justify-between"><dt>Calories</dt><dd className={`font-bold tabular-nums ${INK}`}>{c.cal.toLocaleString('en-US')}</dd></div>
                <div className="flex justify-between"><dt>Calories per dollar</dt><dd className="font-bold tabular-nums">{Math.round(c.cal / c.p)}</dd></div>
                <div className="flex justify-between"><dt>Protein</dt><dd className="font-bold tabular-nums">{c.prot} g</dd></div>
                <div className="flex justify-between"><dt>Protein per 100 calories</dt><dd className="font-bold tabular-nums">{((c.prot / c.cal) * 100).toFixed(1)} g</dd></div>
              </dl>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            As an add-on to a pizza order, wings are the costly way to feed more people: {usd(cheesePizza - price)} more
            buys a second large with {(pizzaCal - plain.order).toLocaleString('en-US')} more calories. Where wings win is
            density. Plain wings give about {((plain.protein * 2 / plain.order) * 100).toFixed(1)} g of protein per 100
            calories against {((pizzaProtein / pizzaCal) * 100).toFixed(1)} g for the cheese pizza, so they suit someone
            counting protein rather than someone feeding a group.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            Pizza protein adds the guide’s crust and cheese rows for a large cheese slice; wing protein is the guide’s plain
            wing figure.
          </p>
        </div>
      </section>

      {/* Dips */}
      <section aria-labelledby="dips" className={`${GRAY} ${BAND}`}>
        <Head id="dips" kicker="Dips" title="The dip can cost more calories than the sauce" />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {DIPS.map((d) => (
            <div key={d.name} className={`${EDGE} ${WHITE} p-5`}>
              <p className={`text-[15px] font-extrabold ${INK}`}>{d.name} cup</p>
              <p className="mt-2 text-[2rem] font-extrabold leading-none tabular-nums text-brand">+{d.cal}</p>
              <p className={`mt-1 text-[13px] ${SOFT}`}>
                calories, {usd(dipPrice)}. Plain wings with it: {(plain.order + d.cal).toLocaleString('en-US')} for the box.
              </p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          A Blue Cheese cup adds {DIPS[0].cal} calories to a box of plain wings, about{' '}
          {Math.round((DIPS[0].cal / plain.order) * 100)}% more, which is several times what the Hot Buffalo sauce adds to
          the wings themselves. Ranch adds {DIPS[1].cal}. Both cups are also where the allergen marks come in, as the next
          section shows.
        </p>
      </section>

      <AllergenFacts head={<Head id="allergens" kicker="Allergens" title="Wings without allergen marks" />} contains={[]} variant="list" tone="white">
        <p>
          In the guide’s allergen table, none of the four flavors in our cart, Plain, Hot Buffalo, Honey BBQ and Sweet Mango
          Habanero, is marked for any of the seven columns. That sets wings apart from every pizza and bread on this site,
          which are all marked for wheat. The marks arrive with the dips: Blue Cheese and Ranch cups are marked for egg and
          milk.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Not marked is not a guarantee. The guide says ingredients vary by supplier and kitchens are shared, so with a
          serious allergy talk to the store before ordering.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" kicker="Rewards" title="Points on a wings order" />} name="8-piece wings" price={price} variant="cards" tone="gray">
        <p>
          A box of wings on its own passes the reported $5 minimum and earns 10 points, about {rewardPct(price)}% of the
          price back. Wings added to a pizza in the same order do not earn a second set, so if you would order wings on
          another day anyway, that separate order is the one that earns.
        </p>
      </RewardsMath>

      {/* FAQ, Q and A with dashed rules */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <Head id="faq" kicker="FAQ" title="Wings questions" />
        <div className="mx-auto mt-8 max-w-3xl">
          {faqs.map((f) => (
            <div key={f.question} className="border-b border-dashed border-[#D1D5DB] py-5 first:pt-0">
              <h3 className={`text-[16.5px] font-bold leading-snug ${INK}`}>
                <span className="mr-2 text-brand">Q.</span>{' '}
                {f.question}
              </h3>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>
                <span className={`mr-2 font-bold ${MUTED}`}>A.</span>{' '}
                {f.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${GRAY} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Where the numbers come from
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Checked', `${usd(price)} and calories per 4 pieces for each flavor, the cheese pizza at ${usd(cheesePizza)}, and dip cups at ${usd(dipPrice)}, all copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}.`],
              ['Published', `Weight, sodium, added sugar, protein, dip calories and allergen marks: ${BRAND.name} Nutrition Guide, ${GUIDE_DATE}. Daily values from the FDA.`],
              ['Left out', 'Mild Buffalo and Garlic Parmesan wings are in the guide but were not in our cart, so they are not compared here.'],
            ].map(([k, v]) => (
              <li key={k} className={`${EDGE} ${WHITE} p-4 text-[14px] leading-relaxed`}>
                <p className={`text-[12.5px] font-bold uppercase tracking-[0.08em] ${INK}`}>{k}</p>
                <p className={`mt-1 ${SOFT}`}>{v}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link
          href="/menus-prices/loaded-chicken"
          className={`group mx-auto flex max-w-3xl items-center justify-between gap-4 ${EDGE} border-l-4 border-l-brand p-5 transition hover:border-brand`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Boneless option</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>Loaded Chicken prices and calories</span>
          </span>
          <ArrowRight className="h-5 w-5 text-brand-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/loaded-chicken', label: 'Loaded Chicken' },
          { href: '/menus-prices/memphis-bbq-chicken', label: 'Memphis BBQ Chicken' },
          { href: '/menus-prices/stuffed-cheesy-bread', label: 'Stuffed Cheesy Bread' },
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
        ]}
      />
    </PageShell>
  );
}
