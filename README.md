# Melih's personal site

One page about me and my projects, drawn over the Charles River.

Built with [Astro](https://astro.build), TypeScript and plain CSS. Visitors get finished HTML and about 4 KB of JavaScript (2 KB compressed), for the time of day buttons, the project rows and the chess puzzle. The skyline is drawn at build time.

## Run it

You need Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev       # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run check` | Checks the types |
| `npm run build` | Builds the site into `dist/` |
| `npm test` | Builds the site, then tests it in Chromium at computer and phone size. It also tests a copy with the made-up projects from `tests/samples.ts`, which never go live. The first time, run `npx playwright install chromium` |

## Change it

- **Words, links and projects:** `src/data/site.ts`. A project shows up by itself once its `title`, `text` and `fact` are all filled in. Until then it stays off the page, and the site asks search engines not to list it. Delete a project you don't plan to fill in.
- **Colors for day, dusk and night:** the top of the styles in `src/components/Hero.astro`.
- **The drawing:** `src/components/Skyline.astro` for the landmarks, `src/lib/skyline.ts` for the parts that repeat, such as windows and trees.
- **Project pictures:** `src/components/ProjectArt.astro`. The chess picture is also a small puzzle: click or tap it, then catch the pawn with the knight. The rules are in `src/lib/knight.ts`. If you move a piece in the drawing, change its square there too.
- **The picture shown when someone shares the link:** `public/social.png`, a 1200 x 630 screenshot.

## Why no React

The page has a few buttons, rows that open and one small chess puzzle. CSS does the animation and plain TypeScript does the rest, so a framework would only make the page heavier. Astro can add React to a single part of the page later, if something bigger needs it, with `npx astro add react`.

## Put it online

The site runs on Cloudflare Workers as plain files, set up in `wrangler.jsonc`. In Cloudflare, connect this repo and use:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Every merge to `main` then goes live by itself. When the site gets its own domain, change `site` in `astro.config.ts`.
