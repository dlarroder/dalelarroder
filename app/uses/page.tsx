import Entry from '../components/entry';
import PageShell from '../components/layouts/page-shell';
import RowSection from '../components/row-section';
import { usesSections } from './items';

const intro = 'the tools on my desk and in my dock.';

export const metadata = {
	title: 'Uses',
	description: intro,
};

export default function UsesPage() {
	return (
		<PageShell title='uses' intro={intro} current='uses'>
			<div className='mt-16 space-y-14 sm:mt-22'>
				{usesSections.map(({ title, items }) => (
					<RowSection key={title} title={title}>
						<ul className='grid gap-x-8 gap-y-5 sm:grid-cols-2 sm:gap-y-7'>
							{items.map(({ name, url, note }) => (
								<Entry key={name} href={url} title={name} note={note} />
							))}
						</ul>
					</RowSection>
				))}
			</div>
		</PageShell>
	);
}
