'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeSwitch() {
	const [mounted, setMounted] = useState(false);
	const { setTheme, resolvedTheme } = useTheme();

	// The theme is only known in the browser, so the label waits for mount
	useEffect(() => setMounted(true), []);

	const next = mounted && resolvedTheme === 'dark' ? 'light' : 'dark';

	return (
		<button
			type='button'
			aria-label={`switch to ${next} mode`}
			onClick={() => setTheme(next)}
			className={`min-w-10 text-right hover:text-ink ${mounted ? '' : 'invisible'}`}
		>
			{next}
		</button>
	);
}
