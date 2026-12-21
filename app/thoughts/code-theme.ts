import type { ThemeRegistration } from 'shiki';

// Muted colours, with variables, punctuation and comments in tailwind.css's greys.
// The background is --tint, and every colour clears 4.5:1 on it.
interface Palette {
	foreground: string;
	comment: string;
	keyword: string;
	string: string;
	constant: string;
	deleted: string;
	func: string;
	type: string;
	tag: string;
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
					'variable.language',
				],
				settings: { foreground: palette.keyword },
			},
			{
				scope: [
					'string',
					'string.template',
					'punctuation.definition.string',
					'markup.inline.raw',
				],
				settings: { foreground: palette.string },
			},
			{
				// Shell arguments and ${} expressions sit inside strings, but aren't text
				scope: [
					'string.unquoted.argument',
					'constant.other.option',
					'meta.template.expression',
				],
				settings: { foreground: palette.foreground },
			},
			{
				scope: ['constant.numeric', 'constant.language', 'support.constant'],
				settings: { foreground: palette.constant },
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
					'support.class.component',
					'entity.other.inherited-class',
				],
				settings: { foreground: palette.type },
			},
			{
				scope: ['entity.name.tag'],
				settings: { foreground: palette.tag },
			},
			{
				scope: [
					'entity.other.attribute-name',
					'meta.object-literal.key',
					'support.type.property-name',
					'variable.object.property',
					// A bare { type: 'h1' } parses as a block, so its keys are labels
					'entity.name.label',
				],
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
				settings: { foreground: palette.foreground, fontStyle: 'bold' },
			},
			{
				scope: ['markup.inserted'],
				settings: { foreground: palette.string },
			},
			{
				scope: ['markup.deleted'],
				settings: { foreground: palette.deleted },
			},
		],
	};
}

export const codeThemeLight = createTheme('muted-light', 'light', {
	foreground: '#3a3c3f',
	comment: '#63666a',
	keyword: '#4f5b9e',
	string: '#3f6f4a',
	constant: '#8a5a1c',
	deleted: '#a1453f',
	func: '#7a4a94',
	type: '#1f6b70',
	tag: '#9c4460',
	attribute: '#8a5a1c',
	punctuation: '#5a5d61',
});

export const codeThemeDark = createTheme('muted-dark', 'dark', {
	foreground: '#d3d5d7',
	comment: '#9a9da1',
	keyword: '#a9b4e6',
	string: '#9dc3a4',
	constant: '#d9b37e',
	deleted: '#e39a93',
	func: '#cfaee0',
	type: '#8cc5c8',
	tag: '#e3a0b4',
	attribute: '#d9b37e',
	punctuation: '#a6a9ad',
});
