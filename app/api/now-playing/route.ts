import { fetchNowPlaying } from 'app/components/spotify/spotify';
import { NextResponse } from 'next/server';

export async function GET() {
	try {
		const nowPlaying = await fetchNowPlaying();

		return NextResponse.json(nowPlaying, {
			headers: {
				// Matches NowPlaying's refreshInterval, so the CDN serves one response
				// to everyone polling
				'Cache-Control': 's-maxage=15, stale-while-revalidate=30',
			},
		});
	} catch (e) {
		console.error(e instanceof Error ? e.message : e);
		return NextResponse.json(
			{ error: 'Failed to load the current song' },
			{ status: 502 },
		);
	}
}
