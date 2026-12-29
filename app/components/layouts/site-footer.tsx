import Link from 'next/link';
import ThemeSwitch from './theme-switch/theme-switch';

const pages = ['projects', 'thoughts', 'play', 'uses', 'stats'] as const;

export type PageName = (typeof pages)[number];

const socials = [
	{ label: 'linkedin', href: 'https://www.linkedin.com/in/dale-larroder/' },
	{ label: 'github', href: 'https://github.com/dlarroder' },
	{ label: 'twitter', href: 'https://x.com/dalelarroder' },
	{ label: 'email', href: 'mailto:hi@dalelarroder.com' },
	{ label: 'code', href: 'https://github.com/dlarroder/dalelarroder' },
];

interface Props {
	variant: 'pages' | 'social';
	current?: PageName;
}

export default function SiteFooter({ variant, current }: Props) {
	return (
		<footer className='mt-22 flex items-center justify-between gap-3 text-soft sm:gap-6 sm:mt-32'>
			<nav
				aria-label={variant === 'pages' ? 'Pages' : 'Social links'}
				className='flex flex-wrap gap-x-3 sm:gap-x-6'
			>
				{variant === 'pages'
					? pages.map((page) => (
							<Link
								key={page}
								href={`/${page}`}
								aria-current={page === current ? 'page' : undefined}
								className={`py-1.5 hover:text-ink ${page === current ? 'text-ink' : 'link'}`}
							>
								{page}
							</Link>
						))
					: socials.map(({ label, href }) => (
							<a key={label} href={href} className='link py-1.5 hover:text-ink'>
								{label}
							</a>
						))}
			</nav>
			<ThemeSwitch />
		</footer>
	);
}
