import Analytics from 'app/components/analytics/analytics';
import LenisProvider from 'app/components/providers/LenisProvider';
import ThemeProvider from 'app/components/providers/ThemeProvider';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { caslon, hanken } from './fonts';
import './tailwind.css';

export const metadata: Metadata = {
	title: {
		template: '%s | Dale Larroder',
		default: 'Dale Larroder',
	},
	description:
		'software engineer from the philippines, building where product meets platform.',
	metadataBase: new URL('https://dalelarroder.com'),
};

interface RootLayoutProps {
	children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
	return (
		<html
			lang='en'
			suppressHydrationWarning
			className={`${hanken.variable} ${caslon.variable}`}
		>
			<head>
				<meta name='msapplication-TileColor' content='#161718' />
				<meta name='theme-color' content='#fdfdfd' />
				<link rel='alternate' type='application/rss+xml' href='/feed.xml' />
			</head>
			<body className='font-sans antialiased'>
				<ThemeProvider
					attribute='class'
					defaultTheme='light'
					themes={['dark', 'light']}
				>
					<LenisProvider>{children}</LenisProvider>
					{process.env.NODE_ENV === 'production' && <Analytics />}
				</ThemeProvider>
			</body>
		</html>
	);
}
