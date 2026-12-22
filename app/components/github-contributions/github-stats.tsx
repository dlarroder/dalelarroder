import { parseDay } from 'app/dates';
import { format } from 'date-fns';
import StatItem, { StatList } from '../stat-item';
import {
	getBestDay,
	getDaysFromContribution,
	getLongestStreak,
} from './github';
import type { ContributionCalendar } from './github-schema';

interface Props {
	contributions?: ContributionCalendar;
}

export default function GithubStats({ contributions }: Props) {
	if (!contributions) {
		return (
			<StatList>
				<StatItem label='contributions' />
				<StatItem label='longest streak' />
				<StatItem label='best day' />
				<StatItem label='on average' />
			</StatList>
		);
	}

	const { weeks, totalContributions } = contributions;
	const bestDay = getBestDay(weeks);
	const longestStreak = getLongestStreak(
		weeks.flatMap((week) => week.contributionDays),
	);
	const average = totalContributions / getDaysFromContribution(weeks);

	return (
		<StatList>
			<StatItem label='contributions'>
				{totalContributions.toLocaleString('en-US')}
			</StatItem>
			<StatItem label='longest streak'>
				{longestStreak} {longestStreak === 1 ? 'day' : 'days'}
			</StatItem>
			{bestDay.count > 0 && (
				<StatItem label='best day'>
					{bestDay.count} on{' '}
					{format(parseDay(bestDay.day), 'MMM d').toLowerCase()}
				</StatItem>
			)}
			<StatItem label='on average'>{Math.round(average)} a day</StatItem>
		</StatList>
	);
}
