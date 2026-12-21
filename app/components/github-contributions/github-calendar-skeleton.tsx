import Skeleton from '../skeleton';

// Same height as Calendar: month labels (20px) and seven rows of days (88px),
// so nothing moves when it loads
export default function GithubCalendarSkeleton() {
	return (
		<div>
			<div className='h-5' />
			<Skeleton className='mt-2 h-22 w-full' />
		</div>
	);
}
