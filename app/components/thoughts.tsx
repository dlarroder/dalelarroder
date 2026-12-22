import { parseDay } from 'app/dates';
import { format } from 'date-fns';
import Link from 'next/link';
import type { PostSummary } from '../thoughts/utils';
import RowSection from './row-section';

// Posts arrive newest first, so the years do too
function groupByYear(posts: PostSummary[]) {
	const years = new Map<string, PostSummary[]>();
	for (const post of posts) {
		const year = post.publishedAt.slice(0, 4);
		years.set(year, [...(years.get(year) ?? []), post]);
	}
	return [...years];
}

export function Thoughts({ posts }: { posts: PostSummary[] }) {
	return (
		<div className='mt-16 space-y-14 sm:mt-22'>
			{groupByYear(posts).map(([year, yearPosts]) => (
				<RowSection key={year} title={year}>
					<ul className='space-y-7'>
						{yearPosts.map((post) => (
							<li
								key={post.slug}
								className='relative flex justify-between gap-6'
							>
								<div>
									<Link
										href={`/thoughts/${post.slug}`}
										className='link row-link'
									>
										{post.title}
									</Link>
									{post.blurb && <p className='text-soft'>{post.blurb}</p>}
								</div>
								<time
									dateTime={post.publishedAt}
									className='shrink-0 text-soft max-sm:hidden'
								>
									{format(parseDay(post.publishedAt), 'MMM d').toLowerCase()}
								</time>
							</li>
						))}
					</ul>
				</RowSection>
			))}
		</div>
	);
}
