import { Suspense } from 'react';
import GithubContributions from '../components/github-contributions/github-contributions';
import { contributionYears } from '../components/github-contributions/years';
import PageShell from '../components/layouts/page-shell';
import NowPlaying from '../components/spotify/now-playing';
import SpotifySkeleton from '../components/spotify/spotify-skeleton';
import TopTracks from '../components/spotify/top-tracks';
import WakaStats from '../components/wakatime/wakastats';
import WakatimeSkeleton from '../components/wakatime/wakatime-skeleton';

const intro = 'how i spend my days, in numbers.';

export const metadata = {
	title: 'Stats',
	description: intro,
};

export default function StatsPage() {
	return (
		<PageShell title='stats' intro={intro} current='stats'>
			<div className='[&>section]:mt-18 sm:[&>section]:mt-22'>
				<GithubContributions years={contributionYears(new Date())} />
				<Suspense
					fallback={
						<>
							<WakatimeSkeleton />
							<SpotifySkeleton />
						</>
					}
				>
					<WakaStats />
					<TopTracks />
				</Suspense>
				<NowPlaying />
			</div>
		</PageShell>
	);
}
