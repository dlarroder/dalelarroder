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

function toHeight(litres: number) {
	return `${(litres / SCALE_MAX) * 100}%`;
}

export default function EnergyChart() {
	return (
		<figure className='mt-5 rounded-[10px] bg-tint p-4 text-sm sm:p-5'>
			<table className='sr-only'>
				<caption>Energy use per day, in litres per 100 km</caption>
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
						<span className='size-3 rounded-[3px] bg-(--contribution-3)' />
						me
					</span>
					<span className='flex items-center gap-2'>
						<span className='w-5 border-ink border-t-2' />
						average for the same model
					</span>
				</div>
				<div className='mt-6 flex h-52 border-line border-b'>
					{days.map((day) => (
						<div key={day.date} className='relative flex-1'>
							<div
								className='absolute inset-x-1 bottom-0 rounded-t bg-(--contribution-3) pt-2 text-center text-bg tabular-nums sm:inset-x-3'
								style={{ height: toHeight(day.mine) }}
							>
								{day.mine}
							</div>
							<div
								className='absolute inset-x-0 border-ink border-t-2'
								style={{ bottom: toHeight(day.average) }}
							/>
						</div>
					))}
				</div>
				<div className='mt-2 flex text-center text-soft text-xs sm:text-sm'>
					{days.map((day) => (
						<span key={day.date} className='flex-1'>
							{day.date}
						</span>
					))}
				</div>
			</div>
		</figure>
	);
}
