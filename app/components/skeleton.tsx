import classNames from 'classnames';
import type React from 'react';

export default function Skeleton({
	className,
	...props
}: React.HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={classNames(
				'rounded-md bg-tint motion-safe:animate-pulse',
				className,
			)}
			{...props}
		/>
	);
}
