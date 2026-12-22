'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Calendar from './calendar';
import GithubCalendarSkeleton from './github-calendar-skeleton';
import type { ContributionCalendar } from './github-schema';
import GithubStats from './github-stats';
import YearSelect from './year-select';

const fetcher = async (url: string): Promise<ContributionCalendar> => {
	const res = await fetch(url);

	if (!res.ok) {
		throw new Error(`Failed to load contributions (${res.status})`);
	}

	return res.json();
};

interface Props {
	years: number[];
}

export default function GithubContributions({ years }: Props) {
	const [year, setYear] = useState(years[0]);

	const { data: contributions, error } = useSWR(
		`/api/github-contributions?year=${year}`,
		fetcher,
	);

	const failed = error && !contributions;

	// Only this year's failure hides the section; after an earlier year fails,
	// the visitor can still pick another
	if (failed && year === years[0]) return null;

	return (
		<section>
			<div className='mb-6 flex flex-wrap items-center justify-between gap-x-6'>
				<h2 className='text-soft'>github</h2>
				<YearSelect years={years} selectedYear={year} onYearChange={setYear} />
			</div>
			{failed ? (
				<p className='text-soft'>couldn&apos;t load {year}.</p>
			) : (
				<>
					{contributions ? (
						<Calendar key={year} contributions={contributions} />
					) : (
						<GithubCalendarSkeleton />
					)}
					<GithubStats contributions={contributions} />
				</>
			)}
		</section>
	);
}
