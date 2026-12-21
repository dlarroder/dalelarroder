'use client';

import classNames from 'classnames';
import Image from 'next/image';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { Project } from './types';

// Long enough to cross the gap between two rows without a flicker
const CLOSE_DELAY = 120;

const imageUrl = (project: Project) => `/static/images/project/${project.src}`;

interface FrameProps {
	projects: Project[];
	shown: number;
	// The first screenshot is on screen from the start
	eager?: boolean;
	className?: string;
}

function PreviewFrame({ projects, shown, eager, className }: FrameProps) {
	return (
		<div
			aria-hidden
			className={classNames(
				'pointer-events-none aspect-3/2 overflow-hidden rounded-[10px] bg-tint',
				className,
			)}
		>
			<div className='relative top-[9%] mx-auto h-[91%] w-[86%] overflow-hidden rounded-t-md'>
				{projects.map((project, index) => (
					<Image
						key={project.title}
						src={imageUrl(project)}
						alt=''
						fill
						sizes='460px'
						loading={eager && index === 0 ? 'eager' : 'lazy'}
						className={classNames(
							'object-cover object-top motion-safe:transition-opacity motion-safe:duration-220 dark:brightness-90',
							index === shown ? 'opacity-100' : 'opacity-0',
						)}
					/>
				))}
			</div>
		</div>
	);
}

interface Props {
	projects: Project[];
	// home: the preview opens on hover, over the columns passed as children.
	// page: the preview is always there and follows the hovered project.
	variant: 'home' | 'page';
	// Rendered after the last project, as one more row
	more?: ReactNode;
	children?: ReactNode;
}

export default function ProjectList({
	projects,
	variant,
	more,
	children,
}: Props) {
	const isPage = variant === 'page';
	const [shown, setShown] = useState(0);
	const [open, setOpen] = useState(isPage);
	const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => () => clearTimeout(closeTimer.current), []);

	const show = (index: number) => {
		clearTimeout(closeTimer.current);
		setShown(index);
		setOpen(true);
	};

	const close = () => {
		if (isPage) return;
		clearTimeout(closeTimer.current);
		closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
	};

	const renderProject = (project: Project, index: number) => {
		const role = isPage && project.role ? `${project.role}.` : undefined;
		const note = [project.line, role].filter(Boolean).join(' ');

		return (
			<li
				key={project.title}
				className='relative'
				data-current={isPage && index === shown ? '' : undefined}
				onMouseEnter={() => show(index)}
				onMouseLeave={close}
				// Keyboard only: a clicked link is focused again when the visitor comes
				// back to this tab, which would reopen the preview
				onFocus={(event) => {
					if (event.target.matches(':focus-visible')) show(index);
				}}
				onBlur={close}
			>
				<a
					href={project.url}
					target='_blank'
					rel='noopener noreferrer'
					className='link row-link'
				>
					{project.title}
				</a>
				{note && <p className='text-pretty text-soft'>{note}</p>}
				{/* Lets taps through to the row's link, which sits underneath */}
				<div className='pointer-events-none relative mt-3 hidden aspect-3/2 overflow-hidden rounded-lg border border-tint touch:block'>
					<Image
						src={imageUrl(project)}
						alt=''
						fill
						sizes='(min-width: 640px) 440px, 100vw'
						className='object-cover object-top dark:brightness-90'
					/>
				</div>
			</li>
		);
	};

	const listClassName = 'space-y-5 sm:space-y-7 touch:space-y-9';

	if (isPage) {
		const groups = [...new Set(projects.map((project) => project.group))];

		return (
			<div className='mt-16 grid items-start gap-x-10 mouse:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] sm:mt-22'>
				<div className='space-y-16 sm:space-y-18'>
					{groups.map((group) => (
						<section key={group}>
							<h2 className='mb-5 text-soft sm:mb-7'>{group}</h2>
							<ul className={listClassName}>
								{projects.map((project, index) =>
									project.group === group
										? renderProject(project, index)
										: null,
								)}
							</ul>
						</section>
					))}
				</div>
				<PreviewFrame
					projects={projects}
					shown={shown}
					eager
					className='sticky top-16 mt-13 touch:hidden'
				/>
			</div>
		);
	}

	return (
		<div className='relative mt-22 grid gap-x-10 gap-y-20 sm:mt-32 sm:grid-cols-3'>
			<section>
				<h2 className='mb-5 text-soft sm:mb-7'>projects</h2>
				<ul className={listClassName}>
					{projects.map(renderProject)}
					{more}
				</ul>
			</section>
			<div
				className={classNames(
					'grid content-start gap-x-10 gap-y-20 motion-safe:transition-opacity motion-safe:duration-220 sm:col-span-2 sm:grid-cols-2',
					open && 'mouse:opacity-0',
				)}
			>
				{children}
			</div>
			<PreviewFrame
				projects={projects}
				shown={shown}
				className={classNames(
					'absolute top-13 right-0 w-[calc((100%-80px)/3*2+40px)] motion-safe:transition-opacity motion-safe:duration-220 touch:hidden',
					open ? 'opacity-100' : 'opacity-0',
				)}
			/>
		</div>
	);
}
