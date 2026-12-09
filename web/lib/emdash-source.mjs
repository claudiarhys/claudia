/**
 * Reads the site content from EmDash over REST, at build time.
 *
 *   import { fetchContent } from "./lib/emdash-source.mjs";
 *   const collections = await fetchContent({ url: process.env.EMDASH_URL, token: process.env.EMDASH_TOKEN });
 *
 * Returns the same shape as `collections` in content/content.json:
 *
 *   { site: [{ slug, data }], page_home: [...], projects: [...], ... }
 *
 * with these differences:
 *   - an image is `{ src, width, height, alt }` (src = absolute URL of the original file)
 *   - a reel's `video` is `{ src, width, height, duration }`, or null when no file is uploaded
 *   - a reel has no `hls` (migration-only, never imported)
 *
 * Only published entries are returned, with their published values: an editor's
 * unpublished draft never reaches the build. Each collection is sorted by
 * `data.sort` when its entries have one.
 *
 * The token needs the scopes `content:read` and `schema:read` (both read-only).
 * Media files are public, so no scope is needed to download them.
 *
 * Node 22+ built-ins only (global fetch).
 */

/** The collections of content.json, in its order. */
export const COLLECTIONS = [
	"site",
	"page_home",
	"page_archives",
	"projects",
	"personal_works",
	"page_narratives",
	"writings",
	"reels",
	"page_manifesto",
	"page_correspondences",
	"page_portfolio",
	"portfolio_art",
];

const API = "/_emdash/api";
const PAGE_SIZE = 100;
const ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 30_000;

/** Field types whose empty value is "" in content.json (EmDash stores it as null). */
const STRING_TYPES = new Set(["string", "text", "url", "slug", "select"]);

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------

async function getJson(base, token, pathname, query = {}) {
	const url = new URL(`${base}${API}${pathname}`);
	for (const [key, value] of Object.entries(query)) {
		if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
	}

	let lastError;
	for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
		if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 500 * (attempt - 1)));
		let response;
		try {
			response = await fetch(url, {
				headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
				signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
			});
		} catch (error) {
			lastError = new Error(
				`EmDash: GET ${url.pathname} failed (${error.cause?.message ?? error.message})`,
			);
			continue; // network error or timeout: retry
		}

		const text = await response.text();
		let body;
		try {
			body = text ? JSON.parse(text) : undefined;
		} catch {
			body = undefined;
		}

		if (response.ok && body?.success === true) return body.data;

		const detail = body?.error ? `${body.error.code}: ${body.error.message}` : text.slice(0, 200);
		lastError = new Error(`EmDash: GET ${url.pathname} -> HTTP ${response.status} ${detail}`);
		// Retry only what may pass next time.
		if (response.status !== 429 && response.status < 500) break;
	}
	throw lastError;
}

async function listPublished(base, token, collection) {
	const items = [];
	let cursor;
	do {
		const data = await getJson(base, token, `/content/${collection}`, {
			status: "published",
			limit: PAGE_SIZE,
			cursor,
		});
		items.push(...(data.items ?? []));
		cursor = data.nextCursor;
	} while (cursor);
	return items;
}

