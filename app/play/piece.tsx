import classNames from 'classnames';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
	name: string;
	date: string;
	note: string;
	link: { label: string; href: string };
	// No side padding, for a piece that scrolls sideways
	flush?: boolean;
	children: ReactNode;
}

export default function Piece({
	name,
	date,
	note,
	link,
	flush,
	children,
}: Props) {
	return (
		<section className='mt-18 sm:mt-22'>
			<div
				className={classNames(
					// The site's own empty shade disappears against the tint
					'rounded-[10px] bg-tint py-7 [--contribution-0:#e4e6e9] sm:py-10 dark:[--contribution-0:#2e3134]',
					!flush &&
						'flex min-h-45 items-center justify-center px-4 sm:min-h-60 sm:px-10',
				)}
			>
				{children}
			</div>
			<div className='mt-4 flex justify-between gap-6'>
				<h2>{name}</h2>
				<p className='text-soft'>{date}</p>
			</div>
			<p className='text-soft'>
				{note}{' '}
				{link.href.startsWith('/') ? (
					<Link href={link.href} className='link whitespace-nowrap'>
						{link.label}
					</Link>
				) : (
					<a
						href={link.href}
						target='_blank'
						rel='noopener noreferrer'
						className='link whitespace-nowrap'
					>
						{link.label}
					</a>
				)}
			</p>
		</section>
	);
}
