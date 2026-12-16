import type React from 'react';
import Link from 'next/link';
import Photo from './Photo';
import { ArrowRight } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import verified from '../../../data/verified-prices-2026-10-25.json';
import { LAVA_CAKE_UPDATED } from './dates';
import { BAND, BODY, BRAND, Byline, EDGE, GRAY, INK, LINK, MUTED, MoreLinks, PageShell, SOFT, WHITE, usd } from './ui';
import { DAILY_VALUE, GUIDE_DATE, pctDv } from './specialty-data';
import { AllergenFacts, RewardsMath, rewardPct } from './extras';

/*
 * Build Your Own Lava Cake Flight. Prices and calories from the Columbus cart.
 * Chocolate lava cake, brownie and icing nutrition from Domino’s Nutrition
 * Guide (September 2025), which predates the S’mores cake. Flavors and the
 * flight are from Domino’s release of 14 July 2026; the brownie’s nine pieces
 * from its release of 14 September 2015.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = LAVA_CAKE_UPDATED;
const CAKES = 3;
const BROWNIE_PIECES = 9;
const CINNAMON_PIECES = 16;

/* Same guide. */
const CAKE = { weight: 85, guideCal: 350, satFat: 10, sodium: 180, added: 29, protein: 4 };
const BROWNIE = { weight: 43, added: 18, satFat: 5 };
const ICING = { cal: 220, added: 52 };

function Head({ id, title, sub }: { id: string; title: string; sub?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-navy/40" aria-hidden="true" />
        <h2 id={id} className={`text-[1.5rem] font-extrabold leading-tight tracking-tight ${INK} sm:text-[1.9rem]`}>
          {title}
        </h2>
        <span className="h-px flex-1 bg-navy/40" aria-hidden="true" />
      </div>
      {sub ? <p className={`mx-auto mt-3 max-w-xl text-[16px] leading-relaxed ${MUTED}`}>{sub}</p> : null}
    </div>
  );
}

function row(name: string) {
  const r = verified.items.find((x) => x.name === name);
  if (!r) throw new Error(`Missing cart row: ${name}`);
  return r;
}

