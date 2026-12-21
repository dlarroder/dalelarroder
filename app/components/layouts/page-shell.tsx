import Link from 'next/link';
import type { ReactNode } from 'react';
import SiteFooter, { type PageName } from './site-footer';

interface Props {
	// Without a title, the page supplies its own h1
	title?: string;
	intro?: string;
	// Social links are for home, which also drops the link back to itself
	footer?: 'pages' | 'social';
	current?: PageName;
	children?: ReactNode;
}

export default function PageShell({
	title,
	intro,
	footer = 'pages',
	current,
	children,
}: Props) {
	return (
		<main className='mx-auto max-w-[740px] px-6 pt-18 pb-26 sm:pt-32 sm:pb-24'>
			{footer === 'pages' && (
				<p className='font-medium'>
					<Link
						href='/'
						className='underline-offset-4 hover:underline hover:decoration-line'
					>
						dale larroder
					</Link>
				</p>
			)}
			{title && (
				<h1 className='mt-7 text-soft'>
					<em className='font-serif text-ink tracking-[-0.01em]'>{title}.</em>{' '}
					{intro}
				</h1>
			)}
			{children}
			<SiteFooter variant={footer} current={current} />
		</main>
	);
}
