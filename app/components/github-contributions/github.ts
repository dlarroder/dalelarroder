import type { ContributionCalendar } from './github-schema';

export const GITHUB_USERNAME = 'dlarroder';

type ContributionWeeks = ContributionCalendar['weeks'];

type ContributionDay = ContributionWeeks[0]['contributionDays'][0];

export const getBestDay = (weeks: ContributionWeeks) => {
	let bestDay: { day: string; count: number } = { day: '', count: 0 };

	weeks.forEach((week) => {
		week.contributionDays.forEach((day) => {
			if (day.contributionCount > bestDay.count) {
				bestDay = { day: day.date, count: day.contributionCount };
			}
		});
	});

	return bestDay;
};

export const getDaysFromContribution = (weeks: ContributionWeeks) => {
	return weeks.flatMap((week) => week.contributionDays).length;
};

// GitHub returns every day in the range, so neighbours in the list are
// consecutive days
export function getLongestStreak(
	contributionDays: Pick<ContributionDay, 'contributionCount'>[],
) {
	let longest = 0;
	let run = 0;

	for (const { contributionCount } of contributionDays) {
		run = contributionCount > 0 ? run + 1 : 0;
		longest = Math.max(longest, run);
	}

	return longest;
}
