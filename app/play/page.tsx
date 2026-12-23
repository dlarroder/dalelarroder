import Calendar from '../components/github-contributions/calendar';
import { fixtureContributions } from '../components/github-contributions/fixture-contributions';
import PageShell from '../components/layouts/page-shell';
import TooltipDemo from '../thoughts/tooltip-demo';
import Keyboard from './keyboard/keyboard';
import Piece from './piece';
import SnakeGame from './snake/snake-game';

const intro = 'small things to poke at.';

// A date after the year ends gives the whole year, the same on every build
const madeUpYear = fixtureContributions(2025, new Date(Date.UTC(2026, 0, 1)));

export const metadata = {
	title: 'Play',
	description: intro,
};

export default function PlayPage() {
	return (
		<PageShell title='play' intro={intro} current='play'>
			<Piece
				name='snakegame'
				date='mar 2022'
				note='the Nokia 3310 classic.'
				link={{
					label: 'original',
					href: 'https://snakegame.dalelarroder.com/',
				}}
			>
				<SnakeGame />
			</Piece>
			<Piece
				name='keyboard'
				date='dec 2026'
				note='click it and type, or just tap. more boards in'
				link={{ label: 'uses', href: '/uses' }}
			>
				<Keyboard />
			</Piece>
			<Piece
				name='gliding tooltip'
				date='dec 2026'
				note='one tooltip, many places to be.'
				link={{
					label: 'how it works',
					href: '/thoughts/a-tooltip-that-glides',
				}}
			>
				<TooltipDemo glide framed={false} />
			</Piece>
			<Piece
				name='calendar'
				date='dec 2026'
				note='a made-up year, for your arrow keys.'
				link={{ label: 'the real one', href: '/stats' }}
				flush
			>
				<Calendar contributions={madeUpYear} compact />
			</Piece>
		</PageShell>
	);
}
