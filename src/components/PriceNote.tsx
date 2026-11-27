import { AlertCircle } from 'lucide-react';
import { priceNoteText } from '@/lib/price-source';

/**
 * The example-price caveat. Rendered anywhere a number that looks like a price
 * appears, so no page can display pricing without the qualification next to it.
 */
export default function PriceNote({ className = '' }: { className?: string }) {
  return (
    <p
      className={`flex items-start gap-2 rounded-md border border-navy/25 bg-navy-soft px-3 py-2 text-[13px] leading-snug text-navy-dark ${className}`}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{priceNoteText()}</span>
    </p>
  );
}
