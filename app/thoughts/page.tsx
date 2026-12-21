import PageShell from '../components/layouts/page-shell';
import { Thoughts } from '../components/thoughts';
import { getPosts } from './utils';

const intro = 'notes on things i had to figure out.';

export const metadata = {
	title: 'Thoughts',
	description: intro,
};

export default function ThoughtsPage() {
	return (
		<PageShell title='thoughts' intro={intro} current='thoughts'>
			<Thoughts posts={getPosts()} />
		</PageShell>
	);
}
