'use client';

import { useState, type ReactNode } from 'react';

export type MenuRow = { name: string; size?: string; section: string; price: number; calories?: string };

const CAPS: [number, string][] = [[0, 'Any price'], [6, 'Under $6'], [9, 'Under $9'], [15, 'Under $15']];

/** The checked-price table, with filters. Every row is in the served HTML. */
export default function MenuTable({ rows, caption, labels }: { rows: MenuRow[]; caption: string; labels: Record<string, string> }) {
  const [section, setSection] = useState('');
  const [cap, setCap] = useState(0);
  const [q, setQ] = useState('');

  const term = q.trim().toLowerCase();
  const shown = rows.filter(
    (r) => (!section || r.section === section) && (!cap || r.price < cap) && (!term || `${r.name} ${r.section}`.toLowerCase().includes(term)),
  );
  const sections = [...new Set(rows.map((r) => r.section))];
  const field = 'mt-1.5 h-11 w-full border border-[#D1D5DB] bg-white px-3 text-[15px] text-[#111827]';
  const label = (t: string, el: ReactNode) => (
    <label className="block text-[13.5px] font-semibold text-[#111827]">
      {t}
      {el}
    </label>
  );

  return (
    <div className="mx-auto mt-10 max-w-5xl">
      <div className="grid gap-4 border border-b-0 border-[#E5E7EB] bg-white p-4 sm:grid-cols-3 sm:p-5">
        {label('Find an item', <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="wings, pan, bacon" className={field} />)}
        {label(
          'Section',
          <select value={section} onChange={(e) => setSection(e.target.value)} className={field}>
            <option value="">Whole menu</option>
            {sections.map((s) => (
              <option key={s} value={s}>{labels[s] ?? s}</option>
            ))}
          </select>,
        )}
        {label(
          'Price',
          <select value={cap} onChange={(e) => setCap(Number(e.target.value))} className={field}>
            {CAPS.map(([n, t]) => (
              <option key={n} value={n}>{t}</option>
            ))}
          </select>,
        )}
        <p aria-live="polite" className="text-[14px] text-[#4B5563] sm:col-span-3">
          {shown.length ? `Showing ${shown.length} of ${rows.length} prices.` : 'Nothing we checked matches. Try a shorter word or a higher price.'}
        </p>
      </div>
      <div className="relative overflow-x-auto border border-[#E5E7EB] bg-white">
        <table className="w-full text-left text-[14.5px]">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-navy text-[12px] uppercase tracking-[0.06em] text-white">
            <tr>
              <th scope="col" className="px-4 py-3 font-bold">Item</th>
              <th scope="col" className="hidden px-4 py-3 font-bold sm:table-cell">Calories (as listed)</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Price</th>
            </tr>
          </thead>
          {sections
            .filter((s) => shown.some((r) => r.section === s))
            .map((s) => (
              <tbody key={s} className="text-[#374151]">
                <tr className="bg-[#F9FAFB]">
                  <th colSpan={3} scope="colgroup" className="px-4 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-[#111827]">
                    {labels[s] ?? s}
                  </th>
                </tr>
                {shown
                  .filter((r) => r.section === s)
                  .map((r) => (
                    <tr key={r.name} className="border-t border-[#E5E7EB]">
                      <th scope="row" className="px-4 py-2.5 font-semibold text-[#111827]">
                        {r.name}
                        {r.size ? <span className="ml-1.5 text-[12.5px] font-medium text-[#4B5563]">{r.size}</span> : null}
                        <span className="mt-0.5 block text-[13px] font-normal text-[#4B5563] sm:hidden">{r.calories || 'Calories not listed'}</span>
                      </th>
                      <td className="hidden px-4 py-2.5 text-[13.5px] text-[#4B5563] sm:table-cell">{r.calories || 'Not listed'}</td>
                      <td className="px-4 py-2.5 text-right font-extrabold tabular-nums text-brand">${r.price.toFixed(2)}</td>
                    </tr>
                  ))}
              </tbody>
            ))}
        </table>
      </div>
    </div>
  );
}
