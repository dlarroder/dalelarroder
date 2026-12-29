import { markCode } from './mark-code';

const COMPONENT = /^\s*<[A-Z][^>]*\/>\s*$/;
const CHART = /<\w+Chart\b/;
const ACCORDION_START = /^<Accordion title="([^"]*)">$/;
const ACCORDION_END = '</Accordion>';
const SITE_LINK = /\]\((\/(?!\/)[^)]*)\)/g;

type Post = {
	title: string;
	summary: string;
	publishedAt: string;
	content: string;
};

export function toMarkdown(post: Post, url: string) {
	const { origin } = new URL(url);

	const body = markCode(post.content)
		.map(({ line, isCode }) => {
			if (isCode) return line;
			if (line === ACCORDION_END) return '';
			const accordion = line.match(ACCORDION_START);
			if (accordion) return `**${accordion[1]}**`;
			if (COMPONENT.test(line)) {
				return `[${CHART.test(line) ? 'Chart' : 'Interactive demo'}](${url})`;
			}
			return line.replace(SITE_LINK, `](${origin}$1)`);
		})
		.join('\n')
		.trim();

	const sections = [
		`# ${post.title}`,
		post.summary,
		`- Author: Dale Larroder\n- Published: ${post.publishedAt}\n- URL: <${url}>`,
		'---',
		body,
	];

	return `${sections.filter(Boolean).join('\n\n')}\n`;
}
