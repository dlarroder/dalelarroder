export interface Key {
	// KeyboardEvent.code
	code: string;
	label: string;
	// In units of one letter key
	width: number;
}

function key(code: string, label: string, width = 1): Key {
	return { code, label, width };
}

function letters(row: string) {
	return [...row].map((letter) => key(`Key${letter.toUpperCase()}`, letter));
}

export const rows: readonly (readonly Key[])[] = [
	[
		key('Escape', 'esc'),
		...[...'1234567890'].map((digit) => key(`Digit${digit}`, digit)),
		key('Minus', '-'),
		key('Equal', '='),
		key('Backspace', 'delete', 2),
		key('Delete', 'del'),
	],
	[
		key('Tab', 'tab', 1.5),
		...letters('qwertyuiop'),
		key('BracketLeft', '['),
		key('BracketRight', ']'),
		key('Backslash', '\\', 1.5),
		key('PageUp', 'pgup'),
	],
	[
		key('CapsLock', 'caps', 1.75),
		...letters('asdfghjkl'),
		key('Semicolon', ';'),
		key('Quote', "'"),
		key('Enter', 'return', 2.25),
		key('PageDown', 'pgdn'),
	],
	[
		key('ShiftLeft', 'shift', 2.25),
		...letters('zxcvbnm'),
		key('Comma', ','),
		key('Period', '.'),
		key('Slash', '/'),
		key('ShiftRight', 'shift', 1.75),
		key('ArrowUp', '↑'),
		key('End', 'end'),
	],
	[
		key('ControlLeft', 'ctrl', 1.25),
		key('AltLeft', 'opt', 1.25),
		key('MetaLeft', 'cmd', 1.25),
		key('Space', '', 6.25),
		key('MetaRight', 'cmd'),
		key('Fn', 'fn'),
		key('ControlRight', 'ctrl'),
		key('ArrowLeft', '←'),
		key('ArrowDown', '↓'),
		key('ArrowRight', '→'),
	],
];
