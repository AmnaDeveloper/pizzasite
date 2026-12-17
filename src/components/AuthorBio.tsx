import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import type { Author } from '@/data/types';

/**
 * Who wrote the guide, in one line. The full biography lives on /team only, so
 * the same paragraph is not repeated under every article.
 */
export default function AuthorBio({ author }: { author: Author }) {
  return (
    <section
      id={author.slug}
      aria-label={`About ${author.name}`}
      className="scroll-mt-28 border border-[#E5E7EB] bg-[#F9FAFB] p-4"
    >
      <div className="flex items-center gap-4">
        <Image
          src={author.avatar}
          alt={author.avatarAlt}
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="text-lg font-extrabold text-ink">{author.name}</h2>
            <span className="inline-flex items-center gap-1 bg-navy-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-navy-dark">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {author.role}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link href={`/team#${author.slug}`} className="font-semibold text-navy hover:text-brand">
              About {author.name}
            </Link>
            {author.email ? (
              <a
                href={`mailto:${author.email}`}
                className="text-ink-muted hover:text-navy"
              >
                {author.email}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
