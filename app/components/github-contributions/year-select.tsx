'use client';

interface Props {
	years: number[];
	selectedYear: number;
	onYearChange: (year: number) => void;
}

export default function YearSelect({
	years,
	selectedYear,
	onYearChange,
}: Props) {
	return (
		<div className='flex gap-4 text-soft'>
			{years.map((year) => (
				<button
					type='button'
					key={year}
					onClick={() => onYearChange(year)}
					aria-pressed={selectedYear === year}
					className={`py-1.5 sm:py-0 ${selectedYear === year ? 'link text-ink' : 'hover:text-ink'}`}
				>
					{year}
				</button>
			))}
		</div>
	);
}
