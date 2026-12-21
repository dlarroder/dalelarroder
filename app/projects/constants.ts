import type { Project } from './types';

export const projects: Project[] = [
	{
		title: 'Aphex Planner',
		src: 'planner-app.webp',
		url: 'https://app.aphex.co/',
		group: 'at work',
		line: 'project schedules for construction teams.',
		role: 'fullstack',
	},
	{
		title: 'Aphex Field',
		src: 'field-app.webp',
		url: 'https://app.aphex.co/',
		group: 'at work',
		line: "the day's tasks, on site.",
		role: 'fullstack',
	},
	{
		title: 'Aphex Publication',
		src: 'publication-app.webp',
		url: 'https://app.aphex.co/',
		group: 'at work',
		line: 'published schedules, on a map.',
		role: 'fullstack',
	},
	{
		title: 'Spoken',
		src: 'spoken.webp',
		url: 'https://www.spoken.io/',
		group: 'at work',
		line: 'furniture price comparison.',
		role: 'fullstack',
	},
	{
		title: 'Topography Health',
		src: 'topo.webp',
		url: 'https://www.jointopo.com/',
		group: 'at work',
		line: 'clinical research for independent clinicians.',
		role: 'backend',
	},
	{
		title: 'SRI Big Data',
		src: 'bigdata.webp',
		url: 'https://bigdata.sri.com.sg',
		group: 'at work',
		role: 'frontend',
	},
	{
		title: 'Mathgame',
		src: 'mathgame.png',
		url: 'https://mathgame.dalelarroder.com/',
		group: 'for fun',
		line: 'quick arithmetic against the clock.',
	},
	{
		title: 'Snakegame',
		src: 'snakegame.png',
		url: 'https://snakegame.dalelarroder.com/',
		group: 'for fun',
		line: 'the Nokia 3310 classic.',
	},
];

const homeTitles = [
	'Aphex Field',
	'Aphex Planner',
	'Spoken',
	'Topography Health',
];

export const homeProjects = homeTitles.flatMap((title) =>
	projects.filter((project) => project.title === title),
);
