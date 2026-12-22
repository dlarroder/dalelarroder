export const FIRST_YEAR = 2015;
const YEARS_SHOWN = 5;

function utcYear(now: Date) {
	return now.getUTCFullYear();
}

export function contributionYears(now: Date) {
	return Array.from({ length: YEARS_SHOWN }, (_, age) => utcYear(now) - age);
}

export function isContributionYear(year: number, now: Date) {
	return Number.isInteger(year) && year >= FIRST_YEAR && year <= utcYear(now);
}

export function yearRange(year: number, now: Date) {
	if (year === utcYear(now)) {
		const yearAgo = new Date(now);
		yearAgo.setUTCFullYear(year - 1);
		return { from: yearAgo.toISOString(), to: now.toISOString() };
	}

	return {
		from: new Date(Date.UTC(year, 0, 1)).toISOString(),
		to: new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString(),
	};
}
