import Link from 'next/link';
import PageShell from './components/layouts/page-shell';

export default function NotFound() {
	return (
		<PageShell title='nothing here'>
			<p className='mt-5'>
				<Link href='/' className='link'>
					go home
				</Link>
			</p>
		</PageShell>
	);
}
