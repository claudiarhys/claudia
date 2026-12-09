/**
 * Rebuild hook: a native (in-process) EmDash plugin.
 *
 * After an entry is published, unpublished or deleted it POSTs to the URL in
 * the `DEPLOY_HOOK_URL` environment variable / Worker secret, so the statically
 * generated front-end rebuilds with the new content. When the variable is unset
 * the plugin does nothing.
 *
 * Two kinds of hook are supported:
 *  - a plain deploy hook URL (the URL is the credential): set only `DEPLOY_HOOK_URL`;
 *  - GitHub Actions: set `DEPLOY_HOOK_URL` to
 *    `https://api.github.com/repos/<owner>/<repo>/dispatches` and `DEPLOY_HOOK_TOKEN`
 *    to a token that may write repository contents. The request then carries the
 *    token and a `cms-publish` event, which starts .github/workflows/deploy-site.yml.
 *
 * Registered in `astro.config.mjs` (`plugins: [...]`). Set the secrets with
 * `pnpm wrangler secret put <NAME>`; locally put them in `.env`.
 */
import { definePlugin } from "emdash";
import type { PluginContext } from "emdash";

export const DEPLOY_HOOK_PLUGIN_ID = "deploy-hook";
export const DEPLOY_HOOK_PLUGIN_VERSION = "1.0.0";

/** The deploy hook answers quickly; the hook pipeline's own limit is HOOK_TIMEOUT_MS. */
const REQUEST_TIMEOUT_MS = 8000;
const HOOK_TIMEOUT_MS = 10000;

/**
 * Deployment secrets reach a Worker as bindings on `env` (`cloudflare:workers`)
 * and, with `nodejs_compat` on a compatibility date of 2025-04-01 or later, on
 * `process.env` too. Read at call time, never at module load: the value is not
 * available while Astro evaluates its config, and must not be inlined at build.
 */
async function readSecret(name: string): Promise<string | undefined> {
	let value: unknown;
	try {
		const { env } = await import("cloudflare:workers");
		// Secrets are not in the generated `Env` type; read the binding untyped.
		value = (env as unknown as Record<string, unknown> | undefined)?.[name];
	} catch {
		// Not running on workerd.
	}
	if (typeof value !== "string" || value.trim() === "") {
		value = typeof process !== "undefined" ? process.env?.[name] : undefined;
	}
	if (typeof value !== "string") return undefined;
	const text = value.trim();
	return text === "" ? undefined : text;
}

async function triggerRebuild(reason: string, ctx: PluginContext): Promise<void> {
	const url = await readSecret("DEPLOY_HOOK_URL");
	if (!url) return; // Not configured: silent no-op.

	let target: URL;
	try {
		target = new URL(url);
	} catch {
		ctx.log.warn("DEPLOY_HOOK_URL is not a valid URL; rebuild not triggered");
		return;
	}
	if (target.protocol !== "https:" && target.protocol !== "http:") {
		ctx.log.warn("DEPLOY_HOOK_URL must be an http(s) URL; rebuild not triggered");
		return;
	}

	try {
		// The hook URL and token are credentials, so neither is ever logged.
		const token = await readSecret("DEPLOY_HOOK_TOKEN");
		const response = await fetch(target, {
			method: "POST",
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
			...(token
				? {
						headers: {
							Authorization: `Bearer ${token}`,
							Accept: "application/vnd.github+json",
							"Content-Type": "application/json",
							"User-Agent": "emdash-deploy-hook",
						},
						body: JSON.stringify({ event_type: "cms-publish" }),
					}
				: {}),
		});
		if (response.ok) {
			ctx.log.info("Rebuild triggered", { reason, status: response.status });
		} else {
			ctx.log.warn("Deploy hook answered with an error", { reason, status: response.status });
		}
	} catch (error) {
		ctx.log.warn("Deploy hook request failed", {
			reason,
			error: error instanceof Error ? error.message : String(error),
		});
	}
}

export function createPlugin() {
	return definePlugin({
		id: DEPLOY_HOOK_PLUGIN_ID,
		displayName: "Rebuild hook",
		description:
			"Rebuilds the public site (POST to DEPLOY_HOOK_URL) after content is published, unpublished or deleted.",
		version: DEPLOY_HOOK_PLUGIN_VERSION,
		// The content:after* hooks are skipped without content:read.
		capabilities: ["content:read"],
		hooks: {
			"content:afterPublish": {
				timeout: HOOK_TIMEOUT_MS,
				errorPolicy: "continue",
				handler: async (event, ctx) => {
					await triggerRebuild(`publish ${event.collection}`, ctx);
				},
			},
			"content:afterUnpublish": {
				timeout: HOOK_TIMEOUT_MS,
				errorPolicy: "continue",
				handler: async (event, ctx) => {
					await triggerRebuild(`unpublish ${event.collection}`, ctx);
				},
			},
			"content:afterDelete": {
				timeout: HOOK_TIMEOUT_MS,
				errorPolicy: "continue",
				handler: async (event, ctx) => {
					await triggerRebuild(`delete ${event.collection}`, ctx);
				},
			},
		},
	});
}

export default createPlugin;
