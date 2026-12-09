import { fileURLToPath } from "node:url";

import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

/**
 * Native (in-process) plugin that lives in this project: POSTs to
 * DEPLOY_HOOK_URL after content is published, unpublished or deleted.
 * `id` and `version` must match src/plugins/deploy-hook.ts.
 */
const deployHookPlugin = {
	id: "deploy-hook",
	version: "1.0.0",
	format: "native",
	entrypoint: fileURLToPath(new URL("./src/plugins/deploy-hook.ts", import.meta.url)).replaceAll(
		"\\",
		"/",
	),
};

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [deployHookPlugin],
		}),
	],
	devToolbar: { enabled: false },
});
