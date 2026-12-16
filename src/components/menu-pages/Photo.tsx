import Image from 'next/image';
import { BODY, GRAY, INK, MUTED, WHITE } from './ui';

/**
 * One food photo with a fact from the page beside it. The photos show the kind
 * of item, not a Domino's product, and the caption says so.
 */
export default function Photo({
  src,
  alt,
  title,
  children,
  layout = 'left',
  tone = 'white',
}: {
  src: string;
  alt: string;
  title: string;
  children: React.ReactNode;
  /** Which side the photo sits on, or 'wide' for a full-width photo with text below. */
  layout?: 'left' | 'right' | 'wide';
  tone?: 'white' | 'gray' | 'navy';
}) {
  const bg = tone === 'navy' ? 'bg-navy-soft' : tone === 'gray' ? GRAY : WHITE;
  const note = <figcaption className={`mt-2 text-[12.5px] ${MUTED}`}>Photo of a similar dish, not a Domino’s product.</figcaption>;
  if (layout === 'wide') {
    return (
      <div className={`${bg} px-4 py-12`}>
        <figure className="mx-auto max-w-5xl">
          <div className="relative aspect-[16/9] sm:aspect-[21/9]">
            <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
          </div>
          {note}
        </figure>
        <div className="mx-auto mt-6 max-w-5xl sm:grid sm:grid-cols-[1fr_2fr] sm:gap-8">
          <p className={`text-[1.25rem] font-extrabold leading-tight ${INK}`}>{title}</p>
          <p className={`mt-3 text-[16px] leading-[1.75] sm:mt-0 ${BODY}`}>{children}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`${bg} px-4 py-14`}>
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2 md:items-center">
        <figure className={layout === 'right' ? 'md:order-2' : ''}>
          <div className="relative aspect-[16/10]">
            <Image src={src} alt={alt} fill sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
          </div>
          {note}
        </figure>
        <div>
          <p className={`text-[1.4rem] font-extrabold leading-tight ${INK}`}>{title}</p>
          <p className={`mt-3 text-[16px] leading-[1.75] ${BODY}`}>{children}</p>
        </div>
      </div>
    </div>
  );
}
