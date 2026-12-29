# dalelarroder.com

My playground on the web: a quiet portfolio and blog with live stats and a few things to play with.

**[Visit the site](https://www.dalelarroder.com)** · [Play](https://www.dalelarroder.com/play) · [Thoughts](https://www.dalelarroder.com/thoughts) · [Stats](https://www.dalelarroder.com/stats)

<a href="https://www.dalelarroder.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/home-dark.png">
    <img src=".github/images/home-light.png" alt="The home page, with a short intro above columns for projects, thoughts and more">
  </picture>
</a>

## Things worth stealing

### A tooltip that glides

One tooltip slides between items instead of blinking in and out. The trick is a Motion `key` that never changes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/tooltip-dark.gif">
  <img src=".github/images/tooltip-light.gif" width="500" alt="A tooltip sliding between the days of the week as the pointer moves">
</picture>

[Read how it works](https://www.dalelarroder.com/thoughts/a-tooltip-that-glides) · [See the code](app/thoughts/tooltip-demo.tsx)

### Live stats

A GitHub contribution calendar with streaks, coding time from WakaTime, and top tracks and what's playing now from Spotify.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/stats-dark.png">
  <img src=".github/images/stats-light.png" alt="The stats page, with a year of GitHub contributions and total coding time">
</picture>

[See it live](https://www.dalelarroder.com/stats) · [Calendar](app/components/github-contributions) · [WakaTime](app/components/wakatime) · [Spotify](app/components/spotify)

### And a few more

- **[Snake](app/play/snake)**, the Nokia 3310 classic, with swipe controls on touch screens. [Play it](https://www.dalelarroder.com/play).
- **[Posts as markdown](app/thoughts/to-markdown.ts)**. Add `.md` to any post's URL, [like this](https://www.dalelarroder.com/thoughts/a-tooltip-that-glides.md).
- **[Checks in a real browser](scripts/shoot.ts)**. `bun run shoot` clicks through the site, checks the result and saves screenshots.

If something here helps you, a star helps other people find it.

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
