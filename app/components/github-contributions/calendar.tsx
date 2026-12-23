'use client';

import classNames from 'classnames';
import { AnimatePresence } from 'motion/react';
import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import ActivityTooltip, { describeDay } from './activity-tooltip';
import type { ContributionCalendar } from './github-schema';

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

function placeOver(cell: HTMLElement): HoveredDay {
	const { left, top, width } = cell.getBoundingClientRect();
	return {
		count: Number(cell.dataset.count),
		date: cell.dataset.date ?? '',
		x: left + width / 2,
		y: top,
	};
}

interface WeeksProps {
	contributions: ContributionCalendar;
	activeIndex: number;
	compact: boolean;
	onShow: (day: HoveredDay) => void;
	onFocusDay: (index: number) => void;
}

function Weeks({
	contributions,
	activeIndex,
	compact,
	onShow,
	onFocusDay,
}: WeeksProps) {
	const { weeks, colors } = contributions;
	// Days are numbered in date order, so a week is always 7 apart
	let index = 0;

	return weeks.map((week, weekIndex) => (
		<div
			key={week.firstDay}
			// A year can start midweek, which leaves its first column short
			className={`flex flex-col gap-[3px] ${weekIndex === 0 ? 'justify-end' : ''}`}
		>
			{week.contributionDays.map((day) => {
				const dayIndex = index++;
				// GitHub's colors run from least to most, so a day's index is its level
				const level =
					day.contributionCount > 0 ? colors.indexOf(day.color) + 1 : 0;

				return (
					<button
						key={day.date}
						type='button'
						tabIndex={dayIndex === activeIndex ? 0 : -1}
						aria-label={describeDay(day.contributionCount, day.date)}
						data-index={dayIndex}
						data-count={day.contributionCount}
						data-date={day.date}
						onMouseEnter={(event) => onShow(placeOver(event.currentTarget))}
						onFocus={(event) => {
							onFocusDay(dayIndex);
							onShow(placeOver(event.currentTarget));
						}}
						className={classNames(
							'block cursor-default rounded-[2px] focus-visible:outline-offset-1',
							compact ? 'size-[9px]' : 'size-2.5',
						)}
						style={{ backgroundColor: `var(--contribution-${level})` }}
					/>
				);
			})}
		</div>
	));
}

const STEPS: Record<string, number> = {
	ArrowUp: -1,
	ArrowDown: 1,
	ArrowLeft: -7,
	ArrowRight: 7,
};

interface Props {
	contributions: ContributionCalendar;
	// Smaller, without month names, and padded to scroll edge to edge in a frame
	compact?: boolean;
}

export default function Calendar({ contributions, compact = false }: Props) {
	const [hovered, setHovered] = useState<HoveredDay | null>(null);
	const totalDays = contributions.weeks.reduce(
		(total, week) => total + week.contributionDays.length,
		0,
	);
	// Tab lands on the latest day, next to where the calendar starts scrolled
	const [activeIndex, setActiveIndex] = useState(totalDays - 1);
	const scrollRef = useRef<HTMLDivElement>(null);
	const daysRef = useRef<HTMLFieldSetElement>(null);

	function moveFocus(event: KeyboardEvent<HTMLFieldSetElement>) {
		let next: number;
		if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = totalDays - 1;
		else if (event.key in STEPS) next = activeIndex + STEPS[event.key];
		else return;

		event.preventDefault();
		next = Math.min(Math.max(next, 0), totalDays - 1);
		daysRef.current
			?.querySelector<HTMLElement>(`[data-index="${next}"]`)
			?.focus();
	}

	// Moving focus can scroll the calendar. The tooltip is fixed to the screen,
	// so it follows the focused day, or hides when the mouse placed it.
	function followScroll() {
		const focused = document.activeElement;
		setHovered(
			focused instanceof HTMLElement && daysRef.current?.contains(focused)
				? placeOver(focused)
				: null,
		);
	}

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
				onScroll={followScroll}
				className='overflow-x-auto [scrollbar-width:none]'
			>
				<div className={classNames('w-max', compact && 'mx-auto px-4 sm:px-7')}>
					{!compact && (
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
					)}
					<fieldset
						ref={daysRef}
						aria-label={`Contribution calendar, ${contributions.totalContributions} in total. Use the arrow keys to move between days.`}
						className={classNames('flex gap-[3px]', !compact && 'mt-2')}
						onKeyDown={moveFocus}
						onMouseLeave={() => setHovered(null)}
						onBlur={(event) => {
							// Only when focus leaves the calendar, not when it moves between days
							if (!event.currentTarget.contains(event.relatedTarget)) {
								setHovered(null);
							}
						}}
					>
						<Weeks
							contributions={contributions}
							activeIndex={activeIndex}
							compact={compact}
							onShow={setHovered}
							onFocusDay={setActiveIndex}
						/>
					</fieldset>
				</div>
			</div>
			<AnimatePresence>
				{hovered && <ActivityTooltip key='activity-tooltip' {...hovered} />}
			</AnimatePresence>
		</div>
	);
}
