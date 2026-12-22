import { expect, test } from 'bun:test';
import * as fc from 'fast-check';
import { getLongestStreak } from './github';

const DAY = 24 * 60 * 60 * 1000;

const firstDay = fc.oneof(
	fc.constantFrom('2024-03-05', '2024-10-25', '2025-03-05', '2025-10-25'),
	fc
		.date({
			min: new Date('2015-01-01T00:00:00Z'),
			max: new Date('2100-01-01T00:00:00Z'),
			noInvalidDate: true,
		})
		.map((date) => date.toISOString().slice(0, 10)),
);

const counts = fc.array(
	fc.oneof(
		{ arbitrary: fc.constant(0), weight: 1 },
		{ arbitrary: fc.integer({ min: 1, max: 20 }), weight: 4 },
	),
	{ maxLength: 400 },
);

function days(first: string, contributions: number[]) {
	const start = Date.parse(`${first}T00:00:00Z`);
	return contributions.map((contributionCount, index) => ({
		date: new Date(start + index * DAY).toISOString().slice(0, 10),
		contributionCount,
		color: '',
	}));
}

function longestRun(contributions: number[]) {
	const runs = contributions
		.map((count) => (count > 0 ? '1' : '0'))
		.join('')
		.split('0');
	return Math.max(0, ...runs.map((run) => run.length));
}

test('the longest streak is the longest run of days with contributions', () => {
	fc.assert(
		fc.property(firstDay, counts, (first, contributions) => {
			expect(getLongestStreak(days(first, contributions))).toBe(
				longestRun(contributions),
			);
		}),
	);
});
