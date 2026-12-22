import path from 'node:path';
import { withContentCollections } from '@content-collections/next';
import type { NextConfig } from 'next';

const umami_url = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_URL ?? '';

const nextConfig: NextConfig = {
	reactStrictMode: true,
	pageExtensions: ['ts', 'tsx'],
	reactCompiler: true,
	agentRules: false,
	images: {
		remotePatterns: [new URL('https://i.scdn.co/image/**')],
	},
	turbopack: {
		root: path.join(__dirname, '..'),
	},
	experimental: {
		turbopackFileSystemCacheForDev: true,
		// Also writes to AGENTS.md from `next dev`, even with agentRules off
		agentUpgrade: false,
	},
	async rewrites() {
		return [
			{
				source: '/thoughts/:slug.md',
				destination: '/thoughts/:slug/markdown',
			},
			{
				source: '/umami.js',
				destination: `${umami_url}/script.js`,
			},
			{
				source: '/api/send',
				destination: `${umami_url}/api/send`,
			},
		];
	},
};

// Must stay the outermost plugin
export default withContentCollections(nextConfig);
