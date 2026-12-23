import type { ReactNode } from 'react';
import Entry from './components/entry';
import PageShell from './components/layouts/page-shell';
import { homeProjects } from './projects/constants';
import ProjectList from './projects/project-list';
import { getPosts } from './thoughts/utils';

const LATEST_POSTS = 2;

function CompanyLink({ href, children }: { href: string; children: string }) {
	return (
		<a
			href={href}
			target='_blank'
			rel='noopener noreferrer'
			className='link text-ink'
		>
			{children}
		</a>
	);
}

function Column({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section>
			<h2 className='mb-5 text-soft sm:mb-7'>{title}</h2>
			<ul className='space-y-5 sm:space-y-7'>{children}</ul>
		</section>
	);
}

export default function Home() {
	const posts = getPosts().slice(0, LATEST_POSTS);

	return (
		<PageShell footer='social'>
			<h1 className='font-medium'>dale larroder</h1>
			<div className='mt-7 max-w-[644px] space-y-5 text-pretty text-soft leading-[26.4px]'>
				<p>
					<em className='font-serif text-ink tracking-[-0.01em]'>
						my playground on the web.
					</em>{' '}
					i&apos;m a software engineer from the philippines. i build products
					end to end, mostly in react and typescript.
				</p>
				<p>
					now at <CompanyLink href='https://www.aphex.co/'>aphex</CompanyLink>.
					previously at{' '}
					<CompanyLink href='https://anything.com/'>anything</CompanyLink> and{' '}
					<CompanyLink href='https://www.codeandtheory.com/'>
						codeandtheory
					</CompanyLink>
					.
				</p>
			</div>
			<ProjectList
				projects={homeProjects}
				variant='home'
				more={<Entry href='/projects' title='all projects' />}
			>
				<Column title='thoughts'>
					{posts.map((post) => (
						<Entry
							key={post.slug}
							href={`/thoughts/${post.slug}`}
							title={post.title}
							note={post.blurb}
						/>
					))}
					<Entry href='/thoughts' title='all thoughts' />
				</Column>
				<Column title='more'>
					<Entry href='/play' title='play' note='small things to poke at.' />
					<Entry
						href='/uses'
						title='uses'
						note='the tools on my desk and in my dock.'
					/>
					<Entry
						href='/stats'
						title='stats'
						note='commits, keystrokes and songs on repeat.'
					/>
				</Column>
			</ProjectList>
		</PageShell>
	);
}
