import PageShell from '../components/layouts/page-shell';
import { projects } from './constants';
import ProjectList from './project-list';

const intro = "things i've built, at work and for fun.";

export const metadata = {
	title: 'Projects',
	description: intro,
};

export default function ProjectsPage() {
	return (
		<PageShell title='projects' intro={intro} current='projects'>
			<ProjectList projects={projects} variant='page' />
		</PageShell>
	);
}
