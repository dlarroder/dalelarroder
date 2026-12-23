import { expect, test } from 'bun:test';
import * as fc from 'fast-check';
import {
	type Cell,
	COLS,
	type Direction,
	type Game,
	newGame,
	ROWS,
	score,
	step,
	turn,
} from './game';

const key = ([x, y]: Cell) => `${x},${y}`;

function game(changes: Partial<Game>): Game {
	return { ...newGame(), ...changes };
}

test('a new game has five cells heading for the first food', () => {
	expect(newGame()).toEqual({
		snake: [
			[12, 12],
			[11, 12],
			[10, 12],
			[9, 12],
			[8, 12],
		],
		food: [25, 12],
		direction: 'right',
		turns: [],
		status: 'playing',
	});
	expect(score(newGame())).toBe(0);
});

test('a step moves the head one cell and keeps the length', () => {
	expect(step(newGame(), 0).snake).toEqual([
		[13, 12],
		[12, 12],
		[11, 12],
		[10, 12],
		[9, 12],
	]);
});

test.each([0, 0.999])('eating grows the snake, with roll %p', (roll) => {
	const after = step(game({ food: [13, 12] }), roll);
	expect(after.snake).toHaveLength(6);
	expect(score(after)).toBe(1);
	expect(after.food).not.toBeNull();
	expect(after.snake.map(key)).not.toContain(key(after.food as Cell));
});

const edges: [Direction, Cell][] = [
	['up', [5, 0]],
	['down', [5, ROWS - 1]],
	['left', [0, 5]],
	['right', [COLS - 1, 5]],
];
test.each(edges)('leaving the board going %s crashes', (direction, head) => {
	const before = game({ snake: [head], direction });
	const after = step(before, 0);
	expect(after.status).toBe('crashed');
	expect(after.snake).toEqual(before.snake);
});

test('running into its own body crashes', () => {
	const snake: Cell[] = [
		[5, 5],
		[5, 6],
		[6, 6],
		[6, 5],
		[6, 4],
	];
	expect(step(game({ snake }), 0).status).toBe('crashed');
});

test('the head can take the cell the tail is leaving', () => {
	const snake: Cell[] = [
		[5, 5],
		[5, 6],
		[6, 6],
		[6, 5],
	];
	const after = step(game({ snake }), 0);
	expect(after.status).toBe('playing');
	expect(after.snake[0]).toEqual([6, 5]);
});

test('turns that repeat or reverse the last one are ignored', () => {
	expect(turn(newGame(), 'right').turns).toEqual([]);
	expect(turn(newGame(), 'left').turns).toEqual([]);
	const up = turn(newGame(), 'up');
	expect(turn(up, 'up').turns).toEqual(['up']);
	expect(turn(up, 'down').turns).toEqual(['up']);
});

test('at most three turns wait', () => {
	const directions: Direction[] = ['up', 'left', 'down', 'right'];
	expect(directions.reduce(turn, newGame()).turns).toEqual([
		'up',
		'left',
		'down',
	]);
});

test('two turns within one tick both happen, in order', () => {
	const queued = turn(turn(newGame(), 'up'), 'left');
	const first = step(queued, 0);
	expect(first.snake[0]).toEqual([12, 11]);
	expect(step(first, 0).snake[0]).toEqual([11, 11]);
});

test('filling the board wins', () => {
	const cells: Cell[] = [];
	for (let y = 0; y < ROWS; y++) {
		for (let i = 0; i < COLS; i++) {
			cells.push([y % 2 === 0 ? i : COLS - 1 - i, y]);
		}
	}
	const [food, ...snake] = cells;
	const after = step(game({ snake, food, direction: 'left' }), 0);
	expect(after.status).toBe('won');
	expect(after.food).toBeNull();
	expect(after.snake).toHaveLength(COLS * ROWS);
});

test('a finished game no longer changes', () => {
	for (const status of ['crashed', 'won'] as const) {
		const over = game({ status });
		expect(step(over, 0)).toBe(over);
		expect(turn(over, 'up')).toBe(over);
	}
});

test('a playing snake never overlaps itself, its food or the edge', () => {
	const move = fc.oneof(
		fc.constantFrom<Direction>('up', 'down', 'left', 'right'),
		fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }),
	);
	fc.assert(
		fc.property(fc.array(move, { maxLength: 200 }), (moves) => {
			let current = newGame();
			for (const next of moves) {
				current =
					typeof next === 'number' ? step(current, next) : turn(current, next);
				if (current.status !== 'playing') return;
				const cells = current.snake.map(key);
				expect(new Set(cells).size).toBe(cells.length);
				expect(cells).not.toContain(key(current.food as Cell));
				for (const [x, y] of current.snake) {
					expect(x >= 0 && x < COLS && y >= 0 && y < ROWS).toBe(true);
				}
			}
		}),
	);
});
