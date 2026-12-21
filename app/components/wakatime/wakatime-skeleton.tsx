import StatItem, { StatList } from '../stat-item';

export default function WakatimeSkeleton() {
	return (
		<section>
			<h2 className='text-soft'>coding</h2>
			<StatList>
				<StatItem label='all time' />
				<StatItem label='on average' />
			</StatList>
		</section>
	);
}
