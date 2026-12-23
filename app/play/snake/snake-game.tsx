'use client';

import classNames from 'classnames';
import {
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useReducer,
	useRef,
} from 'react';
import { flushSync } from 'react-dom';
import ToyButton from '../toy-button';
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
	// Where the snake was a step ago, which is where it glides from
	previous: readonly Cell[];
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
		const isNew = game !== state.game;
		return {
			game,
			previous: isNew ? game.snake : state.previous,
			started: true,
			running: true,
		};
	}
	if (!state.running) return state;
	if (action.type === 'pause') return { ...state, running: false };

	if (action.type === 'turn') {
		return { ...state, game: turn(state.game, action.direction) };
	}
	const game = step(state.game, action.roll);
	return {
		...state,
		game,
		previous: state.game.snake,
		running: game.status === 'playing',
	};
}

function newState(): State {
	const game = newGame();
	return { game, previous: game.snake, started: false, running: false };
}

function labelFor({ game, started }: State) {
	if (!started) return 'start';
	if (game.status === 'crashed') return 'again';
	if (game.status === 'won') return 'you win';
	return 'resume';
}

export default function SnakeGame() {
	const [state, dispatch] = useReducer(reducer, null, newState);
	const { game, previous, running } = state;
	const justAte = game.snake.length > previous.length;
	const label = labelFor(state);
	const boardRef = useRef<HTMLButtonElement>(null);
	const snakeRef = useRef<SVGGElement>(null);
	const elapsed = useRef(0);
	const swipeFrom = useRef<{ id: number; x: number; y: number } | null>(null);
	const pressedWhileRunning = useRef(false);
	const lastTick = useRef(Number.NEGATIVE_INFINITY);

	function drawGlide() {
		const left = 1 - Math.min(elapsed.current / TICK, 1);
		game.snake.forEach(([x, y], index) => {
			const [fromX, fromY] = previous[index] ?? [x, y];
			snakeRef.current?.children[index].setAttribute(
				'transform',
				`translate(${(fromX - x) * left} ${(fromY - y) * left})`,
			);
		});
	}
	const draw = useEffectEvent(drawGlide);

	useLayoutEffect(drawGlide);

	useEffect(() => {
		if (!running) return;
		let active = true;
		let last = performance.now();

		function onFrame() {
			if (!active) return;
			const now = performance.now();
			elapsed.current += now - last;
			last = now;
			if (elapsed.current >= TICK) {
				elapsed.current %= TICK;
				lastTick.current = now;
				// The new squares and their glide have to land in the same frame
				flushSync(() => dispatch({ type: 'step', roll: Math.random() }));
			}
			draw();
			requestAnimationFrame(onFrame);
		}

		requestAnimationFrame(onFrame);
		return () => {
			active = false;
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
		const inGame = running || performance.now() - lastTick.current < KEY_GRACE;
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
					{justAte && (
						<rect
							x={game.snake[0][0] + 0.2}
							y={game.snake[0][1] + 0.2}
							width='0.6'
							height='0.6'
							fill='var(--contribution-2)'
						/>
					)}
					<g ref={snakeRef}>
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
					</g>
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
