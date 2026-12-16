'use client';

import { useState } from 'react';
import { party } from '@/lib/order-calc';

const usd = (n: number) => `$${n.toFixed(2)}`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function Slider({ label, value, max, min = 0, onChange }: { label: string; value: number; max: number; min?: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[15px] font-semibold text-[#111827]">
        {label}
        <span className="text-[1.5rem] font-extrabold tabular-nums text-navy-dark">{value}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 h-8 w-full accent-[#CC0000]" />
    </label>
  );
}

function Choice({ legend, options, value, onChange }: { legend: string; options: [number, string][]; value: number; onChange: (n: number) => void }) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-[#111827]">{legend}</legend>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {options.map(([n, t]) => (
          <button key={n} type="button" aria-pressed={value === n} onClick={() => onChange(n)} className={`border px-2 py-2.5 text-[14px] font-semibold leading-tight ${value === n ? 'border-navy-dark bg-navy-dark text-white' : 'border-[#D1D5DB] bg-white text-[#374151]'}`}>
            {t}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function PartyCalculator() {
  const [p, setP] = useState({ adults: 10, kids: 4, slices: 3, vegetarians: 2, glasses: 1 });
  const set = (k: keyof typeof p) => (n: number) => setP((x) => ({ ...x, [k]: n }));
  const veg = Math.min(p.vegetarians, p.adults + p.kids);
  const o = party({ ...p, vegetarians: veg });

  return (
    <div className="mx-auto grid max-w-5xl border border-[#E5E7EB] bg-white md:grid-cols-2">
      <div className="space-y-6 p-5 sm:p-8">
        <Slider label="Adults" min={1} max={60} value={p.adults} onChange={set('adults')} />
        <Slider label="Children" max={40} value={p.kids} onChange={set('kids')} />
        <Slider label="Vegetarians among them" max={p.adults + p.kids} value={veg} onChange={set('vegetarians')} />
        <Choice legend="What else is on the table?" value={p.slices} onChange={set('slices')} options={[[2, 'Plenty of sides'], [3, 'Pizza is dinner'], [4, 'Very hungry']]} />
        <Choice legend="Soda from the order" value={p.glasses} onChange={set('glasses')} options={[[0, 'None'], [1, '1 glass each'], [2, '2 glasses each']]} />
      </div>
      <div className="border-t border-[#E5E7EB] bg-navy-soft p-5 sm:p-8 md:border-l md:border-t-0" aria-live="polite">
        <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-navy-dark">Order this</p>
        <p className="mt-2 text-[2.4rem] font-extrabold leading-[1.05] text-[#111827]">{plural(o.larges, 'large pizza')}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-[#374151]">
          {plural(o.need, 'slice')} for {plural(o.people, 'person').replace('persons', 'people')}, {plural(o.spare, 'slice')} spare
          {o.vegLarges ? `. Make ${o.vegLarges} of them meat-free` : ''}
          {o.bottles ? `. Add ${plural(o.bottles, '2-liter')}` : ''}.
        </p>
        <ul className="mt-6 divide-y divide-[#C9E6F7] border-y border-[#C9E6F7]">
          {[
            { t: 'Picked up on the $7.99 deal', n: plural(o.larges, 'large 1-topping'), v: o.pickup },
            o.mediums >= 2
              ? { t: 'Mix & Match, pickup or delivery', n: `${o.mediums} mediums instead`, v: o.mixMatch }
              : { t: 'One medium, menu estimate', n: 'Mix & Match needs two items', v: o.mixMatch },
            { t: 'Menu price, no deal', n: `${plural(o.larges, 'large cheese').replace('cheeses', 'cheese')}, toppings extra`, v: o.menu },
          ].map((r) => (
            <li key={r.t} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-[14.5px] font-semibold leading-snug text-[#111827]">
                {r.t}
                <span className="block text-[13px] font-normal text-[#4B5563]">{r.n}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[1.35rem] font-extrabold leading-none tabular-nums text-[#111827]">{usd(r.v.total)}</span>
                <span className="text-[13px] tabular-nums text-[#4B5563]">{usd(r.v.each)} each</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] leading-relaxed text-[#4B5563]">Before tax, delivery fee and tip. Soda included where you chose it.</p>
      </div>
    </div>
  );
}
