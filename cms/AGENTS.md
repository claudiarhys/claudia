This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
pnpm dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition only (12 collections). Applied once, to an empty database        |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/plugins/deploy-hook.ts` | Native plugin: POSTs to `DEPLOY_HOOK_URL` after publish / unpublish / delete   |
| `src/pages/`             | Only a minimal index and 404 that point to the admin                               |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This Project

Headless content store for the claudia rhys site. It serves only the admin UI and the REST API (`/_emdash/api/`); the public site is a separate statically generated Nuxt app (`../web`) that reads published content at build time through `../web/lib/emdash-source.mjs`. There are no public templates here, so the rendering rules above only matter if pages are added.

## Schema

Defined in `seed/seed.json`. Single-entry collections (EmDash has no singletons): `site`, `page_home`, `page_archives`, `page_narratives`, `page_manifesto`, `page_correspondences`, `page_portfolio`. Lists: `projects`, `personal_works`, `writings`, `reels`, `portfolio_art`. Nested lists are repeater fields.

The seed is applied only to an empty database. To change the schema of a database that already has content, change it in the admin (Content Types) or through `/_emdash/api/schema/...`, and keep `seed/seed.json` in step by hand.

Two shapes differ from `../content/content.json` and are mapped back by `../migration/import-to-emdash.mjs` and `../web/lib/emdash-source.mjs`: a reel's `video` is a file field plus `video_width`, `video_height`, `video_duration`; the contact page's `ghost` object is the fields `ghost_image`, `ghost_x`, `ghost_y`, `ghost_w`, `ghost_z`.

## Content import

```bash
cd ../migration
node --env-file=../cms/.env.migration import-to-emdash.mjs   # needs EMDASH_URL and EMDASH_TOKEN
```

Idempotent: media is matched by content hash, entries by slug.
