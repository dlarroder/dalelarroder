'use client';

import classNames from 'classnames';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { TocHeading } from '../extract-headings';
import { scrollToHeading, useActiveHeadings } from './use-active-headings';

function ProgressRing() {
	const { scrollYProgress } = useScroll();

	return (
		<svg
			aria-hidden
			viewBox='0 0 20 20'
			className='h-5 w-5 shrink-0 -rotate-90'
		>
			<circle
				cx={10}
				cy={10}
				r={8}
				fill='none'
				strokeWidth={2}
				className='stroke-line/40'
			/>
			<motion.circle
				cx={10}
				cy={10}
				r={8}
				fill='none'
				strokeWidth={2}
				strokeLinecap='round'
				className='stroke-ink'
				style={{ pathLength: scrollYProgress }}
			/>
		</svg>
	);
}

export default function TableOfContentsMobile({
	title,
	headings,
}: {
	title: string;
	headings: TocHeading[];
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const [visible, setVisible] = useState(false);
	const [open, setOpen] = useState(false);
	const range = useActiveHeadings(headings.map((heading) => heading.id));

	// Only top-level sections, so the list stays short on a phone
	const sections = headings
		.map((heading, index) => ({ ...heading, index }))
		.filter((heading) => heading.level === 0);
	const currentId = range
		? sections.findLast((section) => section.index <= range.start)?.id
		: undefined;

	// Shows once the page title scrolls away, where it takes over as the header
	useEffect(() => {
		const pageTitle = document.querySelector('main h1');
		if (!pageTitle) return;
		const observer = new IntersectionObserver(([entry]) => {
			const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
			setVisible(passed);
			if (!passed) setOpen(false);
		});
		observer.observe(pageTitle);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event: PointerEvent) => {
			if (!containerRef.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
				buttonRef.current?.focus();
			}
		};
		document.addEventListener('pointerdown', onPointerDown);
		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.removeEventListener('pointerdown', onPointerDown);
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [open]);

	return (
		<AnimatePresence>
			{visible && (
				<motion.div
					ref={containerRef}
					initial={{ opacity: 0, y: -12 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -12 }}
					transition={{ duration: 0.2, ease: 'easeOut' }}
					className='fixed inset-x-4 top-4 z-40 mx-auto max-w-sm overflow-hidden rounded-[10px] bg-tint min-[1240px]:hidden'
				>
					<button
						ref={buttonRef}
						type='button'
						onClick={() => setOpen((value) => !value)}
						aria-expanded={open}
						aria-controls='mobile-toc'
						className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium focus-visible:-outline-offset-4'
					>
						<ProgressRing />
						<span className={classNames('flex-1', !open && 'truncate')}>
							{title}
						</span>
						<svg
							aria-hidden
							viewBox='0 0 24 24'
							className={classNames(
								'h-4 w-4 shrink-0 motion-safe:transition-transform',
								open && 'rotate-180',
							)}
							fill='none'
							stroke='currentColor'
							strokeWidth={2}
							strokeLinecap='round'
							strokeLinejoin='round'
						>
							<path d='m6 9 6 6 6-6' />
						</svg>
					</button>
					<nav
						id='mobile-toc'
						aria-label='Table of contents'
						inert={!open}
						className={classNames(
							'grid overflow-hidden ease-out motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200',
							open
								? 'grid-rows-[1fr] opacity-100'
								: 'grid-rows-[0fr] opacity-0',
						)}
					>
						<ol className='max-h-[60svh] min-h-0 overflow-y-auto px-4 pb-3 text-sm'>
							{sections.map((section) => (
								<li key={section.id}>
									<a
										href={`#${section.id}`}
										onClick={(event) => {
											event.preventDefault();
											setOpen(false);
											scrollToHeading(section.id);
										}}
										aria-current={
											section.id === currentId ? 'location' : undefined
										}
										className={classNames(
											'block truncate py-1.5 pl-8',
											section.id === currentId ? 'text-ink' : 'text-soft',
										)}
									>
										{section.text}
									</a>
								</li>
							))}
						</ol>
					</nav>
				</motion.div>
			)}
		</AnimatePresence>
	);
}
