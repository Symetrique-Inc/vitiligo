import { Inter, Playfair_Display, Caveat } from 'next/font/google';

// Shared by the two root layouts (public pages in app/[lang] and the admin area).
export const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });
export const playfair = Playfair_Display({ variable: '--font-playfair', subsets: ['latin'], display: 'swap' });
export const caveat = Caveat({ variable: '--font-caveat', subsets: ['latin'], display: 'swap' });

export const fontClassNames = `${inter.variable} ${playfair.variable} ${caveat.variable}`;