export default function LavaCakePage({ item }: { item: MenuItem }) {
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const flight = row('Build Your Own Lava Cake Flight (3 cakes)');
  const brownie = row("Domino's Marbled Cookie Brownie");
  const cinnamon = row('16-Piece Cinnamon Bread Bites (with icing)');
  const price = flight.price;
  const cakeCal = parseInt(flight.calories ?? '', 10);
  const brownieCal = parseInt(brownie.calories ?? '', 10);
  const perCake = price / CAKES;
  const flightAdded = CAKE.added * CAKES;

  const people = [2, 3, 4, 6, 9].map((n) => {
    const flights = Math.ceil(n / CAKES);
    return {
      n,
      flightCost: flights * price,
      flightEach: (flights * price) / n,
      flights,
      cakesEach: (flights * CAKES) / n,
      brownieEach: brownie.price / n,
      brownieBits: BROWNIE_PIECES / n,
      cinnamonEach: cinnamon.price / n,
      cinnamonBits: CINNAMON_PIECES / n,
    };
  });
  const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

  const faqs: Faq[] = [
    {
      question: `How much is the Lava Cake Flight at ${BRAND.name}?`,
      answer: `${usd(price)} before tax for three cakes, about ${usd(perCake)} a cake, in the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}.`,
    },
    {
      question: 'What flavors can go in the flight?',
      answer: `${BRAND.name} July 14, 2026 announcement says you build the flight by choosing between the new S’mores Lava Cakes and the classic Chocolate Lava Cakes, so any mix of the two across three cakes.`,
    },
    {
      question: 'How many calories are in a Domino’s lava cake?',
      answer: `The cart printed ${cakeCal} per cake for the flight, so ${(cakeCal * CAKES).toLocaleString('en-US')} for all three. The ${GUIDE_DATE} nutrition guide lists the chocolate cake at ${CAKE.guideCal}; it was published before the S’mores cake launched, so it has no S’mores figure.`,
    },
    {
      question: 'How much sugar is in a lava cake?',
      answer: `The guide lists ${CAKE.added} g of added sugar in one chocolate lava cake, ${pctDv(CAKE.added, DAILY_VALUE.addedSugars)}% of the 50 g daily value, so a flight of three chocolate cakes is ${flightAdded} g.`,
    },
    {
      question: 'Lava cakes or the brownie for a group?',
      answer: `On price per person, the brownie wins at every group size in our table. For three people it is ${usd(brownie.price / 3)} each against ${usd(perCake)} for the flight, and for six it is ${usd(brownie.price / 6)} against ${usd(people.find((p) => p.n === 6)!.flightEach)} with two flights. The flight gives each person a whole cake; ${BRAND.name} cuts the brownie into nine pieces.`,
    },
    {
      question: 'What is in the S’mores Lava Cake?',
      answer: `${BRAND.name} describes it as an oven-baked graham cracker cake with a chocolate chip and marshmallow-flavored filling, topped with powdered sugar. The chocolate cake is filled with molten chocolate fudge and also topped with powdered sugar.`,
    },
    {
      question: 'Do lava cakes contain nuts?',
      answer: 'The guide does not mark the chocolate lava cake for nuts, but it notes that it is made in a facility that handles peanuts and tree nuts. It is marked for egg, milk, soy and wheat.',
    },
    {
      question: 'Does a dessert-only order earn Rewards points?',
      answer: `A signed-in order of the reported $5 minimum or more earns 10 points, so a ${usd(price)} flight on its own does: about ${rewardPct(price)}% back at our estimate.`,
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Lava Cake Flight: Price, Flavors and Calories`}
      description={`The ${BRAND.name} Lava Cake Flight was ${usd(price)} for three cakes, about ${usd(perCake)} each. Flavors, sugar and the cheapest dessert for a group.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      {/* Hero: three cakes */}
      <header className={`${WHITE} border-b border-[#E5E7EB] px-4 py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand">Desserts · Build your own flight</p>
            <h1 className={`mt-3 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight ${INK} sm:text-[2.8rem]`}>
              {BRAND.name} Lava Cake Flight: Price, Flavors and Calories
            </h1>
            <p className={`mt-5 text-[17px] leading-[1.75] ${BODY}`}>
              A flight of three lava cakes was <strong className={INK}>{usd(price)}</strong> before tax at the {BRAND.name}{' '}
              we checked in Columbus, Ohio, about {usd(perCake)} a cake. Since July 2026 you can mix Chocolate and S’mores
              cakes in it. Here is what each costs per person, and what one cake carries.
            </p>
            <div className="mt-6">
              <Byline updated={UPDATED} />
            </div>
          </div>
          <figure className="text-center">
            <div className="flex items-end justify-center gap-3 sm:gap-5" aria-hidden="true">
              {['Chocolate', 'S’mores', 'Your pick'].map((label, i) => (
                <div key={label} className="text-center">
                  <span className={`relative mx-auto grid h-24 w-24 place-items-center rounded-full sm:h-28 sm:w-28 ${i === 1 ? 'bg-navy-dark' : 'bg-navy'}`}>
                    <span className="h-9 w-9 rounded-full bg-white/90 sm:h-11 sm:w-11" />
                  </span>
                  <span className={`mt-2 block text-[13px] font-bold ${INK}`}>{label}</span>
                </div>
              ))}
            </div>
            <figcaption className="mt-5">
              <span className={`block text-[2.4rem] font-extrabold leading-none tabular-nums ${INK}`}>{usd(perCake)}</span>
              <span className={`mt-1 block text-[13px] font-semibold ${SOFT}`}>a cake, {usd(price)} for three</span>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Flavors */}
      <section aria-labelledby="flavors" className={`${GRAY} ${BAND}`}>
        <Head id="flavors" title="Two flavors to mix" sub={`As ${BRAND.name} describes them.`} />
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className={`${EDGE} ${WHITE} p-6`}>
            <p className={`text-[12px] font-bold uppercase tracking-[0.12em] text-navy-dark`}>Since 2009</p>
            <p className={`mt-1 text-[18px] font-extrabold ${INK}`}>Chocolate Lava Cake</p>
            <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>
              Oven-baked, filled with molten chocolate fudge and topped with powdered sugar. Launched in 2009 as the
              Chocolate Lava Crunch Cake.
            </p>
            <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13.5px] ${SOFT}`}>
              {CAKE.guideCal} calories and {CAKE.added} g added sugar a cake in the {GUIDE_DATE} guide.
            </p>
          </div>
          <div className={`${EDGE} ${WHITE} p-6`}>
            <p className={`text-[12px] font-bold uppercase tracking-[0.12em] text-navy-dark`}>July 2026</p>
            <p className={`mt-1 text-[18px] font-extrabold ${INK}`}>S’mores Lava Cake</p>
            <p className={`mt-2 text-[15px] leading-relaxed ${BODY}`}>
              An oven-baked graham cracker cake with a chocolate chip and marshmallow-flavored filling, topped with powdered
              sugar. Rewards members got it from July 20, everyone from July 27.
            </p>
            <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13.5px] ${SOFT}`}>
              Not in the {GUIDE_DATE} guide, which came out before it launched.
            </p>
          </div>
        </div>
        <p className={`mx-auto mt-7 max-w-3xl text-[16px] leading-[1.75] ${BODY}`}>
          The flight arrived with the S’mores launch: {BRAND.name} says you build it by choosing between the two flavors.
          The cart printed {cakeCal} calories per cake for the flight without saying which flavor, so we treat it as an
          approximate figure for either flavor and use the chocolate cake’s published nutrition below.
        </p>
      </section>

      {/* Per person */}
      <Photo
        src="/images/menu/chocolate-lava-cake.jpg"
        alt="Chocolate lava cake with a molten center next to a scoop of vanilla ice cream"
        title="Three cakes, $3.33 apiece"
        layout="left"
        tone="white"
      >
        One cake is 360 calories in the cart, more than a slice of most of the large pizzas we priced. Sharing a flight between three people is one cake each.
      </Photo>

      <section aria-labelledby="people" className={`${WHITE} ${BAND}`}>
        <Head id="people" title="Dessert per person" sub="What each of the three sweet orders in the cart costs a head. Checked prices, before tax." />
        <div className={`mx-auto mt-8 max-w-3xl overflow-hidden ${EDGE}`}>
          <table className="w-full text-left text-[14px] sm:text-[15px]">
            <thead className={`${GRAY} text-[11.5px] font-bold uppercase tracking-[0.06em] ${MUTED}`}>
              <tr className="border-b border-[#E5E7EB]">
                <th scope="col" className="px-3 py-3 sm:px-5">People</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Lava flight</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Brownie</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-5">Cinnamon bites</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] tabular-nums ${BODY}`}>
              {people.map((p) => {
                const best = Math.min(p.flightEach, p.brownieEach, p.cinnamonEach);
                const cell = (v: number, sub: string) => (
                  <td className={`px-3 py-3 text-right sm:px-5 ${v === best ? 'bg-navy-soft font-bold text-navy-dark' : ''}`}>
                    {usd(v)}
                    <span className={`block text-[11.5px] font-normal ${MUTED}`}>{sub}</span>
                  </td>
                );
                return (
                  <tr key={p.n}>
                    <th scope="row" className={`px-3 py-3 font-semibold sm:px-5 ${INK}`}>{p.n}</th>
                    {cell(p.flightEach, `${p.flights} flight${p.flights > 1 ? 's' : ''}, ${fmt(p.cakesEach)} cake${p.cakesEach === 1 ? '' : 's'} each`)}
                    {cell(p.brownieEach, `${fmt(p.brownieBits)} piece${p.brownieBits === 1 ? '' : 's'} each`)}
                    {cell(p.cinnamonEach, `${fmt(p.cinnamonBits)} bite${p.cinnamonBits === 1 ? '' : 's'} each`)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            Lava cakes come in threes, so the flight is cheapest when the group is a multiple of three: {usd(perCake)} a
            head for three, six or nine people. Any other number leaves cakes over or someone short. The{' '}
            {usd(brownie.price)} brownie, which {BRAND.name} cuts into nine pieces, gets cheaper with every person you add,
            down to {usd(brownie.price / 9)} each for nine.
          </p>
          <p>
            Cinnamon Bread Bites are the cheapest per head at every size here, {usd(cinnamon.price)} for 16 pieces with an
            icing cup. The{' '}
            <Link href="/menus-prices/cinnamon-bread-bites" className={LINK}>
              Cinnamon Bread Bites page
            </Link>{' '}
            has the catch: the icing.
          </p>
        </div>
      </section>

      {/* One cake by the numbers */}
      <section aria-labelledby="cake" className={`${GRAY} ${BAND}`}>
        <Head id="cake" title="One chocolate cake, by the numbers" sub={`From the ${GUIDE_DATE} nutrition guide, against FDA daily values.`} />
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: 'Calories', v: String(CAKE.guideCal), n: `${cakeCal} in the cart` },
            { k: 'Added sugar', v: `${CAKE.added} g`, n: `${pctDv(CAKE.added, DAILY_VALUE.addedSugars)}% of daily value` },
            { k: 'Saturated fat', v: `${CAKE.satFat} g`, n: `${pctDv(CAKE.satFat, DAILY_VALUE.satFat)}% of daily value` },
            { k: 'Weight', v: `${CAKE.weight} g`, n: `${CAKE.protein} g protein` },
          ].map((c) => (
            <div key={c.k} className={`${EDGE} ${WHITE} p-4 text-center`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.1em] ${MUTED}`}>{c.k}</p>
              <p className={`mt-1 text-[1.6rem] font-extrabold tabular-nums ${INK}`}>{c.v}</p>
              <p className={`text-[12.5px] ${SOFT}`}>{c.n}</p>
            </div>
          ))}
        </div>
        <div className={`mx-auto mt-7 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            One cake is more than half a day’s added sugar. Eating all three of a chocolate flight comes to {flightAdded} g,{' '}
            {pctDv(flightAdded, DAILY_VALUE.addedSugars)}% of the daily value, and {CAKE.satFat * CAKES} g of saturated fat.
            Shared one each between three people, it is a {pctDv(CAKE.added, DAILY_VALUE.addedSugars)}% share apiece.
          </p>
          <p>
            For comparison, one piece of the Marbled Cookie Brownie is {brownieCal} calories and {BROWNIE.added} g of added
            sugar in the same guide, and the icing cup that comes with Cinnamon Bread Bites is {ICING.added} g on its own.
          </p>
        </div>
      </section>

      <AllergenFacts head={<Head id="allergens" title="Allergens, and a nut note" />} contains={['Egg', 'Milk', 'Soy', 'Wheat']} variant="grid" tone="white">
        <p>
          The guide marks the chocolate lava cake for egg, milk, soy and wheat, one more mark than the
          pizzas, which have no egg; the Marbled Cookie Brownie carries the same four. Neither is marked for nuts, but both carry the guide’s
          note that they are made in a facility that handles peanuts and tree nuts.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The S’mores cake is not in this guide, so check its allergen details in the official information. With a nut or
          other serious allergy, speak to the store before ordering.
        </p>
      </AllergenFacts>

      <RewardsMath head={<Head id="rewards" title="Rewards on a dessert order" />} name="Lava Cake Flight" price={price} variant="line" tone="gray">
        <p>
          A flight on its own clears the reported $5 minimum and earns 10 points, about {rewardPct(price)}% back. The July
          2026 announcement also says a three-piece S’mores order can be bought through Mix and Match; it did not give a
          price, so check what your store charges before choosing between that and the flight.
        </p>
      </RewardsMath>

      {/* FAQ as tagged cards */}
      <section aria-labelledby="faq" className={`${WHITE} ${BAND}`}>
        <Head id="faq" title="Lava cake questions" />
        <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
          {faqs.map((f, i) => (
            <div key={f.question} className={`${EDGE} ${GRAY} p-5`}>
              <span className="inline-block rounded-full bg-navy px-2.5 py-0.5 text-[11.5px] font-bold text-white">Q{i + 1}</span>
              <h3 className={`mt-2 text-[16px] font-bold leading-snug ${INK}`}>{f.question}</h3>
              <p className={`mt-2 text-[15px] leading-[1.7] ${BODY}`}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="sources" className={`${GRAY} px-4 py-12`}>
        <div className="mx-auto max-w-3xl">
          <h2 id="sources" className={`text-[15px] font-extrabold uppercase tracking-[0.08em] ${INK}`}>
            Sources
          </h2>
          <p className={`mt-3 text-[14.5px] leading-relaxed ${SOFT}`}>
            <strong className={INK}>Checked</strong> in the carryout cart of {PRICE_SOURCE.store} on {checkedOn}: the flight
            at {usd(price)} and {cakeCal} calories a cake, the brownie at {usd(brownie.price)}, and Cinnamon Bread Bites at{' '}
            {usd(cinnamon.price)}. <strong className={INK}>Published</strong> in the {BRAND.name} Nutrition Guide,{' '}
            {GUIDE_DATE}: cake, brownie and icing nutrition, and allergen marks. <strong className={INK}>Announced</strong> by{' '}
            {BRAND.name}: the two flavors and the flight (July 14, 2026), the brownie’s nine pieces (September 14, 2015).
          </p>
        </div>
      </section>

      <section className={`${WHITE} px-4 pt-14`}>
        <Link href="/menus-prices/cinnamon-bread-bites" className="group mx-auto flex max-w-3xl items-center justify-between gap-4 bg-navy p-6 text-white transition hover:bg-navy-dark">
          <span>
            <span className="block text-[12px] font-bold uppercase tracking-[0.1em] text-white/80">Cheapest dessert per head</span>
            <span className="block text-[1.2rem] font-extrabold">Cinnamon Bread Bites and the icing cup</span>
          </span>
          <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </section>

      <MoreLinks
        links={[
          { href: '/menus-prices/cinnamon-bread-bites', label: 'Cinnamon Bread Bites' },
          { href: '/menus-prices/bread-bites', label: 'Bread Bites' },
          { href: '/menus-prices/oven-baked-sandwiches', label: 'Sandwiches' },
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese pizza' },
        ]}
      />
    </PageShell>
  );
}
