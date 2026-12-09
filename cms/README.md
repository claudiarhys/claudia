# claudiarhys.com CMS

EmDash (Astro on Cloudflare Workers, D1 for content, R2 for media). It serves only the admin at
`/_emdash/admin` and the API the site build reads; the public site is the Nuxt app in `../web`.

- `seed/seed.json`: the content model (12 collections). Applied only to an empty database; after
  that, edit this file and run `node ../migration/apply-schema.mjs seed/seed.json` (with
  `EMDASH_URL` and an admin `EMDASH_TOKEN` set; it only adds and updates, never deletes).
- `src/plugins/deploy-hook.ts`: POSTs to `DEPLOY_HOOK_URL` whenever something is published,
  unpublished or deleted, so the site rebuilds.
- `.env.migration` (git-ignored): local URL and tokens for the import script and the site build.

Running, importing content and deploying are covered in `../README.md`.
