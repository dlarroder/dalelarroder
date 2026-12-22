import type { ContributionCalendar } from './github-schema';
import { yearRange } from './years';

const DAY = 24 * 60 * 60 * 1000;
const COLORS = ['#9be9a8', '#40c463', '#30a14e', '#216e39'];
const EMPTY = '#ebedf0';
const MONTHS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
];

function countFor(dayNumber: number) {
	return (dayNumber * 37) % 11 < 3 ? 0 : ((dayNumber * 13) % 9) + 1;
}

function colorFor(count: number) {
	if (count === 0) return EMPTY;
	return COLORS[Math.min(Math.floor((count - 1) / 3), COLORS.length - 1)];
}

function isoDay(time: number) {
	return new Date(time).toISOString().slice(0, 10);
}

export function fixtureContributions(
	year: number,
	now: Date,
): ContributionCalendar {
	const { from, to } = yearRange(year, now);
	const first = Date.parse(from.slice(0, 10));
	const last = Date.parse(to.slice(0, 10));

	const weeks: ContributionCalendar['weeks'] = [];
	for (let time = first; time <= last; time += DAY) {
		if (weeks.length === 0 || new Date(time).getUTCDay() === 0) {
			weeks.push({ firstDay: isoDay(time), contributionDays: [] });
		}
		const contributionCount = countFor(time / DAY);
		weeks[weeks.length - 1].contributionDays.push({
			date: isoDay(time),
			contributionCount,
			color: colorFor(contributionCount),
		});
	}

	const months: ContributionCalendar['months'] = [];
	for (const { firstDay } of weeks) {
		const monthStart = `${firstDay.slice(0, 7)}-01`;
		const month = months.at(-1);
		if (month?.firstDay === monthStart) month.totalWeeks++;
		else {
			months.push({
				firstDay: monthStart,
				name: MONTHS[Number(firstDay.slice(5, 7)) - 1],
				totalWeeks: 1,
			});
		}
	}

	const totalContributions = weeks
		.flatMap((week) => week.contributionDays)
		.reduce((total, day) => total + day.contributionCount, 0);

	return { colors: COLORS, totalContributions, weeks, months };
}
