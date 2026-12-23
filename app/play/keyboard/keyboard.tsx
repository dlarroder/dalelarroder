'use client';

import classNames from 'classnames';
import {
	type KeyboardEvent,
	type PointerEvent,
	useEffect,
	useState,
} from 'react';
import { type Key, rows } from './keys';

const NONE: ReadonlySet<string> = new Set();

function Keycap({ code, label, width, down }: Key & { down: boolean }) {
	return (
		<span
			data-code={code}
			data-down={down ? '' : undefined}
			className='block h-[6.25cqw] min-w-0 p-[0.3cqw]'
			style={{ flexGrow: width, flexBasis: 0 }}
		>
			<span
				className={classNames(
					'grid h-full place-items-center rounded-[0.8cqw] text-[max(8px,1.9cqw)] leading-none motion-safe:transition-[translate,box-shadow] motion-safe:ease-out',
					down
						? 'translate-y-[0.5cqw] bg-ink text-bg duration-0'
						: 'bg-(--key) text-soft shadow-[0_0.5cqw_0_var(--key-edge)] duration-90',
				)}
			>
				<span className={classNames(label.length > 1 && '@max-[420px]:hidden')}>
					{label}
				</span>
			</span>
		</span>
	);
}

export default function Keyboard() {
	const [down, setDown] = useState(NONE);

	const press = (code: string) => setDown((codes) => new Set(codes).add(code));
	const releaseAll = () => setDown(NONE);

	useEffect(() => {
		const release = () => setDown(NONE);
		window.addEventListener('pointerup', release);
		window.addEventListener('pointercancel', release);
		return () => {
			window.removeEventListener('pointerup', release);
			window.removeEventListener('pointercancel', release);
		};
	}, []);

	function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
		if (event.code === 'Escape') {
			event.currentTarget.blur();
			return;
		}
		if (!event.repeat) press(event.code);
		const isShortcut = event.metaKey || event.ctrlKey || event.altKey;
		if (event.code !== 'Tab' && !isShortcut) event.preventDefault();
	}

	function handleKeyUp(event: KeyboardEvent) {
		// macOS sends no keyup for keys held together with Cmd
		if (event.key === 'Meta') return releaseAll();
		setDown((codes) => {
			const rest = new Set(codes);
			rest.delete(event.code);
			return rest;
		});
	}

	function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
		// Safari doesn't focus a clicked button, and the board needs its keys
		event.currentTarget.focus({ preventScroll: true });
		if (!(event.target instanceof Element)) return;
		const code = event.target.closest<HTMLElement>('[data-code]')?.dataset.code;
		if (code) press(code);
	}

	return (
		<button
			type='button'
			aria-label='keyboard. type to press the keys, escape to leave.'
			className='@container block w-full max-w-[608px] cursor-default touch-manipulation select-none [--key-edge:#cdd0d4] [--key:var(--bg)] dark:[--key-edge:#111213] dark:[--key:#34373b]'
			onKeyDown={handleKeyDown}
			onKeyUp={handleKeyUp}
			onPointerDown={handlePointerDown}
			onBlur={releaseAll}
		>
			{rows.map((row) => (
				<span key={row[0].code} aria-hidden className='flex'>
					{row.map((key) => (
						<Keycap key={key.code} {...key} down={down.has(key.code)} />
					))}
				</span>
			))}
		</button>
	);
}
