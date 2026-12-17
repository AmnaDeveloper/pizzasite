import Link from 'next/link';
import Photo from './Photo';
import { Droplet, Flame, Grid3x3, Scissors } from 'lucide-react';
import type { Faq, MenuItem } from '@/data/types';
import { getMenuItem } from '@/lib/content';
import { PRICE_SOURCE } from '@/lib/site-config';
import { formatLongDate } from '@/lib/utils/date';
import { HAND_TOSSED_UPDATED } from './dates';
import { AllergenFacts, LighterSwaps, RewardsMath, rewardPct } from './extras';
import {
  BAND,
  BODY,
  BRAND,
  CtaCards,
  DIAMETER,
  EDGE,
  FaqGrid,
  GRAY,
  H2,
  HeroLeft,
  IconBox,
  INK,
  LINK,
  MUTED,
  MoreLinks,
  PageShell,
  SOFT,
  SUB,
  SectionHead,
  WHITE,
  area,
  checkedPrice,
  usd,
} from './ui';

/*
 * Hand tossed, build your own. The base price for a large is checked; the
 * topping charge is our estimate. The build-vs-specialty table counts the
 * paid toppings on each specialty pizza we cover and prices that build.
 */

const PUBLISHED = '2026-09-17';
const UPDATED = HAND_TOSSED_UPDATED;

const TOPPING_EST = 1.5;
const CARRYOUT_DEAL = 7.99;
const MIX_MATCH = 6.99;

/*
 * The toppings on each specialty that a build-your-own order would charge for.
 * Dough, the standard tomato sauce, mozzarella and seasonings are left out.
 */
const SPECIALTY_TOPPINGS: { slug: string; toppings: string[]; note?: string }[] = [
  {
    slug: 'extravaganzza',
    toppings: ['Pepperoni', 'Ham', 'Italian sausage', 'Beef', 'Onions', 'Green peppers', 'Mushrooms', 'Black olives', 'Extra cheese'],
  },
  {
    slug: 'pacific-veggie',
    toppings: ['Roasted red peppers', 'Baby spinach', 'Onions', 'Mushrooms', 'Tomatoes', 'Black olives', 'Feta', 'Provolone'],
  },
  {
    slug: 'philly-cheese-steak-pizza',
    toppings: ['Steak', 'Onions', 'Green peppers', 'Mushrooms', 'Provolone', 'American cheese'],
  },
  { slug: 'meatzza', toppings: ['Pepperoni', 'Ham', 'Italian sausage', 'Beef', 'Extra cheese'] },
  {
    slug: 'memphis-bbq-chicken',
    toppings: ['Grilled chicken', 'Onions', 'Provolone', 'Cheddar'],
    note: 'Plus a BBQ sauce base, not counted',
  },
];

/*
 * Domino's Nutrition Guide, September 2025, per 1/8 of a 14-inch hand tossed.
 * A pizza with toppings gets a smaller cheese portion (70) than a cheese-only
 * pizza (100), so one topping starts from 255, not from the cheese-only 285.
 */
const GUIDE_DATE = 'September 2025';
const LARGE_BASE = { crust: 160, garlicOil: 15, sauce: 10 };
const CHEESE_ONLY = 100;
const CHEESE_WITH_TOPPINGS = 70;
const BASE_WITH_TOPPINGS = LARGE_BASE.crust + LARGE_BASE.garlicOil + LARGE_BASE.sauce + CHEESE_WITH_TOPPINGS;
const GUIDE_CHEESE_SLICE = LARGE_BASE.crust + LARGE_BASE.garlicOil + LARGE_BASE.sauce + CHEESE_ONLY;
const TOPPING_CAL: [string, number][] = [
  ['Green peppers', 0],
  ['Banana peppers', 0],
  ['Spinach', 0],
  ['Mushrooms', 5],
  ['Onions', 5],
  ['Jalapeños', 5],
  ['Diced tomatoes', 5],
  ['Ham', 15],
  ['Pineapple', 15],
  ['Black olives', 20],
  ['Philly steak', 20],
  ['Feta', 20],
  ['Chicken', 25],
  ['Parmesan Asiago', 25],
  ['Cheddar blend', 30],
  ['Provolone', 30],
  ['Pepperoni', 40],
  ['American cheese', 50],
  ['Beef', 60],
  ['Bacon', 70],
  ['Italian sausage', 70],
];

