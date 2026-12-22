const FENCE = /^\s*(```|~~~)/;

export function markCode(content: string) {
	let fence: string | null = null;

	return content.split('\n').map((line) => {
		const marker = line.match(FENCE)?.[1];
		const isCode = fence !== null || marker !== undefined;
		if (marker) {
			if (!fence) fence = marker;
			else if (marker === fence) fence = null;
		}
		return { line, isCode };
	});
}
