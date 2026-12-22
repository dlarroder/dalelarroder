import { baseUrl } from '../sitemap';
import { getPosts } from '../thoughts/utils';

// Posts only change with a deploy, so the feed is built once
export const dynamic = 'force-static';

const entities: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
};

function escapeXml(text: string) {
	return text.replace(/[&<>]/g, (character) => entities[character]);
}

export function GET() {
	const posts = getPosts();

	const items = posts.map((post) => {
		const url = `${baseUrl}/thoughts/${post.slug}`;

		return `
		<item>
			<title>${escapeXml(post.title)}</title>
			<link>${url}</link>
			<guid>${url}</guid>
			<pubDate>${new Date(`${post.publishedAt}T00:00:00Z`).toUTCString()}</pubDate>
			<description>${escapeXml(post.summary)}</description>
		</item>`;
	});

	const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Dale Larroder</title>
		<link>${baseUrl}/thoughts</link>
		<description>notes on things i had to figure out.</description>
		<language>en</language>
		<atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>${items.join('')}
	</channel>
</rss>
`;

	return new Response(feed, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
}
