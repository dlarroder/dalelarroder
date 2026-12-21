import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '../../components/layouts/page-shell';
import { MDX } from '../../components/mdx';
import { getPost, getPostSlugs } from '../utils';
import TableOfContents from './table-of-contents';
import TableOfContentsMobile from './table-of-contents-mobile';

// Drafts and unknown slugs 404 instead of rendering on demand
export const dynamicParams = false;

export function generateStaticParams() {
	return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(props: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const params = await props.params;
	const metadata = getPost(params.slug);
	if (!metadata) {
		notFound();
	}

	// The share image comes from opengraph-image.tsx next to this page
	const url = `https://dalelarroder.com/thoughts/${params.slug}`;

	return {
		title: metadata.title,
		description: metadata.summary,
		openGraph: {
			title: metadata.title,
			description: metadata.summary,
			type: 'article',
			url: url,
			publishedTime: metadata.publishedAt,
			authors: ['Dale Larroder'],
		},
		twitter: {
			card: 'summary_large_image',
			title: metadata.title,
			description: metadata.summary,
		},
		alternates: {
			canonical: url,
		},
		...(metadata.archived && { robots: { index: false } }),
	};
}

export default async function Blog(props: {
	params: Promise<{ slug: string }>;
}) {
	const params = await props.params;

	const post = getPost(params.slug);
	if (!post) {
		notFound();
	}

	// A single heading is not worth navigating
	const showToc = post.headings.length >= 2;

	return (
		<PageShell current='thoughts'>
			<h1 className='mt-7 text-balance font-serif text-[27px] leading-[34px] italic tracking-[-0.015em] sm:text-[30px] sm:leading-[38px]'>
				{post.title}
			</h1>
			<div className='mt-2 flex max-w-[644px] justify-between text-soft'>
				<time dateTime={post.publishedAt}>{post.date.toLowerCase()}</time>
				{post.archived && <span>archived</span>}
			</div>
			<article className='mt-14 max-w-[644px] leading-[26.4px]'>
				<MDX code={post.mdx} />
			</article>
			{showToc && (
				<>
					{/* The left gutter only fits the list from this width up */}
					<aside className='fixed top-32 left-8 hidden max-h-[calc(100svh-10rem)] w-[190px] overflow-y-auto min-[1240px]:block'>
						<TableOfContents headings={post.headings} />
					</aside>
					<TableOfContentsMobile title={post.title} headings={post.headings} />
				</>
			)}
		</PageShell>
	);
}
