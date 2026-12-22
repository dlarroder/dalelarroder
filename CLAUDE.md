## Comments

- Write none by default. Names and structure should say what the code does.
- A comment earns its place only when it says what the code can't: a browser,
  platform, library or timezone quirk; a link to a value in another file; a
  non-obvious why.
- Before commenting a workaround, try to remove it. If it has to stay, say what
  forces it, so the next person knows when it can go.
- No narration, no restating names, no change history.
- One short sentence, on the thing it explains, once. If a commented workaround
  is needed twice, make a shared helper instead of copying the comment.
- When you change code, update or delete the comments around it.

## Checks

- `bun run verify` runs lint, types, tests and the build, as CI does.
  `bun run fix` applies safe Biome fixes.
- A Stop hook runs `bun run check` (the same without the build) when there are
  changes, and sends you back if it fails.
- For a UI change, `bun run shoot --list` maps features to their pages and
  files. `bun run shoot <feature>` drives the page with real input, checks the
  result and saves screenshots to `.evidence/`. Run it with `--base-url
  https://www.dalelarroder.com` for the "before", and add a check to
  `scripts/features.ts` when a bug gets past it.
