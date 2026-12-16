import localFont from 'next/font/local';

/*
 * The fonts live in src/fonts (SIL Open Font License), not on Google's servers,
 * so a build never fails because a download did.
 */

/** Montserrat, shared by the redesigned pages and the header menu panel. */
export const montserrat = localFont({
  src: '../fonts/montserrat-400-800.woff2',
  weight: '400 800',
  display: 'swap',
  variable: '--font-montserrat',
});

/** Poppins, the site-wide heading font. */
export const poppins = localFont({
  src: [
    { path: '../fonts/poppins-600.woff2', weight: '600' },
    { path: '../fonts/poppins-700.woff2', weight: '700' },
    { path: '../fonts/poppins-800.woff2', weight: '800' },
    { path: '../fonts/poppins-900.woff2', weight: '900' },
  ],
  display: 'swap',
  variable: '--font-poppins',
});
