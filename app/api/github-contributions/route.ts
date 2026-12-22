import { getContributions } from 'app/components/github-contributions/fetch-contributions';
import { GITHUB_USERNAME } from 'app/components/github-contributions/github';
import { isContributionYear } from 'app/components/github-contributions/years';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
	const year = Number(request.nextUrl.searchParams.get('year'));

	if (!isContributionYear(year, new Date())) {
		return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
	}

	try {
		const contributions = await getContributions(GITHUB_USERNAME, year);

		return NextResponse.json(contributions, {
			headers: {
				'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
			},
		});
	} catch (e) {
		console.error(e instanceof Error ? e.message : e);
		return NextResponse.json(
			{ error: 'Failed to load contributions' },
			{ status: 502 },
		);
	}
}
