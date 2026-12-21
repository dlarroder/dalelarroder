'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

const days = [
	{ name: 'mon', commits: 4 },
	{ name: 'tue', commits: 12 },
	{ name: 'wed', commits: 7 },
	{ name: 'thu', commits: 0 },
	{ name: 'fri', commits: 9 },
];

interface Hovered {
	name: string;
	x: number;
}

interface Props {
	/** Keep one tooltip and slide it, instead of making one per day */
	glide?: boolean;
}

export default function TooltipDemo({ glide = false }: Props) {
	const [hovered, setHovered] = useState<Hovered | null>(null);
	const prefersReducedMotion = useReducedMotion();
	const hoveredDay = days.find((day) => day.name === hovered?.name);

	return (
		<div className='mt-5 flex justify-center rounded-[10px] bg-tint px-4 pt-16 pb-8'>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: only clears the tooltip; the buttons work by keyboard */}
			<div className='relative flex' onMouseLeave={() => setHovered(null)}>
				{days.map((day) => {
					const show = (element: HTMLElement) =>
						setHovered({
							name: day.name,
							x: element.offsetLeft + element.offsetWidth / 2,
						});

					return (
						<button
							key={day.name}
							type='button'
							aria-label={`${day.name}, ${day.commits} commits`}
							onMouseEnter={(event) => show(event.currentTarget)}
							onFocus={(event) => show(event.currentTarget)}
							onBlur={() => setHovered(null)}
							className='px-3 py-2 text-soft sm:px-5'
						>
							{day.name}
						</button>
					);
				})}
				<AnimatePresence>
					{hovered && hoveredDay && (
						<motion.div
							key={glide ? 'tooltip' : hovered.name}
							aria-hidden
							className='pointer-events-none absolute bottom-full left-0 mb-1 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-bg text-sm'
							style={{ translate: '-50%' }}
							initial={{ x: hovered.x, opacity: 0 }}
							animate={{ x: hovered.x, opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{
								x: prefersReducedMotion
									? { duration: 0 }
									: { type: 'spring', stiffness: 500, damping: 40 },
								opacity: { duration: 0.1 },
							}}
						>
							{hoveredDay.commits} commits
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
}
