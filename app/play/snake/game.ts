export const COLS = 28;
export const ROWS = 16;
const START_LENGTH = 5;
const MAX_TURNS = 3;

export type Cell = readonly [x: number, y: number];
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Game {
	// Head first
	snake: readonly Cell[];
	food: Cell | null;
	direction: Direction;
	turns: readonly Direction[];
	status: 'playing' | 'crashed' | 'won';
}

const MOVES: Record<Direction, Cell> = {
	up: [0, -1],
	down: [0, 1],
	left: [-1, 0],
	right: [1, 0],
};

const OPPOSITE: Record<Direction, Direction> = {
	up: 'down',
	down: 'up',
	left: 'right',
	right: 'left',
};

function covers(cells: readonly Cell[], [x, y]: Cell) {
	return cells.some((cell) => cell[0] === x && cell[1] === y);
}

function isOnBoard([x, y]: Cell) {
	return x >= 0 && x < COLS && y >= 0 && y < ROWS;
}

function pickFood(snake: readonly Cell[], roll: number): Cell | null {
	const free: Cell[] = [];
	for (let y = 0; y < ROWS; y++) {
		for (let x = 0; x < COLS; x++) {
			if (!covers(snake, [x, y])) free.push([x, y]);
		}
	}
	return free[Math.floor(roll * free.length)] ?? null;
}

export function newGame(): Game {
	return {
		snake: Array.from({ length: START_LENGTH }, (_, i): Cell => [8 - i, 8]),
		food: [19, 8],
		direction: 'right',
		turns: [],
		status: 'playing',
	};
}

export function turn(game: Game, direction: Direction): Game {
	const last = game.turns.at(-1) ?? game.direction;
	if (
		game.status !== 'playing' ||
		game.turns.length === MAX_TURNS ||
		direction === last ||
		direction === OPPOSITE[last]
	) {
		return game;
	}
	return { ...game, turns: [...game.turns, direction] };
}

// `roll`, from 0 up to 1, picks where new food goes. It's passed in because
// Strict Mode runs reducers twice and expects the same answer.
export function step(game: Game, roll: number): Game {
	if (game.status !== 'playing') return game;

	const [direction = game.direction, ...turns] = game.turns;
	const [headX, headY] = game.snake[0];
	const [moveX, moveY] = MOVES[direction];
	const head: Cell = [headX + moveX, headY + moveY];
	const eats = game.food !== null && covers([head], game.food);
	const body = eats ? game.snake : game.snake.slice(0, -1);

	if (!isOnBoard(head) || covers(body, head)) {
		return { ...game, status: 'crashed' };
	}

	const snake = [head, ...body];
	const food = eats ? pickFood(snake, roll) : game.food;
	return {
		snake,
		food,
		direction,
		turns,
		status: food === null ? 'won' : 'playing',
	};
}

export function score(game: Game) {
	return game.snake.length - START_LENGTH;
}
