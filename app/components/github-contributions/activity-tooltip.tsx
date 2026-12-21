'use client';

import { format, parseISO } from 'date-fns';
import { motion, useReducedMotion } from 'motion/react';
import { createPortal } from 'react-dom';

interface Props {
	count: number;
	date: string;
	x: number;
	y: number;
}

export default function ActivityTooltip({ count, date, x, y }: Props) {
	const prefersReducedMotion = useReducedMotion();
	const slide = prefersReducedMotion
		? { duration: 0 }
		: { type: 'spring' as const, stiffness: 500, damping: 40 };
	// GitHub's dates have no time zone; `new Date` would read them as UTC and
	// show the day before anywhere west of it
	const formattedDate = format(
		parseISO(date.slice(0, 10)),
		'MMM d, yyyy',
	).toLowerCase();

	return createPortal(
		<motion.div
			className='pointer-events-none fixed z-50 whitespace-nowrap'
			// Position comes only from initial/animate, so the spring can slide it
			// between cells; a static left/top here would snap it instead
			style={{
				translate: '-50% calc(-100% - 12px)',
				transformOrigin: 'center bottom',
			}}
			initial={{ left: x, top: y, opacity: 0, scale: 0.95 }}
			animate={{ left: x, top: y, opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.95 }}
			transition={{
				left: slide,
				top: slide,
				opacity: { duration: 0.1 },
				scale: { duration: 0.1 },
			}}
		>
			<div className='relative rounded-lg bg-ink px-3 py-1.5 text-sm text-bg'>
				{count} {count === 1 ? 'contribution' : 'contributions'},{' '}
				{formattedDate}
				<div
					className='absolute left-1/2 bottom-0 translate-y-full -translate-x-1/2 w-0 h-0'
					style={{
						borderLeft: '5px solid transparent',
						borderRight: '5px solid transparent',
						borderTop: '5px solid var(--ink)',
					}}
				/>
			</div>
		</motion.div>,
		document.body,
	);
}
