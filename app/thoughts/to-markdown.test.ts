import { expect, test } from 'bun:test';
import { toMarkdown } from './to-markdown';

const post = {
	title: 'A post',
	summary: 'What it is about.',
	date: 'December 22, 2026',
	content: '',
};
const url = 'https://example.com/thoughts/a-post';
const convert = (content: string) => toMarkdown({ ...post, content }, url);

test('starts with the title, summary, date and link to the post', () => {
	expect(convert('Hello.')).toBe(
		`# A post\n\n> What it is about.\n\nDecember 22, 2026 · ${url}\n\nHello.\n`,
	);
});

test('leaves out an empty summary', () => {
	expect(toMarkdown({ ...post, summary: '', content: 'Hello.' }, url)).toBe(
		`# A post\n\nDecember 22, 2026 · ${url}\n\nHello.\n`,
	);
});

test('replaces components with a link to the post', () => {
	const markdown = convert('Try it:\n\n<TooltipDemo glide />\n\nNice.');
	expect(markdown).toEndWith(
		`Try it:\n\n[Interactive demo](${url})\n\nNice.\n`,
	);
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
