import classNames from 'classnames';
import type { ReactNode } from 'react';

interface Props {
	title: string;
	children: ReactNode;
}

export default function Accordion({ title, children }: Props) {
	return (
		<details
			className={classNames(
				'group mt-5 rounded-[10px] bg-tint',
				'details-content:grid details-content:grid-rows-[0fr] details-content:opacity-0',
				'open:details-content:grid-rows-[1fr] open:details-content:opacity-100',
				'motion-safe:details-content:transition-[grid-template-rows,opacity,content-visibility] motion-safe:details-content:transition-discrete motion-safe:details-content:duration-300 motion-safe:details-content:ease-out',
			)}
		>
			<summary className='flex cursor-pointer list-none items-center justify-between gap-4 rounded-[10px] px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden'>
				{title}
				<svg
					aria-hidden='true'
					viewBox='0 0 16 16'
					className='size-4 shrink-0 text-soft ease-out group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-300'
				>
					<path
						d='m4 6 4 4 4-4'
						fill='none'
						stroke='currentColor'
						strokeWidth='1.5'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			</summary>
			<div className='min-h-0 overflow-hidden'>
				<div className='px-4 pb-4 sm:px-5 sm:pb-5 [&>:first-child]:mt-1'>
					{children}
				</div>
			</div>
		</details>
	);
}
