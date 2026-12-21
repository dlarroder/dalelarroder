import StatItem, { StatList } from '../stat-item';
import { getAllTimeStats, getStatsThisWeek } from './wakatime';

const toHours = (seconds: number) => Math.round(seconds / 3600);

const formatHours = (hours: number) =>
	`${hours.toLocaleString('en-US')} ${hours === 1 ? 'hour' : 'hours'}`;

export default async function WakaStats() {
	const [allTime, thisWeek] = await Promise.all([
		getAllTimeStats(),
		getStatsThisWeek(),
	]);

	if (!allTime) {
		return null;
	}

	const weeklyAverage = toHours(thisWeek?.daily_average ?? 0);

	return (
		<section>
			<h2 className='text-soft'>coding</h2>
			<StatList>
				<StatItem label='all time'>
					{formatHours(Math.floor(allTime.total_seconds / 3600))}
				</StatItem>
				<StatItem label='on average'>
					{formatHours(toHours(allTime.daily_average))} a day
				</StatItem>
				{weeklyAverage > 0 && (
					<StatItem label='this week'>
						{formatHours(weeklyAverage)} a day
					</StatItem>
				)}
			</StatList>
		</section>
	);
}
