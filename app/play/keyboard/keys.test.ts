import { expect, test } from 'bun:test';
import { rows } from './keys';

test('there are five rows, each 16 units wide', () => {
	const widths = rows.map((row) =>
		row.reduce((total, key) => total + key.width, 0),
	);
	expect(widths).toEqual([16, 16, 16, 16, 16]);
});

test('no key code is used twice', () => {
	const codes = rows.flat().map((key) => key.code);
	expect(new Set(codes).size).toBe(codes.length);
});
