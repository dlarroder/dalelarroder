'use client';

interface Props {
	selectedYear: number;
	onYearChange: (year: number) => void;
}

export default function YearSelect({ selectedYear, onYearChange }: Props) {
	const thisYear = new Date().getFullYear();
	const years = Array.from({ length: 5 }, (_, i) => thisYear - i);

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
