import PageShell from '../components/layouts/page-shell';
import TooltipDemo from '../thoughts/tooltip-demo';
import Piece from './piece';
import SnakeGame from './snake/snake-game';

const intro = 'small things to poke at.';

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
		</PageShell>
	);
}
