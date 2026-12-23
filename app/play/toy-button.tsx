'use client';

import { type ComponentProps, useEffect, useEffectEvent } from 'react';

interface Props extends ComponentProps<'button'> {
	// Focus moved on, or the visitor switched tab, window or app
	onLeave: () => void;
}

export default function ToyButton({ onLeave, ...props }: Props) {
	const leave = useEffectEvent(onLeave);

	useEffect(() => {
		const onWindowBlur = () => leave();
		const onVisibilityChange = () => {
			if (document.hidden) leave();
		};
		// Safari sends the button no focusout when its window loses focus
		window.addEventListener('blur', onWindowBlur);
		document.addEventListener('visibilitychange', onVisibilityChange);
		return () => {
			window.removeEventListener('blur', onWindowBlur);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	}, []);

	return (
		<button
			type='button'
			// Safari only focuses a clicked button that has a tabindex
			tabIndex={0}
			onBlur={onLeave}
			{...props}
		/>
	);
}
