import { z } from 'zod';

const contributionDay = z.object({
	color: z.string(),
	date: z.iso.date(),
	contributionCount: z.number().int().nonnegative(),
});

const contributionCalendar = z.object({
	colors: z.array(z.string()),
	totalContributions: z.number().int().nonnegative(),
	weeks: z.array(
		z.object({
			contributionDays: z.array(contributionDay),
			firstDay: z.iso.date(),
		}),
	),
	months: z.array(
		z.object({
			firstDay: z.iso.date(),
			name: z.string(),
			totalWeeks: z.number().int().positive(),
		}),
	),
});

export const githubResponse = z.object({
	user: z.object({
		contributionsCollection: z.object({
			contributionCalendar: contributionCalendar,
		}),
	}),
});

export type ContributionCalendar = z.infer<typeof contributionCalendar>;
