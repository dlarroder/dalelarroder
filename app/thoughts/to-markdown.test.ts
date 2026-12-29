import { expect, test } from 'bun:test';
import { toMarkdown } from './to-markdown';

const post = {
	title: 'A post',
	summary: 'What it is about.',
	publishedAt: '2026-12-22',
	content: '',
};
const url = 'https://example.com/thoughts/a-post';
const details = `- Author: Dale Larroder\n- Published: 2026-12-22\n- URL: <${url}>`;
const convert = (content: string) => toMarkdown({ ...post, content }, url);

test('starts with the title, summary and details', () => {
	expect(convert('Hello.')).toBe(
		`# A post\n\nWhat it is about.\n\n${details}\n\n---\n\nHello.\n`,
	);
});

test('leaves out an empty summary', () => {
	expect(toMarkdown({ ...post, summary: '', content: 'Hello.' }, url)).toBe(
		`# A post\n\n${details}\n\n---\n\nHello.\n`,
	);
});

test('replaces components with a link to the post', () => {
	const markdown = convert('Try it:\n\n<TooltipDemo glide />\n\nNice.');
	expect(markdown).toEndWith(
		`Try it:\n\n[Interactive demo](${url})\n\nNice.\n`,
	);
});

test('calls a chart a chart', () => {
	expect(convert('<EnergyChart />')).toEndWith(`[Chart](${url})\n`);
});

test('keeps the text inside an accordion', () => {
	expect(
		convert('<Accordion title="The math">\n\n1 + 1 = 2\n\n</Accordion>'),
	).toEndWith('**The math**\n\n1 + 1 = 2\n');
});

test('makes site links and images absolute', () => {
	expect(convert('[stats](/stats) ![x](/static/x.webp)')).toEndWith(
		'[stats](https://example.com/stats) ![x](https://example.com/static/x.webp)\n',
	);
});

test('leaves other links alone', () => {
	const links = '[a](https://a.com/b) [b](#there) [c](//cdn.com/c)';
	expect(convert(links)).toEndWith(`${links}\n`);
});

test('leaves code blocks alone', () => {
	const code = '```tsx\n<Counter />\n[a](/b)\n```';
	expect(convert(code)).toEndWith(`${code}\n`);
});
