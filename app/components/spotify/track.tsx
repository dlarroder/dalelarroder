import Image from 'next/image';
import type { Song } from './types';

export default function Track({ track }: { track: Song }) {
	return (
		<li className='relative flex items-center gap-4'>
			{track.albumImageUrl ? (
				<Image
					src={track.albumImageUrl}
					alt=''
					width={48}
					height={48}
					className='size-12 shrink-0 rounded-md object-cover'
				/>
			) : (
				<div className='size-12 shrink-0 rounded-md bg-tint' />
			)}
			<div className='min-w-0'>
				<a
					className='link row-link'
					href={track.songUrl}
					target='_blank'
					rel='noopener noreferrer'
				>
					{track.title}
				</a>
				<p className='truncate text-soft'>{track.artist}</p>
			</div>
		</li>
	);
}
