'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Calendar from './calendar';
import type { ContributionCalendar } from './github';
import GithubCalendarSkeleton from './github-calendar-skeleton';
import GithubStats from './github-stats';
import YearSelect from './year-select';

const fetcher = async (url: string): Promise<ContributionCalendar> => {
	const res = await fetch(url);

	if (!res.ok) {
		throw new Error(`Failed to load contributions (${res.status})`);
	}

	return res.json();
};

export default function GithubContributions() {
	const thisYear = new Date().getFullYear();
	const [year, setYear] = useState(thisYear);

	const { data: contributions, error } = useSWR(
		`/api/github-contributions?year=${year}`,
		fetcher,
	);

	const failed = error && !contributions;

	// Only this year's failure hides the section; after an earlier year fails,
	// the visitor can still pick another
	if (failed && year === thisYear) return null;

	return (
		<section>
			<div className='mb-6 flex flex-wrap items-center justify-between gap-x-6'>
				<h2 className='text-soft'>github</h2>
				<YearSelect selectedYear={year} onYearChange={setYear} />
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
