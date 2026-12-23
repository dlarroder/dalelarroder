'use client';

import classNames from 'classnames';
import {
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useEffect,
	useReducer,
	useRef,
} from 'react';
import ToyButton from '../toy-button';
import {
	COLS,
	type Direction,
	type Game,
	newGame,
	ROWS,
	score,
	step,
	turn,
} from './game';

const TICK = 110;
const SWIPE = 18;
const KEY_GRACE = 600;

const KEYS: Record<string, Direction> = {
	arrowup: 'up',
	arrowdown: 'down',
	arrowleft: 'left',
	arrowright: 'right',
	w: 'up',
	s: 'down',
	a: 'left',
	d: 'right',
};

interface State {
	game: Game;
	started: boolean;
	running: boolean;
}

type Action =
	| { type: 'press' }
	| { type: 'pause' }
	| { type: 'turn'; direction: Direction }
	| { type: 'step'; roll: number };

function reducer(state: State, action: Action): State {
	if (action.type === 'press') {
		if (state.running) return state;
		const game = state.game.status === 'playing' ? state.game : newGame();
		return { game, started: true, running: true };
	}
	if (!state.running) return state;
	if (action.type === 'pause') return { ...state, running: false };

	const game =
		action.type === 'turn'
			? turn(state.game, action.direction)
			: step(state.game, action.roll);
	return { ...state, game, running: game.status === 'playing' };
}

function labelFor({ game, started }: State) {
	if (!started) return 'start';
	if (game.status === 'crashed') return 'again';
	if (game.status === 'won') return 'you win';
	return 'resume';
}

export default function SnakeGame() {
	const [state, dispatch] = useReducer(reducer, null, () => ({
		game: newGame(),
		started: false,
		running: false,
	}));
	const { game, running } = state;
	const label = labelFor(state);
	const boardRef = useRef<HTMLButtonElement>(null);
	const swipeFrom = useRef<{ id: number; x: number; y: number } | null>(null);
	const pressedWhileRunning = useRef(false);
	const stoppedAt = useRef(Number.NEGATIVE_INFINITY);

	useEffect(() => {
		if (!running) return;
		const timer = setInterval(
			() => dispatch({ type: 'step', roll: Math.random() }),
			TICK,
		);
		return () => {
			clearInterval(timer);
			stoppedAt.current = performance.now();
		};
	}, [running]);

	useEffect(() => {
		if (!boardRef.current) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) dispatch({ type: 'pause' });
		});
		observer.observe(boardRef.current);
		return () => observer.disconnect();
	}, []);

	function handleClick(event: MouseEvent) {
		const fromKeyboard = event.detail === 0;
		if (pressedWhileRunning.current && !fromKeyboard) return;
		dispatch({ type: 'press' });
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (event.key === 'Escape') dispatch({ type: 'pause' });
		const direction = KEYS[event.key.toLowerCase()];
		// Keys meant for the snake can still arrive just after a crash
		const inGame = running || performance.now() - stoppedAt.current < KEY_GRACE;
		if (!direction || !inGame) return;
		event.preventDefault();
		dispatch({ type: 'turn', direction });
	}

	function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
		if (swipeFrom.current) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		swipeFrom.current = {
			id: event.pointerId,
			x: event.clientX,
			y: event.clientY,
		};
		pressedWhileRunning.current = running;
	}

	function handlePointerMove(event: PointerEvent) {
		const from = swipeFrom.current;
		if (!running || from?.id !== event.pointerId) return;
		const x = event.clientX - from.x;
		const y = event.clientY - from.y;
		if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE) return;

		const sideways = Math.abs(x) > Math.abs(y);
		const direction = sideways
			? x > 0
				? 'right'
				: 'left'
			: y > 0
				? 'down'
				: 'up';
		dispatch({ type: 'turn', direction });
		swipeFrom.current = { id: from.id, x: event.clientX, y: event.clientY };
	}

	function endSwipe(event: PointerEvent) {
		if (swipeFrom.current?.id === event.pointerId) swipeFrom.current = null;
	}

	return (
		<div className='w-full max-w-[560px]'>
			<ToyButton
				ref={boardRef}
				aria-label={`snakegame, ${running ? 'playing' : label}`}
				className={classNames(
					'relative block w-full select-none',
					running && 'touch-none',
				)}
				onClick={handleClick}
				onKeyDown={handleKeyDown}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={endSwipe}
				onPointerCancel={endSwipe}
				onLeave={() => dispatch({ type: 'pause' })}
			>
				<svg
					aria-hidden
					viewBox={`0 0 ${COLS} ${ROWS}`}
					className='block w-full'
				>
					<pattern
						id='snake-dots'
						width='1'
						height='1'
						patternUnits='userSpaceOnUse'
					>
						<rect
							x='0.45'
							y='0.45'
							width='0.1'
							height='0.1'
							fill='var(--contribution-0)'
						/>
					</pattern>
					<rect width={COLS} height={ROWS} fill='url(#snake-dots)' />
					{game.food && (
						<rect
							x={game.food[0] + 0.2}
							y={game.food[1] + 0.2}
							width='0.6'
							height='0.6'
							fill='var(--contribution-2)'
						/>
					)}
					{game.snake.map(([x, y], index) => (
						<rect
							key={`${x},${y}`}
							data-head={index === 0 ? '' : undefined}
							x={x + 0.05}
							y={y + 0.05}
							width='0.9'
							height='0.9'
							fill='var(--ink)'
						/>
					))}
				</svg>
				{!running && (
					<span className='absolute inset-0 grid place-items-center'>
						<span className='rounded-lg bg-ink px-4 py-1.5 text-bg'>
							{label}
						</span>
					</span>
				)}
			</ToyButton>
			<div className='mt-3 flex justify-between text-sm text-soft tabular-nums'>
				<span data-score>{score(game)}</span>
				{running && (
					<>
						<span className='[@media(hover:none)]:hidden'>
							arrow keys or wasd
						</span>
						<span className='hidden [@media(hover:none)]:inline'>
							swipe to turn
						</span>
					</>
				)}
			</div>
			<p role='status' className='sr-only'>
				{game.status !== 'playing' && `game over, score ${score(game)}`}
			</p>
		</div>
	);
}
