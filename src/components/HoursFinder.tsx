'use client';

import { useState } from 'react';

export type HoursRow = { state: string; city: string; url: string; mon: string; fri: string; sat: string; sun: string };

/** Every store in the hours sample, one state at a time. */
export default function HoursFinder({ rows }: { rows: HoursRow[] }) {
  const states = [...new Set(rows.map((r) => r.state))].sort();
  const [state, setState] = useState('Texas');
  const list = rows.filter((r) => r.state === state).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <div className="mx-auto mt-8 max-w-5xl">
      <label className="block max-w-xs text-[14px] font-semibold text-[#111827]">
        State
        <select value={state} onChange={(e) => setState(e.target.value)} className="mt-1 w-full border border-[#D1D5DB] bg-white px-3 py-2.5 text-[16px]">
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <p className="mt-4 text-[14.5px] text-[#4B5563]" aria-live="polite">
        {list.length} {list.length === 1 ? 'store' : 'stores'} from our sample in {state}. Closing times:
      </p>
      <div className="table-scroll mt-3 max-h-[26rem] overflow-y-auto border border-[#E5E7EB] bg-white">
        <table className="w-full min-w-[32rem] text-left text-[14.5px] text-[#374151]">
          <thead className="sticky top-0 bg-[#F3F4F6] text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5563]">
            <tr>
              {['Store', 'Monday', 'Friday', 'Saturday', 'Sunday'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {list.map((r) => (
              <tr key={r.url}>
                <th scope="row" className="px-4 py-2.5 font-semibold">
                  <a href={r.url} rel="noopener nofollow" className="text-navy-dark underline underline-offset-2">{r.city}</a>
                </th>
                <td className="px-4 py-2.5">{r.mon}</td>
                <td className="px-4 py-2.5">{r.fri}</td>
                <td className="px-4 py-2.5">{r.sat}</td>
                <td className="px-4 py-2.5">{r.sun}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
