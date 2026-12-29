import classNames from 'classnames';

const days = [
	{ date: 'dec 23', mine: 4.2, average: 4.6 },
	{ date: 'dec 24', mine: 4.4, average: 4.6 },
	{ date: 'dec 25', mine: 3.4, average: 4.6 },
	{ date: 'dec 26', mine: 3.4, average: 4.6 },
	{ date: 'dec 27', mine: 3.5, average: 4.6 },
	{ date: 'dec 28', mine: 4.5, average: 4.5 },
	{ date: 'dec 29', mine: 4.5, average: 4.5 },
];

const SCALE_MAX = 5;
const GRIDLINES = [5, 4, 3, 2, 1, 0];

function toX(index: number) {
	return (index / (days.length - 1)) * 100;
}

function toY(liters: number) {
	return 100 - (liters / SCALE_MAX) * 100;
}

function toPoints(values: number[]) {
	return values.map((value, index) => `${toX(index)},${toY(value)}`).join(' ');
}

const minePoints = toPoints(days.map((day) => day.mine));
const averagePoints = toPoints(days.map((day) => day.average));

export default function EnergyChart() {
	return (
		<figure className='mt-5 rounded-[10px] bg-tint p-4 text-sm sm:p-5'>
			<table className='sr-only'>
				<caption>Energy use per day, in liters per 100 km</caption>
				<thead>
					<tr>
						<th scope='col'>Day</th>
						<th scope='col'>Me</th>
						<th scope='col'>Average for the same model</th>
					</tr>
				</thead>
				<tbody>
					{days.map((day) => (
						<tr key={day.date}>
							<th scope='row'>{day.date}</th>
							<td>{day.mine}</td>
							<td>{day.average}</td>
						</tr>
					))}
				</tbody>
			</table>
			<div aria-hidden>
				<div className='flex flex-wrap gap-x-5 gap-y-1 text-soft'>
					<span className='mr-auto w-full sm:w-auto'>L/100 km</span>
					<span className='flex items-center gap-2'>
						<span className='relative h-0.5 w-6 bg-energy'>
							<span className='absolute top-1/2 left-1/2 size-2 -translate-1/2 rounded-full bg-energy' />
						</span>
						me
					</span>
					<span className='flex items-center gap-2'>
						<span className='w-6 border-soft border-t-2 border-dashed' />
						average for the same model
					</span>
				</div>
				<div className='relative mt-6 mr-4 mb-8 ml-9 h-60 sm:mr-6 sm:ml-12 sm:h-72'>
					{GRIDLINES.map((liters) => (
						<div
							key={liters}
							className='absolute inset-x-0 border-line/50 border-t border-dotted'
							style={{ top: `${toY(liters)}%` }}
						>
							<span className='absolute right-full mr-5 -translate-y-1/2 text-soft tabular-nums sm:mr-7'>
								{liters}
							</span>
						</div>
					))}
					<svg
						aria-hidden='true'
						viewBox='0 0 100 100'
						preserveAspectRatio='none'
						className='absolute inset-0 size-full overflow-visible'
					>
						<defs>
							<linearGradient id='energy-fill' x1='0' y1='0' x2='0' y2='1'>
								<stop offset='0' stopColor='var(--energy)' stopOpacity='0.3' />
								<stop offset='1' stopColor='var(--energy)' stopOpacity='0.02' />
							</linearGradient>
						</defs>
						<polygon
							points={`0,100 ${minePoints} 100,100`}
							fill='url(#energy-fill)'
						/>
						<polyline
							points={minePoints}
							fill='none'
							stroke='var(--energy)'
							strokeWidth='2'
							strokeLinejoin='round'
							vectorEffect='non-scaling-stroke'
						/>
						<polyline
							points={averagePoints}
							fill='none'
							stroke='var(--soft)'
							strokeWidth='1.5'
							strokeDasharray='6 4'
							vectorEffect='non-scaling-stroke'
						/>
					</svg>
					{days.map((day, index) => (
						<div
							key={day.date}
							className='absolute inset-y-0'
							style={{ left: `${toX(index)}%` }}
						>
							<div
								className='absolute size-2.5 -translate-1/2 rounded-full bg-energy ring-2 ring-tint'
								style={{ top: `${toY(day.mine)}%` }}
							/>
							<span
								className={classNames(
									'absolute -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-sm px-0.5 text-xs leading-4 tabular-nums sm:text-sm',
									{ 'bg-tint': day.average - day.mine < 0.5 },
								)}
								style={{ top: `${toY(day.mine)}%` }}
							>
								{day.mine}
							</span>
							<span className='absolute top-full mt-2 -translate-x-1/2 whitespace-nowrap text-soft text-xs sm:text-sm'>
								{day.date}
							</span>
						</div>
					))}
				</div>
			</div>
		</figure>
	);
}
