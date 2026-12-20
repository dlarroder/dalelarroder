import Skeleton from '../skeleton';

// Mirrors Calendar: month labels, the 7-day grid (100px), then the legend.
// No flex-1 here: in the column layout its 0% basis would override the fixed
// height and the page would jump once the real calendar renders.
export default function GithubCalendarSkeleton() {
	return (
		<div className='flex h-[150px] min-w-0 flex-col justify-between'>
			<Skeleton className='h-[17px] w-full' />
			<Skeleton className='h-[100px] w-full' />
			<Skeleton className='h-[17px] w-36' />
		</div>
	);
}
