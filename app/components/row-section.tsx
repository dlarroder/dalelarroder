import type { ReactNode } from 'react';

// A quiet heading on the left with its rows on the right, stacked on phones
export default function RowSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className='grid gap-x-6 gap-y-4 sm:grid-cols-[120px_minmax(0,1fr)]'>
			<h2 className='text-soft'>{title}</h2>
			{children}
		</section>
	);
}
