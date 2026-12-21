'use client';

import useSWR from 'swr';
import Skeleton from '../skeleton';
import type { NowPlayingSong } from './types';

const fetcher = async (url: string): Promise<NowPlayingSong | null> => {
	const res = await fetch(url);

	if (!res.ok) {
		throw new Error(`Failed to load the current song (${res.status})`);
	}

	return res.json();
};

export default function NowPlaying() {
	const { data: song, error } = useSWR('/api/now-playing', fetcher, {
		refreshInterval: 15000,
	});

	// A single failed refresh keeps the last known song
	if (error && song === undefined) return null;
	if (song === undefined) return <Skeleton className='mt-7 h-6 w-48' />;
	if (!song?.isPlaying)
		return <p className='mt-7 text-soft'>nothing playing right now.</p>;

	return (
		<p className='mt-7 text-soft'>
			playing now:{' '}
			<a
				className='link text-ink'
				href={song.songUrl}
				target='_blank'
				rel='noopener noreferrer'
			>
				{song.title}
			</a>
			, {song.artist}
		</p>
	);
}
