import Skeleton from '../skeleton';

// Same height as Calendar: month labels (20px), seven rows of days (88px) and
// the line for the hovered day (24px), so nothing moves when it loads
export default function GithubCalendarSkeleton() {
	return (
		<div>
			<div className='p-[3px]'>
				<div className='h-5' />
				<Skeleton className='mt-2 h-22 w-full' />
			</div>
			<div className='mt-2 h-6' />
		</div>
	);
}
