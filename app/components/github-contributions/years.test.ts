import { expect, test } from 'bun:test';
import * as fc from 'fast-check';
import {
	contributionYears,
	FIRST_YEAR,
	isContributionYear,
	yearRange,
} from './years';

const DAY = 24 * 60 * 60 * 1000;

const instant = fc.date({
	min: new Date('2020-01-01T00:00:00Z'),
	max: new Date('2100-12-31T23:59:59Z'),
	noInvalidDate: true,
});

const pastYear = instant.chain((now) =>
	fc.tuple(
		fc.constant(now),
		fc.integer({ min: FIRST_YEAR, max: now.getUTCFullYear() - 1 }),
	),
);

test('the API accepts every year the page offers, however long it was cached', () => {
	fc.assert(
		fc.property(instant, fc.nat({ max: 400 * DAY }), (rendered, age) => {
			const served = new Date(rendered.getTime() + age);
			for (const year of contributionYears(rendered)) {
				expect(isContributionYear(year, served)).toBe(true);
			}
		}),
	);
});

test('the page offers the last five years in UTC, newest first', () => {
	fc.assert(
		fc.property(instant, (now) => {
			const newest = now.getUTCFullYear();
			expect(contributionYears(now)).toEqual(
				[0, 1, 2, 3, 4].map((age) => newest - age),
			);
		}),
	);
});

test('a past year runs from its first to its last second in UTC', () => {
	fc.assert(
		fc.property(pastYear, ([now, year]) => {
			expect(yearRange(year, now)).toEqual({
				from: `${year}-01-01T00:00:00.000Z`,
				to: `${year}-12-31T23:59:59.000Z`,
			});
		}),
	);
});

test('the current year is the year up to now, within GitHub’s one-year limit', () => {
	fc.assert(
		fc.property(instant, (now) => {
			const { from, to } = yearRange(now.getUTCFullYear(), now);
			const span = Date.parse(to) - Date.parse(from);
			expect(to).toBe(now.toISOString());
			expect(span).toBeGreaterThanOrEqual(365 * DAY);
			expect(span).toBeLessThanOrEqual(366 * DAY);
		}),
	);
});
