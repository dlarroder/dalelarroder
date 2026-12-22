'use client';

import { format } from 'date-fns';
import {
	type MotionStyle,
	motion,
	useReducedMotion,
	useSpring,
} from 'motion/react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { parseGithubDay } from './github';

const SPRING = { stiffness: 500, damping: 40 };
const EDGE = 8;

interface Props {
	count: number;
	date: string;
	x: number;
	y: number;
}

export function describeDay(count: number, date: string) {
	const formattedDate = format(
		parseGithubDay(date),
		'MMM d, yyyy',
	).toLowerCase();

	return `${count} ${count === 1 ? 'contribution' : 'contributions'}, ${formattedDate}`;
}

export default function ActivityTooltip({ count, date, x, y }: Props) {
	const prefersReducedMotion = useReducedMotion();
	// Starting at the first day, so the tooltip appears in place
	const left = useSpring(x, SPRING);
	const top = useSpring(y, SPRING);

	useEffect(() => {
		if (prefersReducedMotion) {
			left.jump(x);
			top.jump(y);
		} else {
			left.set(x);
			top.set(y);
		}
	}, [x, y, prefersReducedMotion, left, top]);

	return createPortal(
		<motion.div
			// Each day's button already gives screen readers this text
			aria-hidden
			className='pointer-events-none fixed z-50'
			// Motion sets CSS variables from motion values, but its types don't list them
			style={
				{
					left,
					top,
					// The bubble's clamp below needs the sliding position as a number
					'--left': left,
					'--page': `${document.documentElement.clientWidth}px`,
					transformOrigin: 'center bottom',
				} as MotionStyle
			}
			initial={{ opacity: 0, scale: 0.95 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.95 }}
			transition={{ duration: 0.1 }}
		>
			{/* Centred over the day, but pushed back inside near either edge */}
			<div
				className='absolute bottom-3 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-bg text-sm'
				style={{
					translate: `clamp(calc(${EDGE}px - var(--left) * 1px), -50%, calc(var(--page) - ${EDGE}px - var(--left) * 1px - 100%))`,
				}}
			>
				{describeDay(count, date)}
			</div>
			{/* The arrow stays over the day even when the bubble moves */}
			<div
				className='absolute bottom-[7px] h-0 w-0 -translate-x-1/2'
				style={{
					borderLeft: '5px solid transparent',
					borderRight: '5px solid transparent',
					borderTop: '5px solid var(--ink)',
				}}
			/>
		</motion.div>,
		document.body,
	);
}
