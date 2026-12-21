import { Hanken_Grotesk, Libre_Caslon_Text } from 'next/font/google';

export const hanken = Hanken_Grotesk({
	weight: ['400', '500'],
	variable: '--font-hanken',
	subsets: ['latin'],
	display: 'swap',
});

// Only for the opening phrase on each page and post titles
export const caslon = Libre_Caslon_Text({
	weight: '400',
	style: 'italic',
	variable: '--font-caslon',
	subsets: ['latin'],
	display: 'swap',
});
