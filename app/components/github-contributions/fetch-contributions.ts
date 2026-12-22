import 'server-only';
import { fixtureContributions } from './fixture-contributions';
import { type ContributionCalendar, githubResponse } from './github-schema';
import { yearRange } from './years';

const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const query = `
  query ($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          colors
          totalContributions
          weeks {
            contributionDays {
              color
              date
              contributionCount
            }
            firstDay
          }
          months {
            firstDay
            name
            totalWeeks
          }
        }
      }
    }
  }
`;

export async function getContributions(
	username: string,
	year: number,
): Promise<ContributionCalendar> {
	if (process.env.STATS_FIXTURES) {
		return fixtureContributions(year, new Date());
	}

	const github_token = process.env.GITHUB_TOKEN;

	if (!github_token) {
		throw new Error('GITHUB_TOKEN is required');
	}

	const { from, to } = yearRange(year, new Date());

	const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
		method: 'POST',
		headers: {
			Authorization: `bearer ${github_token}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ query, variables: { username, from, to } }),
	});

	const result = await response.json();

	if (!response.ok || result.errors) {
		throw new Error(
			`GitHub contributions request failed (${response.status}): ${result.errors?.[0]?.message ?? result.message ?? 'unknown error'}`,
		);
	}

	return githubResponse.parse(result.data).user.contributionsCollection
		.contributionCalendar;
}
