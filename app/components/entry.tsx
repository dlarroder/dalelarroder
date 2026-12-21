import Link from 'next/link';

interface Props {
	href: string;
	title: string;
	note?: string;
}

// A list row: an underlined title with a quiet line below, clickable as one
export default function Entry({ href, title, note }: Props) {
	return (
		<li className='relative'>
			{href.startsWith('/') ? (
				<Link href={href} className='link row-link'>
					{title}
				</Link>
			) : (
				<a
					href={href}
					target='_blank'
					rel='noopener noreferrer'
					className='link row-link'
				>
					{title}
				</a>
			)}
			{note && <p className='text-pretty text-soft'>{note}</p>}
		</li>
	);
}
