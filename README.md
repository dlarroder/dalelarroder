# dalelarroder.com

My playground on the web: a quiet portfolio and blog with live stats and a few things to play with.

**[Visit the site](https://www.dalelarroder.com)** · [Play](https://www.dalelarroder.com/play) · [Thoughts](https://www.dalelarroder.com/thoughts) · [Stats](https://www.dalelarroder.com/stats)

<a href="https://www.dalelarroder.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/home-dark.png">
    <img src=".github/images/home-light.png" alt="The home page, with a short intro above columns for projects, thoughts and more">
  </picture>
</a>

## Run it

You need [Bun](https://bun.sh) and Node 26.

```bash
git clone https://github.com/dlarroder/dalelarroder.git
cd dalelarroder
bun install
bun run dev
```

Then open [localhost:3000](http://localhost:3000). No API keys are needed: any stats section without its key stays hidden. To show the calendar with sample data, run `STATS_FIXTURES=1 bun run dev`.

For real stats, copy `.env.example` to `.env.local` and fill in the services you use.

| Variables                                                             | What they turn on          |
| --------------------------------------------------------------------- | -------------------------- |
| `GITHUB_TOKEN`                                                        | Contribution calendar      |
| `WAKATIME_ACCESS_TOKEN`                                               | Coding time                |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` | Now playing and top tracks |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_WEBSITE_URL`       | Umami analytics            |
| `NEXT_PUBLIC_LOGROCKET_ID`                                            | LogRocket                  |

## Make it yours

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdlarroder%2Fdalelarroder)

The code is MIT licensed, so take a piece or the whole thing. Please swap in your own words, work and links:

| What                             | Where                                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------ |
| Intro                            | [`app/page.tsx`](app/page.tsx)                                                                   |
| Name and page metadata           | [`app/layout.tsx`](app/layout.tsx)                                                               |
| Projects                         | [`app/projects/constants.ts`](app/projects/constants.ts)                                         |
| Posts                            | [`app/thoughts/posts`](app/thoughts/posts)                                                       |
| Tools                            | [`app/uses/items.ts`](app/uses/items.ts)                                                         |
| Social links                     | [`app/components/layouts/site-footer.tsx`](app/components/layouts/site-footer.tsx)               |
| GitHub username for the calendar | [`app/components/github-contributions/github.ts`](app/components/github-contributions/github.ts) |

A few other files mention me by name, so search for `larroder` before you publish.

## Built with

[Next.js](https://nextjs.org), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev), [MDX](https://mdxjs.com) through [Content Collections](https://www.content-collections.dev), and [Biome](https://biomejs.dev). Hosted on [Vercel](https://vercel.com).

The [first version](https://v1.dalelarroder.com) of this site has its own page too.

## License

[MIT](LICENSE) © [Dale Larroder](https://www.dalelarroder.com)
