import type { ReactNode } from 'react';
import Skeleton from './skeleton';

export function StatList({ children }: { children: ReactNode }) {
	return (
		<dl className='mt-7 grid grid-cols-2 gap-6 sm:grid-cols-4'>{children}</dl>
	);
}

interface Props {
	label: string;
	// Left out while loading, which keeps the label and holds the value's line
	children?: ReactNode;
}

export default function StatItem({ label, children }: Props) {
	return (
		<div>
			<dt className='text-soft'>{label}</dt>
			<dd>{children ?? <Skeleton className='my-1 h-4 w-20' />}</dd>
		</div>
	);
}
