'use client';

import { AnimatePresence } from 'motion/react';
import { memo, useLayoutEffect, useRef, useState } from 'react';
import ActivityTooltip from './activity-tooltip';
import type { ContributionCalendar } from './github';

const CELL = 10;
const GAP = 3;
// "jan" needs about two weeks of room, so shorter months go unlabelled
const MIN_LABEL_WEEKS = 3;

interface HoveredDay {
	count: number;
	date: string;
	x: number;
	y: number;
}

interface WeeksProps {
	contributions: ContributionCalendar;
	onHover: (day: HoveredDay) => void;
}

// Memoised so moving across the days only redraws the tooltip
const Weeks = memo(function Weeks({ contributions, onHover }: WeeksProps) {
	const { weeks, colors } = contributions;

	return weeks.map((week, index) => (
		<div
			key={week.firstDay}
			// A year can start midweek, which leaves its first column short
			className={`flex flex-col gap-[3px] ${index === 0 ? 'justify-end' : ''}`}
		>
			{week.contributionDays.map((day) => {
				// GitHub's colors run from least to most, so a day's index is its level
				const level =
					day.contributionCount > 0 ? colors.indexOf(day.color) + 1 : 0;

				return (
					<span
						key={day.date}
						role='presentation'
						onMouseEnter={(event) => {
							const cell = event.currentTarget.getBoundingClientRect();
							onHover({
								count: day.contributionCount,
								date: day.date,
								x: cell.left + cell.width / 2,
								y: cell.top,
							});
						}}
						className='block size-2.5 rounded-[2px]'
						style={{ backgroundColor: `var(--contribution-${level})` }}
					/>
				);
			})}
		</div>
	));
});

interface Props {
	contributions: ContributionCalendar;
}

export default function Calendar({ contributions }: Props) {
	const [hovered, setHovered] = useState<HoveredDay | null>(null);
	const scrollRef = useRef<HTMLDivElement>(null);

	// A full year is wider than a phone, so start at the most recent weeks.
	// Switching years shows the skeleton, so this remounts for each year.
	useLayoutEffect(() => {
		const scroller = scrollRef.current;
		if (scroller) scroller.scrollLeft = scroller.scrollWidth;
	}, []);

	return (
		<div>
			<div
				ref={scrollRef}
				// The tooltip is fixed to the screen, so it can't follow the cells
				onScroll={() => setHovered(null)}
				className='overflow-x-auto [scrollbar-width:none]'
			>
				<div className='w-max'>
					<ul
						aria-hidden
						className='flex w-0 min-w-full gap-[3px] overflow-hidden text-sm text-soft'
					>
						{contributions.months.map(({ firstDay, name, totalWeeks }) => (
							<li
								key={firstDay}
								className={`shrink-0 ${totalWeeks < MIN_LABEL_WEEKS ? 'invisible' : ''}`}
								style={{ width: totalWeeks * (CELL + GAP) - GAP }}
							>
								{name.toLowerCase()}
							</li>
						))}
					</ul>
					<div
						role='img'
						aria-label={`Contribution calendar, ${contributions.totalContributions} in total`}
						className='mt-2 flex gap-[3px]'
						onMouseLeave={() => setHovered(null)}
					>
						<Weeks contributions={contributions} onHover={setHovered} />
					</div>
				</div>
			</div>
			<AnimatePresence>
				{hovered && <ActivityTooltip key='activity-tooltip' {...hovered} />}
			</AnimatePresence>
		</div>
	);
}
