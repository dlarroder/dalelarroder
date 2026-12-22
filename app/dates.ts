import { parseISO } from 'date-fns';

// Posts and GitHub give calendar days with no time zone. `new Date` reads
// those as UTC midnight, which is the day before anywhere west of UTC.
export function parseDay(date: string) {
	return parseISO(date.slice(0, 10));
}
