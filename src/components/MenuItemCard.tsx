import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import type { MenuItem } from '@/data/types';
import PriceTag from './PriceTag';

/**
 * The shared card shape. MenuItemCard and PostCard are deliberately built to
 * identical proportions — same 16:10 image, same padding, same type scale, same
 * bordered meta row — so a grid of either reads as the same component.
 */
export default function MenuItemCard({
  item,
  priority = false,
  flat = false,
}: {
  item: MenuItem;
  priority?: boolean;
  /** Square, centered card in the home page style (thin border, no rounding). */
  flat?: boolean;
}) {
  // Lead with a checked price where there is one, then the cheapest.
  const shown =
    item.sizes.find((s) => s.verified) ?? item.sizes.find((s) => s.price === item.price) ?? item.sizes[0];

  if (flat) {
    return (
      <article className="group flex h-full flex-col border border-[#E5E7EB] bg-white text-center transition-colors hover:border-navy">
        <Link href={`/menus-prices/${item.slug}`} className="relative block aspect-[16/10] overflow-hidden">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">{item.category}</p>
          <h3 className="mt-2 flex min-h-[2.75em] items-center justify-center font-heading text-[16px] font-extrabold uppercase leading-snug tracking-[0.01em] text-[#111827]">
            <Link href={`/menus-prices/${item.slug}`} className="hover:text-navy">
              {item.title}
            </Link>
          </h3>
          <div className="flex-1">
            <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#4B5563]">
              {item.description}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 border border-[#E5E7EB] bg-[#F9FAFB]">
            <div className="px-2 py-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                {item.sizes.length > 1 ? shown.name : 'Price'}
              </p>
              <p className="mt-1 font-heading text-[18px] font-extrabold leading-none text-brand">
                <PriceTag price={shown.price} verified={shown.verified} />
              </p>
            </div>
            <div className="border-l border-[#E5E7EB] px-2 py-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">Calories</p>
              <p className="mt-1 font-heading text-[18px] font-extrabold leading-none text-[#111827]">
                {item.calories}
              </p>
            </div>
          </div>

          <Link
            href={`/menus-prices/${item.slug}`}
            className="mt-3.5 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-navy-dark hover:text-brand"
          >
            Prices and calories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-navy">
      <Link href={`/menus-prices/${item.slug}`} className="relative block aspect-[16/10]">
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-navy">
          {item.category}
        </p>
        {/* Two-line clamps — see the note in PostCard. */}
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.75em] text-[17px] font-extrabold leading-snug text-ink">
          <Link href={`/menus-prices/${item.slug}`} className="hover:text-brand">
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-[14px] leading-relaxed text-ink-muted">
          {item.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
          {(() => {
            return (
              <p className="text-[17px] font-extrabold text-brand">
                {item.sizes.length > 1 ? (
                  <span className="mr-1 text-[12px] font-semibold text-ink-muted">{shown.name}</span>
                ) : null}
                <PriceTag price={shown.price} verified={shown.verified} />
              </p>
            );
          })()}
          <p className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-muted">
            <Flame className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            {item.calories} cal
          </p>
        </div>
      </div>
    </article>
  );
}
