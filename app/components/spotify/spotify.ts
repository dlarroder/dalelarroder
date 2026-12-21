import 'server-only';
import { cache } from 'react';
import type { Artist, NowPlayingSong } from './types';

const client_id = process.env.SPOTIFY_CLIENT_ID || '';
const client_secret = process.env.SPOTIFY_CLIENT_SECRET || '';
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN || '';

const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64');
const NOW_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/currently-playing`;
const TOP_TRACKS_ENDPOINT = `https://api.spotify.com/v1/me/top/tracks?time_range=short_term`;
const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;

const getAccessToken = cache(async () => {
	const response = await fetch(TOKEN_ENDPOINT, {
		method: 'POST',
		headers: {
			Authorization: `Basic ${basic}`,
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: new URLSearchParams({
			grant_type: 'refresh_token',
			refresh_token,
		}),
		next: {
			revalidate: 3600,
		},
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(
			`Spotify token refresh failed (${response.status}): ${data.error_description ?? data.error ?? 'unknown error'}`,
		);
	}

	return data;
});

const getNowPlaying = cache(async () => {
	const { access_token } = await getAccessToken();

	return fetch(NOW_PLAYING_ENDPOINT, {
		headers: {
			Authorization: `Bearer ${access_token}`,
		},
		next: {
			revalidate: 30,
		},
	});
});

export const getTopTracks = cache(async () => {
	const { access_token } = await getAccessToken();

	return fetch(TOP_TRACKS_ENDPOINT, {
		headers: {
			Authorization: `Bearer ${access_token}`,
		},
		next: {
			revalidate: 3600,
		},
	});
});

// Null means nothing is playing; a failed request throws
export async function fetchNowPlaying(): Promise<NowPlayingSong | null> {
	const response = await getNowPlaying();

	if (response.status === 204) {
		return null;
	}

	if (!response.ok) {
		throw new Error(
			`Spotify currently-playing request failed with status ${response.status}`,
		);
	}

	const { item, is_playing: isPlaying } = await response.json();

	if (!item) {
		return null;
	}

	return {
		album: item.album.name,
		albumImageUrl: item.album.images[0]?.url ?? null,
		artist: item.artists.map((artist: Artist) => artist.name).join(', '),
		isPlaying,
		songUrl: item.external_urls.spotify,
		title: item.name,
	};
}
