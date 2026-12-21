import type { ThemeRegistration } from 'shiki';

// Greys only, matching tailwind.css: comments are soft, names and keywords ink.
// The background is --tint there, and every colour clears 4.5:1 on it.
interface Palette {
	foreground: string;
	comment: string;
	keyword: string;
	string: string;
	func: string;
	type: string;
	attribute: string;
	punctuation: string;
}

function createTheme(
	name: string,
	type: 'light' | 'dark',
	palette: Palette,
): ThemeRegistration {
	return {
		name,
		type,
		colors: {
			'editor.foreground': palette.foreground,
		},
		tokenColors: [
			{
				settings: { foreground: palette.foreground },
			},
			{
				scope: ['comment', 'punctuation.definition.comment'],
				settings: { foreground: palette.comment, fontStyle: 'italic' },
			},
			{
				scope: [
					'keyword',
					'storage',
					'storage.type',
					'storage.modifier',
					'keyword.operator.new',
					'keyword.operator.expression',
					'keyword.operator.logical',
					'constant.language',
					'variable.language',
				],
				settings: { foreground: palette.keyword },
			},
			{
				scope: [
					'string',
					'string.template',
					'punctuation.definition.string',
					'constant.numeric',
					'constant.other',
					'support.constant',
					'markup.inline.raw',
				],
				settings: { foreground: palette.string },
			},
			{
				scope: [
					'entity.name.function',
					'support.function',
					'meta.function-call entity.name.function',
				],
				settings: { foreground: palette.func },
			},
			{
				scope: [
					'entity.name.type',
					'entity.name.class',
					'support.class',
					'support.type',
					'entity.name.tag',
					'support.class.component',
					'entity.other.inherited-class',
				],
				settings: { foreground: palette.type },
			},
			{
				scope: ['entity.other.attribute-name', 'meta.object-literal.key'],
				settings: { foreground: palette.attribute },
			},
			{
				scope: [
					'punctuation',
					'meta.brace',
					'keyword.operator',
					'punctuation.definition.tag',
				],
				settings: { foreground: palette.punctuation },
			},
			{
				scope: ['markup.heading', 'markup.bold'],
				settings: { foreground: palette.keyword, fontStyle: 'bold' },
			},
			{
				scope: ['markup.inserted'],
				settings: { foreground: palette.string },
			},
			{
				scope: ['markup.deleted'],
				settings: { foreground: palette.keyword },
			},
		],
	};
}

export const codeThemeLight = createTheme('mono-light', 'light', {
	foreground: '#3a3c3f',
	comment: '#63666a',
	keyword: '#1c1d1f',
	string: '#4d5054',
	func: '#1c1d1f',
	type: '#1c1d1f',
	attribute: '#4d5054',
	punctuation: '#5a5d61',
});

export const codeThemeDark = createTheme('mono-dark', 'dark', {
	foreground: '#d3d5d7',
	comment: '#9a9da1',
	keyword: '#ededee',
	string: '#b9bcbf',
	func: '#ededee',
	type: '#ededee',
	attribute: '#b9bcbf',
	punctuation: '#a6a9ad',
});
