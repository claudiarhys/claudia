# claudiarhys.com CMS

EmDash (Astro on Cloudflare Workers, D1 for content, R2 for media). It serves only the admin at
`/_emdash/admin` and the API the site build reads; the public site is the Nuxt app in `../web`.

- `seed/seed.json`: the content model (10 collections). Applied only to an empty database; after
  that, change fields in the admin and keep this file in step by hand.
- `src/plugins/deploy-hook.ts`: POSTs to `DEPLOY_HOOK_URL` whenever something is published,
  unpublished or deleted, so the site rebuilds.
- `.env.migration` (git-ignored): local URL and tokens for the import script and the site build.

Running, importing content and deploying are covered in `../README.md`.
