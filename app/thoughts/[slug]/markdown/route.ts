import { baseUrl } from '../../../sitemap';
import { toMarkdown } from '../../to-markdown';
import { getPost, getPostSlugs } from '../../utils';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
	return getPostSlugs().map((slug) => ({ slug }));
}

export async function GET(
	_request: Request,
	props: { params: Promise<{ slug: string }> },
) {
	const { slug } = await props.params;
	const post = getPost(slug);
	if (!post) return new Response('Not found', { status: 404 });

	return new Response(toMarkdown(post, `${baseUrl}/thoughts/${slug}`), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			// Search results should show the page, not this copy of it
			'X-Robots-Tag': 'noindex',
		},
	});
}
