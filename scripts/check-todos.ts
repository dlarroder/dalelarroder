import { $ } from 'bun';

const marker = ['TO', 'DO|FIX', 'ME'].join('');

$`git grep -nIwE --untracked ${marker} -- . ${':!*.md'}`
	.nothrow()
	.text()
	.then((found) => {
		const untracked = found
			.split('\n')
			.filter((line) => line !== '' && !/#\d+/.test(line));

		if (untracked.length > 0) {
			console.error(
				`Each of these needs an issue number, like (#123), or to be done now:\n${untracked.join('\n')}`,
			);
			process.exit(1);
		}
	});
