import { Montserrat } from 'next/font/google';

/** Montserrat, shared by the redesigned pages and the header menu panel. */
export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-montserrat',
});
