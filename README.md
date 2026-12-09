# claudiarhys.com

A fast rebuild of claudiarhys.com: a static Nuxt site, with EmDash as the editing back end.

```
web/            Nuxt 4 front end styled with Tailwind, built to plain static files (nuxt generate)
cms/            EmDash CMS (Astro on Cloudflare Workers + D1 + R2), admin at /_emdash/admin
content/        content.json: snapshot of all text and layout values taken from the old site
source-assets/  web-ready/ (cropped image masters), video/ (reels); original/ is kept out of git
migration/      build_content.py (old site -> content.json), import-to-emdash.mjs (content.json -> CMS),
                apply-schema.mjs (bring a CMS that already has content up to cms/seed/seed.json);
                the raw export from the old site (migration/readymag/) is kept out of git
```

The front end builds in one of two modes:

| Mode | When | Content from | Media from |
|---|---|---|---|
| Snapshot | `EMDASH_URL` not set | `content/content.json` | `source-assets/web-ready`, `source-assets/video` |
| CMS | `EMDASH_URL` + `EMDASH_TOKEN` set | the EmDash API (published entries only) | downloaded from the CMS at build time |

Either way the output is self-contained: images are converted to responsive WebP during the
build and the finished site loads nothing from the CMS.

## Run it locally

```sh
cd web
pnpm install
pnpm dev                # http://localhost:3000, snapshot mode
pnpm generate           # static site in web/.output/public
pnpm preview            # serve that build on http://localhost:4173
```

With the CMS:

```sh
cd cms && pnpm install && pnpm dev          # http://localhost:4321/_emdash/admin
# local sign-in: http://localhost:4321/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin

cd migration                                 # fill or update the CMS from content.json (safe to re-run)
node --env-file=../cms/.env.migration import-to-emdash.mjs

cd web                                       # build from the CMS
EMDASH_URL=http://localhost:4321 EMDASH_TOKEN=<read token> pnpm generate
```

## Styling

The front end is styled with Tailwind CSS 4; the theme lives in `web/app/assets/css/main.css`
and there is no `tailwind.config`. Two things differ from a stock Tailwind setup:

- A number in a class is a pixel on the original 1024-wide design canvas, which scales with the
  window: `top-24 left-138 w-746` is 24px down, 138px in, 746px wide. Font sizes are in rem, where
  1rem is 10 canvas pixels (`text-[1.1rem]` is 11px on the canvas).
- Classes are written for the desktop canvas and overridden with `phone:` for the 320-wide phone
  canvas (windows up to 760px); `desk:` marks the few things that only apply above that.

## Editing

Each page is one entry under "Pages" in the admin; projects, personal works, writings, reels and
the portfolio page's art collages are lists. `/portfolio/` is a separate light-themed page that
nothing links to; it reuses the project list with its own captions. In rich text, *italic* means the red accent colour. Publishing an entry triggers a
rebuild of the site (once the rebuild hook is set, see below); the change is live a minute or
two later. Page layout is fixed in code: the CMS changes words, pictures, links, order and
list items, not where things sit.

## Deploying

**Current state:** a staging copy of the site is live at https://claudiarhys.pages.dev (Cloudflare
Pages project `claudiarhys`, hidden from search engines), built from the CMS by GitHub Actions
(the `EMDASH_URL` variable and `EMDASH_TOKEN` secret are set, and the CMS has the
`DEPLOY_HOOK_URL` / `DEPLOY_HOOK_TOKEN` secrets, so publishing starts a rebuild). The CMS
runs as the Worker `claudia-rhys-cms` on its workers.dev address (the `EMDASH_SITE_URL` var in
`cms/wrangler.jsonc`), using the D1 database `claudia` and the R2 bucket `claudia`.
claudiarhys.com still points at the old site.

To update staging by hand, with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set:

```sh
cd web
SITE_URL=https://claudiarhys.pages.dev pnpm run deploy
```

Wrangler gotcha: when it detects an AI coding agent, `wrangler pages project create` (and
`pages deploy` to a project that does not exist yet) silently deploys a Worker instead and
rewrites `nuxt.config.ts` / `package.json`. Pass `--force` to get a real Pages project.

**CMS** (a Worker, not Pages: EmDash needs D1 and R2)

1. `cd cms && pnpm install && pnpm run deploy` (with `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID` set, or after `pnpm wrangler login`). Wrangler creates the session KV
   namespace itself; the D1 database and R2 bucket named in `wrangler.jsonc` already exist.
2. The encryption key is the Worker secret `EMDASH_ENCRYPTION_KEY`. A copy is in the git-ignored
   `cms/.env.production`; keep it somewhere safe, stored secrets cannot be read without it.
3. Open `<EMDASH_SITE_URL>/_emdash/admin` and finish the setup wizard. Until that is done the
   first visitor becomes the admin.
4. In the admin create two API tokens: an import token (`content:read`, `content:write`,
   `media:read`, `media:write`) and a build token (`content:read`, `schema:read`).
5. `EMDASH_URL=<EMDASH_SITE_URL> EMDASH_TOKEN=<import token> node migration/import-to-emdash.mjs`,
   then revoke the import token.

The CMS needs the Workers Paid plan: on the free plan media uploads and the setup wizard run out
of CPU time (HTTP 503, "Worker exceeded CPU time limit" in `wrangler tail`).

Moving the CMS to its own address later (for example `cms.claudiarhys.com`): attach the domain to
the Worker, change `EMDASH_SITE_URL`, redeploy, and register passkeys again on the new address
(passkeys are tied to the address they were created on). Update the `EMDASH_URL` variable in the
repository as well.

**Site** (Cloudflare Pages, deployed by GitHub Actions)

`.github/workflows/deploy-site.yml` builds `web/` and uploads it on every push to `main` (changes
under `cms/`, `migration/` and Markdown files are skipped), when the CMS reports a publish, and
on demand from the Actions tab. Repository settings it reads:

- Secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (required).
- Variable `EMDASH_URL` and secret `EMDASH_TOKEN` (the build token): once set, the site is built
  from the CMS instead of the snapshot.
- Variable `SITE_URL`: the address the site is served from. Defaults to the pages.dev address;
  set it to `https://claudiarhys.com` at cutover.

**Rebuild on publish**

After the import (otherwise it triggers one build per entry), give the CMS two secrets with
`pnpm wrangler secret put <NAME>`:

- `DEPLOY_HOOK_URL` = `https://api.github.com/repos/claudiarhys/claudia/dispatches`
- `DEPLOY_HOOK_TOKEN` = a fine-grained GitHub token for this repository with
  "Contents: read and write" (that permission is what allows starting the workflow).

**Cutover**

Point `claudiarhys.com` at the Pages project and set the `SITE_URL` variable to
`https://claudiarhys.com`. The page addresses are unchanged (`/archives/`, `/narratives/`,
`/manifesto/`, `/correspondences/`, and the unlinked `/portfolio/`).
