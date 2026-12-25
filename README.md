# Beautiful Gate Worship Center website

The public website of Beautiful Gate Worship Center in Mabalacat City, Pampanga. It is a static Next.js site: no
database, no accounts, no forms. The home page opens with a 3D model of the church whose gate opens as you scroll.

The full specification is in `docs/`, and the rules for changing the code are in `CLAUDE.md`.

## Start

You need Node 24 (`.nvmrc`).

```bash
npm install
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the site's address, for example
`http://localhost:3000`. Then:

```bash
npm run dev
```

On the live server, set `NEXT_PUBLIC_SITE_URL` to the real domain before building. Canonical links, the sitemap and
sharing previews use it.

## Edit content

All words, times, links and photos live in `src/content/`. Nothing is written directly in a page.

| To change | Edit |
|---|---|
| Address, Facebook, slogan, email, phone, Instagram | `site.ts` |
| Service times | `services.ts` |
| Headings, buttons and short texts | `copy.ts` |
| The church's story and timeline | `story.ts` |
| Yearly themes | `visions.ts` |
| Songs | `songs.ts` |
| Ministries, on "Join" and on the home page cards | `ministries.ts` |
| Pastors | `people.ts` |
| Testimonies | `testimonies.ts` |
| Photos, their descriptions and gallery groups | `media.ts` |
| Which story steps and photo strip the home page shows | `home.ts` |
| Menu | `nav.ts` |

Good to know:

- **Missing content hides itself.** Email, phone, Instagram and testimonies are empty until the church sends them. Fill
  them in and they appear. Do not put placeholders there.
- **DRAFT** marks words we wrote, not the church. Keep the marker until the church approves them.
- **Mistakes stop the build.** `src/lib/schemas` checks every file, so a bad link or an unknown photo name fails
  `npm run build` and never reaches visitors.

### Add a recording

Create the folder `public/audio/` if it is not there yet, put the file in it and add `src: "/audio/file.mp3"` to its line in `songs.ts`. The players switch on.

### Add a photo

1. Put the original in `assets-source/church/`, named like the others: `worship-04.jpg`.
2. Add a line with the same name to `media.ts`. Describe what happens in the photo and never name people.
3. Run `npm run images`. It resizes the photo, removes its location data and tells you if the size in `media.ts` is wrong.

**Photos with children need consent from a parent or guardian.** Eight photos are held back for this reason, with
`publish: false` in `media.ts`. Once consent is there, change it to `true` and run `npm run images`.

The originals are not in git, because they may show minors and carry location data. Keep a backup somewhere else. You only
need them to run `npm run images`; the site builds without them.

## Add a page

1. Create `src/app/your-page/page.tsx`. `src/app/contact/page.tsx` is a short example to copy.
2. Put its words in `src/content/copy.ts` and read them with `getCopy()` from `@/lib/content`.
3. Build it from `PageIntro`, `Section`, `Container` and `Heading`. `Section` takes a theme: `night`, `paper` or `gold`.
4. Add one line to `src/content/nav.ts`. The header, footer and sitemap follow.
5. Add the route to the lists in `tests/e2e/` and `scripts/lighthouse.mjs`.

## Add a backend

Pages read content only through the functions in `src/lib/content`. They are already asynchronous, so you can replace what
is inside one without touching a component:

```ts
export async function getTestimonies(): Promise<Testimony[]> {
  return testimoniesSchema.parse(await fetchThemFromSomewhere());
}
```

Supabase is the planned choice:

1. Add `@supabase/supabase-js` and `@supabase/ssr`. Put the clients in `src/lib/supabase/`, and start the file with the
   service-role client with `import "server-only"`.
2. Keep the schema in `supabase/migrations/`. Turn on Row Level Security for every table and deny by default.
3. Replace the body of the matching function in `src/lib/content` and decide how often it refreshes.
4. Send writes through a server action: check the input with zod, limit the rate, check for bots, then insert.
5. Add the new variable names to `.env.example`, without values, and check them in `src/lib/env.ts`. Never put a secret in a
   `NEXT_PUBLIC_` variable, because those reach the browser.
6. Add the Supabase address to `connect-src` and `img-src` in `next.config.ts`. Otherwise the browser blocks it.
7. The Data Privacy Act (RA 10173) applies to personal data. Collect the minimum, say why, get consent, and take extra care
   with minors.

A CMS for church staff plugs in the same way.

## Code layout

`src/app` (routes) uses `src/features` (home page sections), which use `src/components`, then `src/lib`, then `src/content`.
Imports only point down that line, and ESLint checks it. Colors, type sizes and spacing are in `src/styles/tokens.css`.

## The gate

Everything is in `src/features/gate-hero/`.

- `timeline.ts` holds every timing. `scene/blueprint.ts` holds the measurements of the building.
- `/dev/model` shows the model with the photo laid over it. It exists only while `npm run dev` runs.
- `scene/Evening.tsx` puts the church in its street. `scene/surroundings.ts`, `planting.ts` and `crowd.ts` say what stands and
  walks where. The pictures they use are in `public/images/scene/`, sources and licences in `docs/assets.md`.
- After changing the model, run `npm run posters` with `npm run dev` open. It photographs the model for the still version.
- Visitors get the still version when they ask for reduced motion or less data, have no suitable graphics, or have already
  scrolled when the 3D arrives. It has the same text. If the graphics fail later, the page switches to it.

Some choices differ from `docs/` on purpose:

| Choice | Why |
|---|---|
| `useStops.ts` moves between stops, not `lenis/snap` | One swipe has to play one whole transition. Keyboard and scrollbar stay free |
| The stage sticks with CSS, not ScrollTrigger pinning | It does not jump when a phone hides its address bar |
| The graphics check runs in a worker | On the page itself it froze slow phones for a moment |
| Lamps are glowing planes, not lights | Real lights cost too much on a phone |
| Animation code loads after the page | The text shows first. Inner pages on phones never load it |
| The entrance door is a guess | No photo shows it. See the open questions in `docs/brief.md` |

## Check your work

```bash
npm run check
```

```bash
npm run test:e2e
```

`check` runs the linter, types, unit tests, build and a scan for leaked keys. `test:e2e` opens every page in a browser at
phone and desktop size and looks for errors, broken links and accessibility problems. The first time, run
`npx playwright install chromium`.

For speed, start the built site and measure it as a phone. The limits come from `docs/quality.md`.

```bash
npm run start -- --port 3100
```

```bash
npm run lighthouse
```

This measures the still version of the home page. Set `LIGHTHOUSE_GPU=1` on a computer with a graphics card to measure the
3D version. It scores lower, so check it on a real low-cost phone too.