async function getFields(base, token, collection) {
	const data = await getJson(base, token, `/schema/collections/${collection}`, {
		includeFields: "true",
	});
	const fields = data?.item?.fields;
	if (!Array.isArray(fields)) {
		throw new Error(`EmDash: no field list for collection "${collection}"`);
	}
	return [...fields].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

// ---------------------------------------------------------------------------
// Value conversion
// ---------------------------------------------------------------------------

/** Absolute URL of a stored media value's original file, or null. */
function mediaUrl(base, value) {
	if (!isRecord(value)) return null;
	const direct = typeof value.src === "string" && value.src ? value.src : value.url;
	if (typeof direct === "string" && direct) return new URL(direct, `${base}/`).href;
	const storageKey = value.meta?.storageKey;
	if (typeof storageKey === "string" && storageKey) {
		return `${base}${API}/media/file/${encodeURIComponent(storageKey)}`;
	}
	return null;
}

function toImage(base, value) {
	const src = mediaUrl(base, value);
	if (!src) return null;
	return {
		src,
		width: value.width ?? null,
		height: value.height ?? null,
		alt: typeof value.alt === "string" ? value.alt : "",
	};
}

/**
 * One stored value -> its content.json form, by field type. `field` is a
 * collection field or a repeater sub-field (`{ slug, type, validation? }`).
 */
function convert(base, field, value) {
	const missing = value === null || value === undefined;
	switch (field.type) {
		case "image":
			return toImage(base, value);
		case "file":
			return mediaUrl(base, value);
		case "boolean":
			// Boolean columns read back as 0/1.
			return missing ? false : value === true || value === 1;
		case "portableText":
			return Array.isArray(value) ? value : []; // unchanged
		case "repeater": {
			if (!Array.isArray(value)) return [];
			const subFields = field.validation?.subFields ?? [];
			return value.map((row) => {
				if (!isRecord(row)) return row;
				const out = {};
				for (const subField of subFields) {
					out[subField.slug] = convert(base, subField, row[subField.slug]);
				}
				// Keep anything the schema does not describe.
				for (const [key, rest] of Object.entries(row)) if (!(key in out)) out[key] = rest;
				return out;
			});
		}
		default:
			if (missing) return STRING_TYPES.has(field.type) ? "" : null;
			return value;
	}
}

/** Reshapes that undo how the CMS schema flattens two nested objects. */
function reshape(collection, data) {
	if (collection === "reels") {
		// File field + three plain fields -> `video: { src, width, height, duration } | null`.
		const out = {};
		for (const [key, value] of Object.entries(data)) {
			if (key === "video") {
				out.video = value
					? {
							src: value,
							width: data.video_width,
							height: data.video_height,
							duration: data.video_duration,
						}
					: null;
			} else if (!key.startsWith("video_")) {
				out[key] = value;
			}
		}
		return out;
	}

	if (collection === "page_correspondences") {
		// ghost_image, ghost_x, ghost_y, ghost_w, ghost_z -> `ghost: { image, x, y, w, z }`.
		const out = {};
		for (const [key, value] of Object.entries(data)) {
			if (key === "ghost_image") {
				out.ghost = {
					image: value,
					x: data.ghost_x,
					y: data.ghost_y,
					w: data.ghost_w,
					z: data.ghost_z,
				};
			} else if (!key.startsWith("ghost_")) {
				out[key] = value;
			}
		}
		return out;
	}

	return data;
}

function toEntry(base, collection, fields, item) {
	// A list returns published values; `liveData` only appears on a single-entry
	// read by an editor, where `data` carries the pending draft instead.
	const stored = isRecord(item.liveData) ? item.liveData : (item.data ?? {});
	const data = {};
	for (const field of fields) data[field.slug] = convert(base, field, stored[field.slug]);
	return { slug: item.slug, data: reshape(collection, data) };
}

function bySort(a, b) {
	const x = a.entry.data.sort;
	const y = b.entry.data.sort;
	const hasX = typeof x === "number";
	const hasY = typeof y === "number";
	if (hasX && hasY && x !== y) return x - y;
	if (hasX !== hasY) return hasX ? -1 : 1; // entries without a sort go last
	return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * @param {{ url: string, token: string }} options  EmDash origin (e.g. https://cms.example.com) and an API token.
 * @returns {Promise<Record<string, Array<{ slug: string, data: Record<string, unknown> }>>>}
 */
export async function fetchContent({ url, token } = {}) {
	if (typeof url !== "string" || !url.trim()) throw new Error("fetchContent: `url` is required");
	if (typeof token !== "string" || !token.trim()) {
		throw new Error("fetchContent: `token` is required");
	}
	const base = url.trim().replace(/\/+$/, "");
	const auth = token.trim();

	const results = await Promise.all(
		COLLECTIONS.map(async (collection) => {
			const [fields, items] = await Promise.all([
				getFields(base, auth, collection),
				listPublished(base, auth, collection),
			]);
			const entries = items
				.filter((item) => item.status === "published")
				.map((item) => ({
					createdAt: item.createdAt ?? "",
					entry: toEntry(base, collection, fields, item),
				}))
				.sort(bySort)
				.map(({ entry }) => entry);
			return [collection, entries];
		}),
	);

	return Object.fromEntries(results);
}

export default fetchContent;
