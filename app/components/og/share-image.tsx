import { ImageResponse } from 'next/og';

// Share images and icons are rendered at build time with Satori, which
// needs raw font files rather than next/font, so the two families are fetched
// from Google Fonts. On a failed fetch they fall back to Satori's default font
// instead of failing the build.
const BACKGROUND = '#fdfdfd';
const INK = '#1c1d1f';
const SOFT = '#63666a';

export const shareImageSize = { width: 1200, height: 630 };

const FONTS = {
	hanken: { name: 'Hanken', family: 'Hanken Grotesk:wght@500', weight: 500 },
	caslon: { name: 'Caslon', family: 'Libre Caslon Text:ital@1', weight: 400 },
} as const;

async function loadFont(key: keyof typeof FONTS) {
	const { name, family, weight } = FONTS[key];
	const params = new URLSearchParams({ family });

	try {
		const css = await fetch(
			`https://fonts.googleapis.com/css2?${params.toString()}`,
		).then((res) => res.text());
		const url = css.match(
			/src: url\((.+?)\) format\('(opentype|truetype)'\)/,
		)?.[1];
		if (!url) return null;

		const data = await fetch(url).then((res) => res.arrayBuffer());
		return { name, data, weight, style: 'normal' as const };
	} catch {
		return null;
	}
}

async function loadFonts(...keys: (keyof typeof FONTS)[]) {
	const fonts = await Promise.all(keys.map(loadFont));
	const loaded = fonts.filter((font) => font !== null);
	// An empty list would leave Satori with no font at all
	return loaded.length > 0 ? loaded : undefined;
}

interface ShareImageProps {
	title: string;
	detail: string;
}

// The top of a page: the name, then the italic line, then a quiet one
export async function renderShareImage({ title, detail }: ShareImageProps) {
	return new ImageResponse(
		<div
			style={{
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				width: '100%',
				height: '100%',
				padding: '84px 96px',
				background: BACKGROUND,
				color: INK,
				fontFamily: 'Hanken',
				fontSize: 32,
				fontWeight: 500,
			}}
		>
			<div>dale larroder</div>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
				<div
					style={{
						fontFamily: 'Caslon',
						fontSize: 72,
						fontWeight: 400,
						lineHeight: 1.2,
						letterSpacing: '-0.015em',
					}}
				>
					{title}
				</div>
				<div style={{ color: SOFT }}>{detail}</div>
			</div>
		</div>,
		{ ...shareImageSize, fonts: await loadFonts('hanken', 'caslon') },
	);
}

// Favicon and home-screen icon: an italic d on an ink disc
export async function renderIcon(size: number) {
	return new ImageResponse(
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				width: '100%',
				height: '100%',
				background: INK,
				// iOS masks home-screen icons itself, so give it a full square
				borderRadius: size >= 180 ? 0 : '50%',
				color: BACKGROUND,
				fontFamily: 'Caslon',
				fontSize: size * 0.7,
				lineHeight: 1,
			}}
		>
			d
		</div>,
		{ width: size, height: size, fonts: await loadFonts('caslon') },
	);
}
