import { parseISO } from 'date-fns';

export const GITHUB_USERNAME = 'dlarroder';

// GitHub's dates have no time zone; `new Date` would read them as UTC and
// show the day before anywhere west of it
export function parseGithubDay(date: string) {
	return parseISO(date.slice(0, 10));
}

export type GithubResponse = {
	user: {
		contributionsCollection: {
			contributionCalendar: {
				colors: string[];
				totalContributions: number;
				weeks: {
					contributionDays: {
						color: string;
						date: string;
						contributionCount: number;
					}[];
					firstDay: string;
				}[];
				months: { firstDay: string; name: string; totalWeeks: number }[];
			};
		};
	};
};

type GithubUser = GithubResponse['user'];

export type ContributionCalendar =
	GithubUser['contributionsCollection']['contributionCalendar'];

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