function StepHead({ n, id, title, sub }: { n: number; id: string; title: string; sub?: string }) {
  return (
    <div className="text-center">
      <span className="inline-grid h-11 w-11 place-items-center rounded-full bg-brand text-[17px] font-extrabold text-white">
        {n}
      </span>
      <p className={`mt-3 text-[12px] font-bold uppercase tracking-[0.14em] ${MUTED}`}>Step {n}</p>
      <h2 id={id} className={`mt-1 ${H2}`}>
        {title}
      </h2>
      {sub ? <p className={SUB}>{sub}</p> : null}
    </div>
  );
}

export default function HandTossedPage({ item }: { item: MenuItem }) {
  const large = checkedPrice('Large (14") Hand Tossed Pizza (cheese)');
  const specialty = checkedPrice('MeatZZa');
  const checkedOn = formatLongDate(PRICE_SOURCE.checkedOn);
  const sizes = item.sizes.map((s) => ({ ...s, inches: DIAMETER[s.name], sq: area(DIAMETER[s.name]) }));
  const toppingCounts = [0, 1, 2, 3, 4, 5];
  const breakEven = Math.round((specialty - large) / TOPPING_EST);

  const versus = SPECIALTY_TOPPINGS.map((s) => {
    const pizza = getMenuItem(s.slug);
    const build = large + s.toppings.length * TOPPING_EST;
    // Rounded to cents so a tie reads as a tie, not a float remainder.
    return { ...s, name: pizza?.title ?? s.slug, build, saves: Math.round((build - specialty) * 100) / 100 };
  }).sort((a, b) => b.saves - a.saves);

  const lighterCount = TOPPING_CAL.filter(([, c]) => BASE_WITH_TOPPINGS + c < GUIDE_CHEESE_SLICE).length;
  const medium = item.sizes.find((s) => s.name === 'Medium')!;
  const mediumTwo = medium.price + 2 * TOPPING_EST;
  const largeOne = large + TOPPING_EST;

  const faqs: Faq[] = [
    {
      question: `How much is a large hand tossed pizza at ${BRAND.name}?`,
      answer: `${usd(large)} before tax for a large hand-tossed cheese pizza, copied from the carryout cart of ${PRICE_SOURCE.store} on ${checkedOn}. Every topping you add costs extra; we estimate about ${usd(TOPPING_EST)} each.`,
    },
    {
      question: `How much does a topping cost at ${BRAND.name}?`,
      answer: `We have not checked the topping charge yet. Our estimate is about ${usd(TOPPING_EST)} per topping on each size. Premium toppings such as chicken or steak can cost more, so watch the total in the cart as you build.`,
    },
    {
      question: 'At how many toppings is a specialty pizza the better buy?',
      answer: `By our estimate, a large with ${breakEven} toppings costs about ${usd(large + breakEven * TOPPING_EST)}, the same as a specialty large at ${usd(specialty)}. With more toppings than that, a specialty pizza that has the ones you want costs less. The ExtravaganZZa carries nine, which would cost about ${usd(versus[0].build)} to build.`,
    },
    {
      question: `Is there an extra large hand tossed pizza at ${BRAND.name}?`,
      answer: `${BRAND.name} ${GUIDE_DATE} nutrition guide lists a 16-inch extra large in both hand tossed and New York Style. We have only priced small, medium and large hand tossed, so check the online builder to see whether your store offers the 16-inch on hand tossed.`,
    },
    {
      question: 'Which toppings add the fewest calories?',
      answer: `In ${BRAND.name} ${GUIDE_DATE} nutrition guide, green peppers, banana peppers and spinach add 0 calories to an eighth of a large, and mushrooms, onions, jalapeños and diced tomatoes add 5. Because a pizza with toppings gets less cheese than a cheese-only pizza, a large slice with any of these comes to ${BASE_WITH_TOPPINGS} to ${BASE_WITH_TOPPINGS + 5}, below the ${GUIDE_CHEESE_SLICE} the same guide gives for cheese only.`,
    },
    {
      question: 'Which changes to a pizza are free?',
      answer:
        'Options such as light or extra sauce, light cheese, a well-done bake and square cut are usually free in the online pizza builder, which shows a price if one applies. Extra cheese and extra toppings are paid.',
    },
    {
      question: 'Can I use hand tossed in the deals?',
      answer: `Hand tossed is the default crust, and the reported deals are a large one-topping pizza for ${usd(CARRYOUT_DEAL)} on carryout and a medium two-topping pizza for ${usd(MIX_MATCH)} on Mix & Match. The reports do not list which crusts are included, so check the offer in your cart.`,
    },
    {
      question: 'How many calories does thin crust save on a build?',
      answer: `About 75 per eighth of a large, in the ${GUIDE_DATE} nutrition guide: a 160-calorie hand tossed crust plus 15 for the garlic oil, against 100 for Crunchy Thin. On a cheese build that takes a slice from ${item.calories} to about ${item.calories - 75}, and every topping in the chart above starts from that lower base.`,
    },
    {
      question: 'What allergens are in the hand tossed crust?',
      answer: "The guide's crust rows mark hand tossed for milk, soy and wheat, so every build on it starts with those three. Egg, fish, nuts and sesame are not marked for the crust.",
    },
  ];

  return (
    <PageShell
      item={item}
      h1={`${BRAND.name} Hand Tossed Pizza Price`}
      description={`A large hand tossed pizza was ${usd(large)} at a ${BRAND.name} in Columbus, Ohio. What each topping adds, and when a specialty pizza costs less.`}
      published={PUBLISHED}
      updated={UPDATED}
      faqs={faqs}
    >
      <HeroLeft
        label="Build your own"
        title={`${BRAND.name} Hand Tossed Pizza Price`}
        updated={UPDATED}
        intro={
          <>
            A large hand-tossed pizza with cheese was <strong className={INK}>{usd(large)}</strong> before tax at a{' '}
            {BRAND.name} in Columbus, Ohio, checked in the carryout cart on {checkedOn}. Every topping adds to that,
            and around the fourth one the pizza costs as much as a specialty pizza that already comes loaded.
          </>
        }
        strip={
          <div>
            <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${EDGE} ${GRAY} px-5 py-4 text-[15px] ${BODY}`}>
              <span className="font-bold text-navy-dark">The formula:</span>
              <span className={`font-bold tabular-nums ${INK}`}>{usd(large)}</span>
              <span>large base</span>
              <span className="font-bold">+</span>
              <span className={`font-bold tabular-nums ${INK}`}>about {usd(TOPPING_EST)}</span>
              <span>per topping (our estimate)</span>
            </div>
            <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { href: '#step-size', label: 'Pick a size' },
                { href: '#step-toppings', label: 'Add toppings' },
                { href: '#step-free', label: 'Free changes' },
                { href: '#step-specialty', label: 'Check specialties' },
              ].map((step, i) => (
                <li key={step.href}>
                  <a
                    href={step.href}
                    className={`flex items-center gap-3 ${EDGE} ${WHITE} px-3 py-3 text-[14px] font-semibold ${INK} transition hover:border-brand`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-[13px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    {step.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        }
      />

      {/* ── Step 1: size ─────────────────────────────────────────────────── */}
      <section aria-labelledby="step-size" className={`${GRAY} ${BAND} scroll-mt-24`}>
        <StepHead n={1} id="step-size" title="Pick a size" sub="Three sizes priced here. Only the large was checked." />
        <div className="mx-auto mt-9 grid max-w-3xl gap-3 sm:grid-cols-3">
          {sizes.map((s) => (
            <div key={s.name} className={`${EDGE} ${s.verified ? 'border-navy bg-navy-soft' : WHITE} p-6 text-center`}>
              <p className={`text-[13px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{s.name}</p>
              <p className={`mt-1 text-[15px] ${SOFT}`}>
                {s.inches} inch · {s.slices} slices
              </p>
              <p className={`mt-3 text-[1.8rem] font-extrabold tabular-nums leading-none ${INK}`}>{usd(s.price)}</p>
              <p className={`mt-2 text-[12.5px] font-semibold ${s.verified ? 'text-navy-dark' : MUTED}`}>
                {s.verified ? `Checked, ${checkedOn}` : 'Our estimate'}
              </p>
              <p className={`mt-3 border-t border-[#E5E7EB] pt-3 text-[13.5px] tabular-nums ${SOFT}`}>
                {((s.price / s.sq) * 100).toFixed(1)}¢ per square inch
              </p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-5 max-w-2xl text-center text-[14px] ${MUTED}`}>
          Prices are for the cheese base, before toppings. Each step up in size costs less per square inch. The
          nutrition guide also lists a 16-inch hand tossed; your store’s builder shows whether it is offered.
        </p>
      </section>

      {/* ── Step 2: toppings ─────────────────────────────────────────────── */}
      <section aria-labelledby="step-toppings" className={`${WHITE} ${BAND} scroll-mt-24`}>
        <StepHead
          n={2}
          id="step-toppings"
          title="Add toppings"
          sub={`What each size costs with up to five toppings, at our estimate of ${usd(TOPPING_EST)} each.`}
        />
        <div className={`mx-auto mt-9 max-w-2xl ${EDGE}`}>
          <table className="w-full text-center text-[14.5px]">
            <thead className="bg-navy text-[13.5px] font-bold text-white">
              <tr>
                <th scope="col" className="px-3 py-3.5 text-left">Toppings</th>
                {sizes.map((s) => (
                  <th key={s.name} scope="col" className="px-3 py-3.5">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {toppingCounts.map((n) => (
                <tr key={n}>
                  <th scope="row" className="px-3 py-3 text-left font-semibold">
                    {n === 0 ? 'Cheese only' : `${n} topping${n > 1 ? 's' : ''}`}
                  </th>
                  {sizes.map((s) => {
                    const price = s.price + n * TOPPING_EST;
                    const overLine = s.name === 'Large' && price >= specialty;
                    return (
                      <td
                        key={s.name}
                        className={`px-3 py-3 tabular-nums ${overLine ? 'bg-navy-soft font-bold text-brand-dark' : ''}`}
                      >
                        {usd(price)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`mx-auto mt-5 max-w-2xl text-center text-[14px] ${MUTED}`}>
          Red cells are large pizzas that cost as much as a {usd(specialty)} specialty pizza or more. Premium
          toppings such as chicken or steak can cost more than our estimate.
        </p>
      </section>

      {/* ── Step 3: free changes ─────────────────────────────────────────── */}
      <Photo
        src="/images/menu/hand-tossed-build-your-own.jpg"
        alt="Hand-tossed cheese pizza with a puffy golden crust, one slice pulled away"
        title="Three sizes priced, up to 14 inches"
        layout="left"
        tone="white"
      >
        We price Hand Tossed in small, medium and large. The nutrition guide also lists a 16-inch, but we have not seen it in a cart, so our extra large prices are for New York Style.
      </Photo>

      <section aria-labelledby="step-free" className={`${GRAY} ${BAND} scroll-mt-24`}>
        <StepHead
          n={3}
          id="step-free"
          title="Use the free changes"
          sub="These are usually free in the online pizza builder, which shows a price if one applies."
        />
        <div className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Droplet, title: 'Light or extra sauce' },
            { icon: Grid3x3, title: 'Light cheese' },
            { icon: Flame, title: 'Well-done bake' },
            { icon: Scissors, title: 'Square cut' },
          ].map((c) => (
            <div key={c.title} className={`${EDGE} ${WHITE} p-5 text-center`}>
              <div className="flex justify-center">
                <IconBox icon={c.icon} />
              </div>
              <p className={`mt-3 text-[14.5px] font-bold ${INK}`}>{c.title}</p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-5 max-w-2xl text-center text-[14.5px] ${BODY}`}>
          <strong>Paid:</strong> extra cheese and every extra topping. Check the running total before you add them.
        </p>
      </section>

      {/* ── Step 4: build or specialty ───────────────────────────────────── */}
      <section aria-labelledby="step-specialty" className={`${WHITE} ${BAND} scroll-mt-24`}>
        <StepHead
          n={4}
          id="step-specialty"
          title="Check the specialty pizzas"
          sub={`Each one was ${usd(specialty)} for a large. Here is what the same toppings would cost to build.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE}`}>
          <table className="w-full text-left text-[14px] sm:text-[14.5px]">
            <thead className="bg-navy text-[12.5px] font-bold text-white sm:text-[13.5px]">
              <tr>
                <th scope="col" className="px-2 py-3.5 sm:px-4">Specialty pizza</th>
                <th scope="col" className="px-3 py-3.5 text-center sm:px-4">Toppings</th>
                <th scope="col" className="px-2 py-3.5 sm:px-4">Build it</th>
                <th scope="col" className="px-2 py-3.5 sm:px-4">Specialty saves</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-[#E5E7EB] ${BODY}`}>
              {versus.map((v) => (
                <tr key={v.slug}>
                  <th scope="row" className="px-3 py-3.5 font-semibold sm:px-4">
                    <Link href={`/menus-prices/${v.slug}`} className="hover:text-brand-dark hover:underline">
                      {v.name}
                    </Link>
                    <span className={`hidden text-[12px] font-normal sm:block ${MUTED}`}>
                      {v.toppings.join(', ')}
                      {v.note ? `. ${v.note}.` : ''}
                    </span>
                  </th>
                  <td className="px-3 py-3.5 text-center tabular-nums sm:px-4">{v.toppings.length}</td>
                  <td className="px-3 py-3.5 tabular-nums sm:px-4">about {usd(v.build)}</td>
                  <td className={`px-3 py-3.5 font-bold tabular-nums sm:px-4 ${v.saves > 0 ? 'text-brand-dark' : ''}`}>
                    {v.saves > 0 ? usd(v.saves) : 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mx-auto mt-7 max-w-2xl space-y-4 text-[16px] leading-[1.75]">
          <p className={BODY}>
            The more toppings a specialty pizza carries, the more it saves you. The ExtravaganZZa has nine, so
            building it yourself would cost about {usd(versus[0].build - specialty)} more. The Memphis BBQ Chicken has
            four, which is exactly where a build and a specialty cost the same.
          </p>
          <p className={MUTED}>
            Builds are priced with our {usd(TOPPING_EST)} topping estimate. Chicken and steak can cost more as
            toppings, which would make the Philly and Memphis builds dearer still. It also works the other way: if a
            specialty has only two toppings you would actually order, build it yourself.
          </p>
        </div>
      </section>

      {/* ── Deals ────────────────────────────────────────────────────────── */}
      <section aria-labelledby="deals" className={`${GRAY} ${BAND}`}>
        <SectionHead
          id="deals"
          title="Or let a deal fix the price"
          sub="Two reported deals each cover a fixed number of toppings. Check in the cart whether your crust is included."
        />
        <div className="mx-auto mt-9 grid max-w-3xl gap-4 sm:grid-cols-2">
          {[
            {
              title: 'Large, one topping',
              deal: CARRYOUT_DEAL,
              menu: largeOne,
              note: 'Carryout deal, reported',
            },
            {
              title: 'Medium, two toppings',
              deal: MIX_MATCH,
              menu: mediumTwo,
              note: 'Mix & Match, reported',
            },
          ].map((d) => (
            <div key={d.title} className={`${EDGE} ${WHITE} p-6`}>
              <p className={`text-[12px] font-bold uppercase tracking-[0.08em] ${MUTED}`}>{d.note}</p>
              <h3 className={`mt-2 text-[19px] font-bold ${INK}`}>{d.title}</h3>
              <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                  <p className={`text-[12.5px] ${MUTED}`}>Menu price, our estimate</p>
                  <p className={`text-[1.2rem] font-semibold tabular-nums line-through decoration-[#9CA3AF] ${SOFT}`}>
                    {usd(d.menu)}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-[12.5px] ${MUTED}`}>Deal price</p>
                  <p className="text-[2rem] font-extrabold tabular-nums leading-none text-brand">{usd(d.deal)}</p>
                </div>
              </div>
              <p className={`mt-4 border-t border-[#E5E7EB] pt-3 text-[14px] ${BODY}`}>
                About <strong>{usd(d.menu - d.deal)}</strong> less, or {Math.round(((d.menu - d.deal) / d.menu) * 100)}%.
              </p>
            </div>
          ))}
        </div>
        <p className={`mx-auto mt-5 max-w-2xl text-center text-[14px] ${MUTED}`}>
          Neither deal has been tested at checkout, and both run at participating stores only. See{' '}
          <Link href="/coupons" className={LINK}>
            current deals
          </Link>
          .
        </p>
      </section>

      {/* ── Calories ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="calories" className={`${WHITE} ${BAND}`}>
        <SectionHead
          id="calories"
          title="Calories, topping by topping"
          sub={`One topping on a large slice, from ${BRAND.name} ${GUIDE_DATE} nutrition guide. ${lighterCount} of these ${TOPPING_CAL.length} toppings leave the slice lighter than plain cheese.`}
        />
        <div className={`mx-auto mt-9 max-w-3xl ${EDGE} ${WHITE}`}>
          <div className={`flex flex-wrap gap-x-5 gap-y-1 border-b border-[#E5E7EB] ${GRAY} px-5 py-3 text-[13px] ${SOFT}`}>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-4 bg-navy" aria-hidden="true" /> Lighter than cheese only
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-4 bg-[#9CA3AF]" aria-hidden="true" /> The same
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-4 bg-brand" aria-hidden="true" /> Heavier
            </span>
          </div>
          <ul className="divide-y divide-[#F3F4F6] px-5 py-2">
            <li className="grid grid-cols-[7.5rem_1fr_2.75rem] items-center gap-3 py-2.5 sm:grid-cols-[10rem_1fr_3rem]">
              <span className={`text-[14px] font-extrabold ${INK}`}>Cheese only</span>
              <span className="h-3 bg-navy" style={{ width: `${((GUIDE_CHEESE_SLICE - 200) / 130) * 100}%` }} aria-hidden="true" />
              <span className={`text-right text-[14px] font-extrabold tabular-nums ${INK}`}>{GUIDE_CHEESE_SLICE}</span>
            </li>
            {TOPPING_CAL.map(([name, cal]) => {
              const total = BASE_WITH_TOPPINGS + cal;
              const tone =
                total < GUIDE_CHEESE_SLICE ? 'bg-navy' : total === GUIDE_CHEESE_SLICE ? 'bg-[#9CA3AF]' : 'bg-brand';
              return (
                <li key={name} className="grid grid-cols-[7.5rem_1fr_2.75rem] items-center gap-3 py-2 sm:grid-cols-[10rem_1fr_3rem]">
                  <span className={`text-[14px] ${BODY}`}>{name}</span>
                  <span className={`h-3 ${tone}`} style={{ width: `${((total - 200) / 130) * 100}%` }} aria-hidden="true" />
                  <span className={`text-right text-[14px] font-bold tabular-nums ${INK}`}>{total}</span>
                </li>
              );
            })}
          </ul>
          <p className={`border-t border-[#E5E7EB] px-5 py-3 text-[13px] leading-relaxed ${MUTED}`}>
            Calories per eighth of a large hand tossed. Bars start at 200. With one topping: crust {LARGE_BASE.crust}, garlic
            oil {LARGE_BASE.garlicOil}, sauce {LARGE_BASE.sauce}, cheese {CHEESE_WITH_TOPPINGS}, plus the topping.
          </p>
        </div>
        <div className={`mx-auto mt-8 max-w-3xl space-y-4 text-[16px] leading-[1.75] ${BODY}`}>
          <p>
            The surprise is in the cheese. The guide gives a cheese-only pizza {CHEESE_ONLY} calories of cheese per
            eighth, but a pizza with toppings only {CHEESE_WITH_TOPPINGS}. So the first topping starts{' '}
            {CHEESE_ONLY - CHEESE_WITH_TOPPINGS} calories below the plain pizza, and any topping under{' '}
            {CHEESE_ONLY - CHEESE_WITH_TOPPINGS} calories leaves the slice lighter than cheese only.
          </p>
          <p>
            More toppings add their own calories on top of that. Mushrooms, onions and green peppers together come to{' '}
            {BASE_WITH_TOPPINGS + 10} a slice, still under {GUIDE_CHEESE_SLICE}. Italian sausage and bacon together come
            to {BASE_WITH_TOPPINGS + 140}. The cart printed {item.calories} for a cheese slice, {item.calories - GUIDE_CHEESE_SLICE}{' '}
            above the guide’s {GUIDE_CHEESE_SLICE}, so treat these as close rather than exact. For a lighter base, see{' '}
            <Link href="/menus-prices/thin-crust-build-your-own" className={LINK}>
              thin crust
            </Link>
            .
          </p>
        </div>
      </section>

      <LighterSwaps
        head={<SectionHead id="lighter" title="The cheapest calorie cut on a build" sub="Thin crust and light cheese, on a large cheese build." />}
        name="cheese build"
        sliceCal={item.calories}
        variant="steps"
        tone="gray"
      >
        <p>
          Before you count toppings, look at the crust. Switching a large cheese build to Crunchy Thin takes a slice from{' '}
          {item.calories} to about {item.calories - 75} calories by our sums, close to the 210 the guide’s own parts give
          for a thin cheese slice. Light cheese takes off about 20 more. On thin crust, every topping in the chart above
          starts from a base about 75 calories lower.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          Our arithmetic from the {GUIDE_DATE} guide’s crust and cheese rows; the price of each change is not checked.
        </p>
      </LighterSwaps>

      <AllergenFacts head={<SectionHead id="allergens" title="Allergens in the base" />} variant="list" tone="white">
        <p>
          The hand tossed crust row in the guide is marked for milk, soy and wheat, so every build on it starts with
          those three. Most single toppings add nothing new: in the table, the cheeses add milk, and the Philly steak and
          BBQ chicken toppings are marked for soy, which the crust already carries.
        </p>
        <p className={`text-[14.5px] ${MUTED}`}>
          The guide assumes standard ingredients and a shared kitchen. With a serious allergy, confirm with the store.
        </p>
      </AllergenFacts>

      <RewardsMath head={<SectionHead id="rewards" title="Rewards on a build" />} name="large cheese build" price={large} variant="cards" tone="gray">
        <p>
          Any build that reaches the reported $5 minimum earns 10 points, whether it is a {usd(large)} cheese pizza or a
          five-topping large. On the plain cheese that is about {rewardPct(large)}% back, and each topping you add makes
          the share a little smaller. When you redeem the free medium two-topping pizza, choose the two toppings you would
          have paid for.
        </p>
      </RewardsMath>

      {/* ── Not checked ──────────────────────────────────────────────────── */}
      <section aria-labelledby="not-checked" className={`${WHITE} ${BAND}`}>
        <div className={`mx-auto max-w-3xl border-l-4 border-brand ${GRAY} p-6`}>
          <h2 id="not-checked" className={`text-[18px] font-extrabold ${INK}`}>
            Still to check
          </h2>
          <p className={`mt-2 text-[15px] leading-[1.75] ${BODY}`}>
            The small and medium prices are estimates, and so is the {usd(TOPPING_EST)}{" "}topping charge on every size. We
            have not checked whether chicken, steak or extra cheese cost more than other toppings, or whether the
            $7.99 carryout deal and Mix {'&'} Match run at the Columbus store. Confirm these in your cart.
          </p>
        </div>
      </section>

      <FaqGrid title={`${BRAND.name} hand tossed pizza: common questions`} faqs={faqs} />

      <CtaCards
        cards={[
          { href: '/menus-prices', title: 'Full menu with prices', text: 'Every pizza, side and drink we cover, checked or estimated.' },
          { href: '/coupons', title: 'Deals we could confirm', text: 'The offers that bring a build-your-own pizza down the most.' },
        ]}
      />

      <MoreLinks
        links={[
          { href: '/menus-prices/classic-cheese-pizza', label: 'Cheese Pizza' },
          { href: '/menus-prices/pepperoni-pizza', label: 'Pepperoni Pizza' },
          { href: '/menus-prices/thin-crust-build-your-own', label: 'Thin Crust' },
          { href: '/menus-prices/pan-pizza-build-your-own', label: 'Pan Pizza' },
          { href: '/menus-prices/extravaganzza', label: 'ExtravaganZZa' },
        ]}
      />
    </PageShell>
  );
}
