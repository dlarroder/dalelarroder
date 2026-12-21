import Skeleton from '../skeleton';

export default function SpotifySkeleton() {
	return (
		<section>
			<h2 className='mb-6 text-soft'>on repeat</h2>
			<ul className='space-y-5'>
				{[1, 2, 3, 4, 5].map((row) => (
					<li key={row} className='flex h-12 items-center gap-4'>
						<Skeleton className='size-12 shrink-0' />
						<div className='space-y-2'>
							<Skeleton className='h-4 w-40' />
							<Skeleton className='h-4 w-28' />
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}
