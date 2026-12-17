import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight, Coins, Droplet, Info, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { BREAD_BITES_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, checkedPrice, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * 16-piece Bread Bites. Prices and calories from the Columbus cart. Weight,
 * sodium and the dipping cup figures from Domino's Nutrition Guide
 * (September 2025). Every dip listed was in the cart at the same price.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = BREAD_BITES_UPDATED;
const PIECES = 16;

/* Four pieces, same guide. */
const FOUR = {
  garlic: { weight: 62, calories: 210, sodium: 200, satFat: 4, protein: 5 },
  parmesan: { weight: 63, calories: 210, sodium: 220, satFat: 4.5, protein: 5 },
};

/* One dipping cup, same guide. Only cups that were also in the cart. */
const DIPS: { name: string; calories: number; sodium: number }[] = [
  { name: 'Garlic', calories: 250, sodium: 170 },
  { name: 'Sweet Icing', calories: 220, sodium: 110 },
  { name: 'Blue Cheese', calories: 200, sodium: 270 },
  { name: 'Ranch', calories: 160, sodium: 300 },
  { name: 'Nacho Cheese', calories: 120, sodium: 830 },
  { name: 'Sweet Mango Habanero', calories: 70, sodium: 65 },
  { name: 'Marinara', calories: 30, sodium: 290 },
  { name: 'Hot Buffalo', calories: 15, sodium: 860 },
];

function Head({ icon: Icon, id, title, sub }: { icon: LucideIcon; id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-navy-soft">
        <Icon className="h-6 w-6 text-navy-dark" aria-hidden="true" />
      </span>
      <h2 id={id} className={`mt-4 text-[1.6rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[2rem]`}>
        {title}
      </h2>
      {sub ? <p className={`mx-auto mt-2 max-w-xl text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

export default function BreadBitesPage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const price = checkedPrice('16-Piece Garlic Bread Bites');
  const parmPrice = checkedPrice('16-Piece Parmesan Bread Bites');
  const dipPrice = verified.items.find((x) => x.section === 'Extras' && x.name.startsWith('Dipping cups'))!.price;
  const cheese = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const calFour = parseInt(verified.items.find((x) => x.name === '16-Piece Garlic Bread Bites')!.calories ?? '', 10);

  const perPiece = price / PIECES;
  const calPerPiece = calFour / 4;
  const orderCal = calFour * (PIECES / 4);
  const orderGrams = FOUR.garlic.weight * (PIECES / 4);
  const orderSodium = FOUR.garlic.sodium * (PIECES / 4);
  const perDollar = Math.round(orderCal / price);
  const cheeseSliceCal = parseInt(verified.items.find((x) => x.name === 'Large (14") Hand Tossed Pizza (cheese)')!.calories ?? '', 10);
  const cheesePerDollar = Math.round((cheeseSliceCal * 8) / cheese);

  // Cheapest food in the cart: every section except drinks and extras.
  const food = verified.items.filter((x) => !['Drinks', 'Extras'].includes(x.section)).sort((a, b) => a.price - b.price);
  const cheapest = food[0];
  const isCheapest = cheapest.price === price;

  const garlicDip = DIPS[0];
  const marinara = DIPS.find((d) => d.name === 'Marinara')!;
  const maxDip = Math.max(...DIPS.map((d) => d.calories), calFour);

  // Non-pizza items in the cart whose whole-item calories the cart makes clear.
  const sides = [
    { name: 'Cinnamon Bread Bites, with icing', cart: '16-Piece Cinnamon Bread Bites (with icing)', cal: 230 * 4 + 220 },
    { name: 'Garlic or Parmesan Bread Bites', cart: '16-Piece Garlic Bread Bites', cal: calFour * 4 },
    { name: 'Lava Cake Flight, 3 cakes', cart: 'Build Your Own Lava Cake Flight (3 cakes)', cal: 360 * 3 },
    { name: 'Chicken Bacon Ranch Sandwich', cart: 'Chicken Bacon Ranch Sandwich', cal: 470 * 2 },
    { name: '5-Cheese Mac & Cheese', cart: '5-Cheese Mac & Cheese', cal: 830 },
    { name: 'Philly Cheese Steak Sandwich', cart: 'Philly Cheese Steak', cal: 370 * 2, section: 'Sandwiches' },
    { name: 'Chicken Alfredo Pasta', cart: 'Chicken Alfredo Pasta', cal: 590 },
    { name: 'Honey BBQ Wings, 8 pieces', cart: '8-piece Honey BBQ Wings', cal: 310 * 2 },
    { name: 'Plain Wings, 8 pieces', cart: '8-piece Plain Wings', cal: 250 * 2 },
  ]
    .map((x) => {
      const row = verified.items.find((r) => r.name === x.cart && (!x.section || r.section === x.section));
      if (!row) throw new Error(`Missing cart row: ${x.cart}`);
      return { ...x, price: row.price, perDollar: Math.round(x.cal / row.price) };
    })
    .sort((a, b) => b.perDollar - a.perDollar);
  const maxSide = sides[0].perDollar;
  const myRank = sides.findIndex((x) => x.cart === '16-Piece Garlic Bread Bites') + 1;

  const groups = [2, 4, 8].map((n) => ({ n, each: PIECES / n, cost: price / n, cal: calPerPiece * (PIECES / n) }));

  const faqs: Faq[] = [
    {
      question: `How much are Bread Bites at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for 16 pieces, Garlic or Parmesan, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. That works out to about ${Math.round(perPiece * 100)} cents a piece.`,
    },
    {
      question: 'How many calories are in Bread Bites?',
      answer: `${calFour} per 4 pieces as printed in the cart, so about ${calPerPiece} a piece and ${orderCal} for all 16. Garlic and Parmesan are the same.`,
    },
    {
      question: 'Which dip has the fewest calories?',
      answer: `Of the cups in the ${GUIDE_DATE} nutrition guide that were also in the cart, Hot Buffalo is lowest at 15 calories and Marinara next at ${marinara.calories}. The Garlic cup is ${garlicDip.calories}, more than four Bread Bites (${calFour}).`,
    },
    {
      question: 'Garlic or Parmesan Bread Bites?',
      answer: `They were the same price (${usd(parmPrice)}) and the same calories in the cart. In the nutrition guide the Parmesan has ${FOUR.parmesan.sodium - FOUR.garlic.sodium} mg more sodium per 4 pieces (${FOUR.parmesan.sodium} against ${FOUR.garlic.sodium}). Pick by taste.`,
    },
    {
      question: 'How many people do 16 Bread Bites serve?',
      answer: `As a side, four people get four pieces each for about ${usd(price / 4)} a person, or eight people get two each for about ${usd(price / 8)}.`,
    },
    {
      question: 'Can I get 32 Bread Bites?',
      answer: `${BRAND.name} said in September 2025 that Bread Bites come in 16 or 32 pieces, with the 32-piece order included in Mix & Match at $6.99 each for two or more items. That is about 22 cents a piece against ${Math.round(perPiece * 100)} for 16 at ${usd(price)}. The cart we checked showed only the 16-piece order.`,
    },
    {
      question: 'Do Bread Bites contain dairy?',
      answer: 'Yes. The guide marks both Garlic and Parmesan Bread Bites for milk, soy and wheat. The dipping cups are listed separately and some carry their own marks, so check the cup too.',
    },
    {
      question: 'Do Bread Bites earn rewards points?',
      answer: `They can. Rewards are reported as 10 points for a signed-in order of $5 or more, and ${usd(price)} clears that, so a Bread Bites order earns the same points as a large pizza order: about ${rewardPct(price)}% of the price back at our estimate.`,
    },
    {
      question: 'Do Bread Bites come with a dip?',
      answer: `The cart priced dipping cups separately at ${usd(dipPrice)} each, so add one to the order if you want it.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Bread Bites Price, Calories and Dips`}
      description={`16 ${BRAND.name} Bread Bites were ${usd(price)}, about ${Math.round(perPiece * 100)} cents a piece. Calories, and which dip doubles them.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: 16 pieces as a grid */}
      <header className="bg-navy-soft px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-navy-dark">Breads · 16 pieces</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Bread Bites Price, Calories and Dips
            </h1>
            <p className={`mt-5 max-w-xl text-[17px] leading-[1.75] ${BODY}`}>
              Sixteen Garlic or Parmesan Bread Bites were <strong className={INK}>{usd(price)}</strong> before tax at the{' '}
              {BRAND.name} we checked in Columbus, Ohio, {isCheapest ? 'the cheapest food item in the cart' : 'one of the cheapest items'}.
              The bites themselves are {calFour} calories per four pieces; the dip you add can change that a lot.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className={`mx-auto ${WHITE} ${EDGE} p-6 text-center`}>
            <div className="grid grid-cols-4 gap-2.5" aria-hidden="true">
              {Array.from({ length: PIECES }, (_, i) => (
                <span key={i} className="h-9 w-9 rounded-xl bg-navy-soft ring-2 ring-navy" />
              ))}
            </div>
            <figcaption className="mt-5">
              <span className="block text-[3rem] font-extrabold leading-none tabular-nums text-navy-dark">
                {Math.round(perPiece * 100)}¢
              </span>
              <span className={`mt-1 block text-[13px] font-semibold ${SOFT}`}>a piece, {usd(price)} for 16</span>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Per piece */}
      <section aria-labelledby="piece" className={`${WHITE} ${BAND}`}>
        <Head icon={Coins} id="piece" title="One piece, by the numbers" sub="Price and calories from the cart; weight and sodium from the nutrition guide." />
        <dl className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: 'Price', v: `${Math.round(perPiece * 100)}¢` },
            { k: 'Calories', v: String(calPerPiece) },
            { k: 'Weight', v: `${(FOUR.garlic.weight / 4).toFixed(1)} g` },
            { k: 'Sodium', v: `${FOUR.garlic.sodium / 4} mg` },
          ].map((s) => (
            <div key={s.k} className={`${EDGE} ${GRAY} p-5 text-center`}>
              <dt className={`text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{s.k}</dt>
              <dd className={`mt-1 text-[1.7rem] font-extrabold tabular-nums ${INK}`}>{s.v}</dd>
            </div>
          ))}
        </dl>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The whole order is {orderCal} calories and about {orderGrams} g of bread, with {orderSodium} mg of sodium (
            {pctDv(orderSodium, DAILY_VALUE.sodium)}% of the daily value) and no cholesterol in the guide. That is about{' '}
            {perDollar} calories per dollar.
          </p>
          <p>
            A large cheese pizza still gives more food for the money at {cheesePerDollar} calories per dollar, but Bread
            Bites cost less than half as much, {usd(price)} against {usd(cheese)}, so they are the cheap way to stretch a
            pizza order. See the{' '}
            <Link href="/menus-prices/classic-cheese-pizza" className={LINK}>
              cheese pizza page
            </Link>{' '}
            for how a pizza and Bread Bites combine.
          </p>
        </div>
      </section>

      {/* Against the rest of the non-pizza menu */}
      <section aria-labelledby="menu" className={`${GRAY} ${BAND}`}>
        <Head
          icon={Coins}
          id="menu"
          title="Against the rest of the non-pizza menu"
          sub="Calories per dollar for every side, sandwich, pasta and dessert where the cart made the whole-item calories clear."
        />
        <ol className="mx-auto mt-9 max-w-3xl space-y-2">
          {sides.map((x, i) => {
            const mine = x.cart === '16-Piece Garlic Bread Bites';
            return (
              <li key={x.name} className={`grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 ${EDGE} ${mine ? 'border-navy bg-navy-soft/60' : WHITE} px-4 py-3`}>
                <span className={`text-[13px] font-bold tabular-nums ${MUTED}`}>{i + 1}</span>
                <span className="min-w-0">
                  <span className={`block text-[14.5px] leading-snug ${mine ? `font-extrabold ${INK}` : `font-semibold ${INK}`}`}>{x.name}</span>
                  <span className="mt-1.5 block h-1.5 bg-navy" style={{ width: `${(x.perDollar / maxSide) * 100}%` }} aria-hidden="true" />
                  <span className={`mt-1 block text-[12.5px] ${MUTED}`}>
                    {usd(x.price)}, {x.cal.toLocaleString('en-US')} calories
                  </span>
                </span>
                <span className={`text-right text-[1.1rem] font-extrabold tabular-nums ${INK}`}>
                  {x.perDollar}
                  <span className={`block text-[11px] font-semibold ${MUTED}`}>cal per $</span>
                </span>
              </li>
            );
          })}
        </ol>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Garlic and Parmesan Bread Bites rank number {myRank} on this list. The only item ahead of them is their
            cinnamon sibling at the same {usd(price)}, and most of its lead comes from the 220-calorie icing cup. Every
            sandwich, pasta and box of wings gives less food per dollar, and wings give the least: eight plain wings are
            about a third of the calories per dollar of Bread Bites.
          </p>
          <p className={`text-[14.5px] ${MUTED}`}>
            All prices and calories as printed in the cart, scaled to the whole item (sandwiches are printed per half,
            wings and Bread Bites per four pieces). Stuffed Cheesy Bread is left out because the cart did not show how many
            pieces come in an order.
          </p>
        </div>
      </section>

      {/* Dips */}
      <Photo
        src="/images/menu/garlic-parmesan-breadsticks.jpg"
        alt="Garlic bread pieces with a pot of marinara dipping sauce"
        title="37 cents each"
        layout="left"
        tone="gray"
      >
        Sixteen for $5.99. Four of them are 210 calories, so two people sharing a box get eight each and 420 calories, before any dip.
      </Photo>

      <section aria-labelledby="dips" className={`${WHITE} ${BAND}`}>
        <Head
          icon={Droplet}
          id="dips"
          title="One dip cup can beat four bites"
          sub={`Calories in one dipping cup, from the ${GUIDE_DATE} nutrition guide. Each was ${usd(dipPrice)} in the cart.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${GRAY} p-5 sm:p-6`}>
          <ul className="space-y-2.5">
            {DIPS.map((d) => (
              <li key={d.name} className="grid grid-cols-[8.5rem_1fr_2.75rem] items-center gap-3 sm:grid-cols-[11rem_1fr_3rem]">
                <span className={`text-[13.5px] leading-tight sm:text-[14px] ${BODY}`}>{d.name}</span>
                <span className="relative h-3.5">
                  <span
                    className={`absolute inset-y-0 left-0 ${d.calories > calFour ? 'bg-brand' : 'bg-navy'}`}
                    style={{ width: `${(d.calories / maxDip) * 100}%` }}
                    aria-hidden="true"
                  />
                  <span
                    className="absolute inset-y-[-5px] w-0.5 bg-navy"
                    style={{ left: `${(calFour / maxDip) * 100}%` }}
                    aria-hidden="true"
                  />
                </span>
                <span className={`text-right text-[14px] font-bold tabular-nums ${INK}`}>{d.calories}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-4 border-t border-[#E5E7EB] pt-3 text-[12.5px] ${MUTED}`}>
            The black line is four Bread Bites ({calFour} calories). Red bars are cups with more calories than that.
          </p>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            A Garlic cup adds {garlicDip.calories} calories, so 16 Bread Bites with one come to {orderCal + garlicDip.calories}
            , about {Math.round((garlicDip.calories / orderCal) * 100)}% more than the bites alone. With Marinara the total
            is {orderCal + marinara.calories}. The cup costs the same {usd(dipPrice)} either way.
          </p>
          <p>
            The light dips are heavy on sodium instead: Hot Buffalo has 860 mg in one cup and Nacho Cheese 830 mg, both
            more than all 16 Bread Bites ({orderSodium} mg).
          </p>
        </div>
      </section>

      {/* Groups */}
      <section aria-labelledby="groups" className={`${GRAY} ${BAND}`}>
        <Head icon={Users} id="groups" title="What 16 pieces cost per person" sub="As a side next to pizza. Checked price, before tax." />
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-3">
          {groups.map((gp) => (
            <div key={gp.n} className={`${EDGE} ${WHITE} p-5 text-center`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{gp.n} people</p>
              <div className="mx-auto mt-3 flex max-w-[9rem] flex-wrap justify-center gap-1" aria-hidden="true">
                {Array.from({ length: gp.each }, (_, i) => (
                  <span key={i} className="h-4 w-4 rounded-md bg-navy-soft ring-1 ring-navy" />
                ))}
              </div>
              <p className={`mt-3 text-[13.5px] ${SOFT}`}>{gp.each} pieces each</p>
              <p className={`mt-1 text-[1.6rem] font-extrabold tabular-nums ${INK}`}>{usd(gp.cost)}</p>
              <p className={`text-[13px] ${SOFT}`}>a person, {gp.cal} calories</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          Add a {usd(dipPrice)} dip cup and four people pay about {usd((price + dipPrice) / 4)} each. For a sweet side at
          the same price, the{' '}
          <Link href="/menus-prices/cinnamon-bread-bites" className={LINK}>
            Cinnamon Bread Bites
          </Link>{' '}
          come with an icing cup, which has its own calorie story.
        </p>
        <div className={`mx-auto mt-6 max-w-3xl border-l-4 border-navy ${WHITE} p-5`}>
          <p className={`text-[15px] font-extrabold ${INK}`}>A bigger order may be the better buy</p>
          <p className={`mt-1.5 text-[15px] leading-relaxed ${BODY}`}>
            When {BRAND.name} added Garlic and Cinnamon Bread Bites on September 2, 2025, it said every flavor comes in 16
            or 32 pieces, and that the 32-piece order sits in Mix {'&'} Match at $6.99 each when you pick two or more
            items. Twice the bites for a dollar more works out to about 22 cents a piece. Our cart showed only the
            16-piece order, so check the 32 in yours.
          </p>
        </div>
      </section>

      <AllergenFacts head={<Head icon={Info} id="allergens" title="Allergens, bread and dips" />} variant="list" tone="white">
        <p>
          Both flavors are marked for milk, soy and wheat in the guide’s allergen table, with no egg, fish, nuts or
          sesame. The dips are separate rows: the Garlic and Ranch cups carry marks of their own, while Marinara has none,
          so the cup you add matters as much as the bread.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The guide’s information assumes standard ingredients in a shared kitchen; with a serious allergy, check with
          the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head icon={Coins} id="rewards" title="The best points ratio on the menu" />} name="Bread Bites" price={price} variant="bar" tone="gray">
        <p>
          Points are counted per order, not per dollar, which makes a small order the most rewarding. At {usd(price)},
          Bread Bites clear the reported $5 minimum and earn the same 10 points as a $40 order: about {rewardPct(price)}%
          of the price back in future pizza, if it is your one qualifying order that day. Our{' '}
          <Link href="/rewards" className={LINK}>
            rewards page
          </Link>{' '}
          has the full rules.
        </p>
      </RewardsMath>

      {/* FAQ, zebra rows */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <Head icon={Info} id="faq" title="Bread Bites questions" />
        <div className={`mx-auto mt-9 max-w-3xl overflow-hidden ${EDGE}`}>
          {faqs.map((f, i) => (
            <div key={f.question} className={`px-5 py-5 sm:px-6 ${i % 2 === 0 ? WHITE : 'bg-[#F3F6F9]'}`}>
              <h3 className={`text-[16.5px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${GRAY} px-4 py-12`}>
        <div className={`mx-auto flex max-w-3xl gap-4 ${WHITE} ${EDGE} p-5 sm:p-6`}>
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-navy-dark" aria-hidden="true" />
          <div>
            <h2 id="sources" className={`text-[15px] font-extrabold ${INK}`}>
              Where the numbers come from
            </h2>
            <p className={`mt-2 text-[14.5px] leading-relaxed ${SOFT}`}>
              <strong className={INK}>Checked:</strong> {usd(price)} and {calFour} calories per 4 pieces for both flavors,
              {' '}{usd(dipPrice)} dipping cups, and the other prices on this page, from the carryout cart of{' '}
              {PRICE_SOURCE.store} on {checkedOn}, before tax.{' '}
              <strong className={INK}>Published:</strong> weight, sodium and dipping cup calories from the {BRAND.name}{' '}
              Nutrition Guide, {GUIDE_DATE}. Daily value from the FDA.{' '}
              <strong className={INK}>Announced:</strong> 16 and 32-piece orders and Mix {'&'} Match for 32 pieces,{' '}
              {BRAND.name}, September 2, 2025. The Rewards percentages are our estimate.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${WHITE} px-4`}>
        <Link
          href="/menus-prices/stuffed-cheesy-bread"
          className={`group mx-auto flex max-w-3xl items-center justify-between ${EDGE} border-l-4 border-l-navy p-5 transition hover:border-navy`}
        >
          <span>
            <span className={`block text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>Bigger bread side</span>
            <span className={`block text-[17px] font-extrabold ${INK}`}>Stuffed Cheesy Bread prices and calories</span>
          </span>
          <ArrowRight className="h-5 w-5 text-navy-dark transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/stuffed-cheesy-bread', label: 'Stuffed Cheesy Bread' },
          { href: '/menus-prices/cinnamon-bread-bites', label: 'Cinnamon Bread Bites' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
          { href: '/menus-prices/chicken-wings', label: 'Chicken wings' },
        ]}
      />
    </PageShell>
  );
}
