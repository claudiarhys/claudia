#!/usr/bin/env node
/**
 * Import content/content.json into EmDash over its REST API.
 *
 *   EMDASH_URL=http://localhost:4321 EMDASH_TOKEN=ec_pat_... node import-to-emdash.mjs
 *   node --env-file=../cms/.env.migration import-to-emdash.mjs        (local dev)
 *
 * What it does
 *   1. Uploads every image referenced by content.json (source-assets/web-ready)
 *      and every reel video that exists (source-assets/video) to the media
 *      library, with alt text. Missing videos are skipped and reported.
 *   2. Creates or updates every entry (matched by collection + slug) and
 *      publishes it.
 *
 * Idempotent: media is matched by content hash, entries by slug; an entry whose
 * stored data already equals content.json is neither rewritten nor republished.
 *
 * Options
 *   --dry-run            show what would change, write nothing
 *   --content <file>     default ../content/content.json
 *   --images <dir>       default ../source-assets/web-ready
 *   --videos <dir>       default ../source-assets/video
 *   --only <a,b>         limit to these collections
 *   --override-lock      write even if an editor has the entry open in the admin
 *
 * The token needs the scopes content:read, content:write, media:read and
 * media:write, and its user must be allowed to publish (Editor or Admin).
 * Plain Node 22+, no dependencies.
 */
import { createHash } from "node:crypto";
import { openAsBlob } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

const MIME_BY_EXT = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".avif": "image/avif",
	".mp4": "video/mp4",
	".webm": "video/webm",
	".mov": "video/quicktime",
};

// ---------------------------------------------------------------------------
// CLI / env
// ---------------------------------------------------------------------------

function parseArgs(argv) {
	const args = {
		dryRun: false,
		overrideLock: false,
		content: path.resolve(HERE, "../content/content.json"),
		images: path.resolve(HERE, "../source-assets/web-ready"),
		videos: path.resolve(HERE, "../source-assets/video"),
		only: null,
	};
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		const value = () => {
			const next = argv[++i];
			if (next === undefined) fail(`Missing value for ${arg}`);
			return next;
		};
		if (arg === "--dry-run") args.dryRun = true;
		else if (arg === "--override-lock") args.overrideLock = true;
		else if (arg === "--content") args.content = path.resolve(value());
		else if (arg === "--images") args.images = path.resolve(value());
		else if (arg === "--videos") args.videos = path.resolve(value());
		else if (arg === "--only") args.only = new Set(value().split(",").map((s) => s.trim()));
		else if (arg === "--help" || arg === "-h") {
			console.log(
				"Usage: EMDASH_URL=... EMDASH_TOKEN=... node import-to-emdash.mjs " +
					"[--dry-run] [--content file] [--images dir] [--videos dir] [--only a,b] [--override-lock]",
			);
			process.exit(0);
		} else fail(`Unknown argument: ${arg}`);
	}
	return args;
}

function fail(message) {
	console.error(`error: ${message}`);
	process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
const BASE_URL = (process.env.EMDASH_URL ?? "").trim().replace(/\/+$/, "");
const TOKEN = (process.env.EMDASH_TOKEN ?? "").trim();
if (!BASE_URL) fail("EMDASH_URL is not set (e.g. http://localhost:4321)");
if (!TOKEN) fail("EMDASH_TOKEN is not set (an ec_pat_... API token)");

// ---------------------------------------------------------------------------
// REST client
// ---------------------------------------------------------------------------

class ApiError extends Error {
	constructor(method, pathname, status, body) {
		const error = body && typeof body === "object" ? body.error : undefined;
		const detail = error
			? `${error.code}: ${error.message}${error.details ? ` ${JSON.stringify(error.details)}` : ""}`
			: typeof body === "string"
				? body.slice(0, 300)
				: "";
		super(`${method} ${pathname} -> HTTP ${status}${detail ? ` ${detail}` : ""}`);
		this.status = status;
		this.code = error?.code;
	}
}

const RETRY_DELAYS = [3, 10, 20, 40, 60]; // seconds

async function api(method, pathname, { json, form, query } = {}) {
	const url = new URL(`${BASE_URL}/_emdash/api${pathname}`);
	for (const [key, value] of Object.entries(query ?? {})) {
		if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
	}
	const headers = { Authorization: `Bearer ${TOKEN}`, Accept: "application/json" };
	let body;
	if (json !== undefined) {
		headers["Content-Type"] = "application/json";
		body = JSON.stringify(json);
	} else if (form) {
		body = form; // fetch sets the multipart boundary
	}
	// A Worker on the free plan answers 503 (empty body) for a while when requests come in too
	// fast, so back off and try again instead of failing the entry.
	let response;
	let text;
	for (let attempt = 0; ; attempt++) {
		try {
			response = await fetch(url, { method, headers, body });
		} catch (error) {
			throw new Error(`${method} ${pathname} failed: ${error.cause?.message ?? error.message}`);
		}
		text = await response.text();
		if (![429, 502, 503, 504].includes(response.status) || attempt >= RETRY_DELAYS.length) break;
		const wait = Math.max(RETRY_DELAYS[attempt], Number(response.headers.get("retry-after")) || 0);
		console.log(`  (${method} ${pathname} -> HTTP ${response.status}, retrying in ${wait}s)`);
		await new Promise((resolve) => setTimeout(resolve, wait * 1000));
	}
	let parsed;
	try {
		parsed = text ? JSON.parse(text) : undefined;
	} catch {
		parsed = text;
	}
	if (!response.ok || (parsed && typeof parsed === "object" && parsed.success === false)) {
		throw new ApiError(method, pathname, response.status, parsed);
	}
	return { status: response.status, data: parsed?.data };
}

async function listAll(pathname, query = {}) {
	const items = [];
	let cursor;
	do {
		const { data } = await api("GET", pathname, { query: { ...query, limit: 100, cursor } });
		items.push(...(data?.items ?? []));
		cursor = data?.nextCursor;
	} while (cursor);
	return items;
}

// ---------------------------------------------------------------------------
// content.json conventions
// ---------------------------------------------------------------------------

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

/** `{file, width, height, alt}` */
const isImageRef = (value) =>
	isRecord(value) && typeof value.file === "string" && !("duration" in value);

/** `{file, width, height, duration}` */
const isVideoRef = (value) =>
	isRecord(value) && typeof value.file === "string" && "duration" in value;

/** Walk a value, calling `visit` for every image / video reference in it. */
function walkRefs(value, visit) {
	if (Array.isArray(value)) {
		for (const item of value) walkRefs(item, visit);
	} else if (isImageRef(value)) {
		visit("image", value);
	} else if (isVideoRef(value)) {
		visit("video", value);
	} else if (isRecord(value)) {
		for (const item of Object.values(value)) walkRefs(item, visit);
	}
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

const summary = {
	media: {
		uploaded: 0,
		reused: 0,
		altUpdated: 0,
		missing: [],
		failed: [],
		dimensionMismatch: [],
		superseded: [],
	},
	entries: {}, // collection -> { created, updated, unchanged, published, failed: [] }
};

/** file name -> media item (as returned by the API) */
const mediaByFile = new Map();

async function sha1(filePath) {
	return createHash("sha1")
		.update(await readFile(filePath))
		.digest("hex");
}

async function fileExists(filePath) {
	try {
		return (await stat(filePath)).isFile();
	} catch {
		return false;
	}
}

/**
 * Files are matched by content hash, never by name: a source file whose bytes
 * changed is uploaded as a new library item and the entries are pointed at it.
 * The item it replaces stays in the library (nothing is deleted here) and is
 * listed in the summary.
 */
async function syncMedia(refs) {
	const existing = await listAll("/media");
	const byHash = new Map();
	for (const item of existing) if (item.contentHash) byHash.set(item.contentHash, item);

	for (const ref of refs.values()) {
		const dir = ref.kind === "video" ? args.videos : args.images;
		const filePath = path.join(dir, ref.file);
		if (!(await fileExists(filePath))) {
			summary.media.missing.push({ file: ref.file, kind: ref.kind });
			continue;
		}
		const mimeType = MIME_BY_EXT[path.extname(ref.file).toLowerCase()];
		if (!mimeType) {
			summary.media.failed.push({ file: ref.file, error: "unknown file extension" });
			continue;
		}
		try {
			let item = byHash.get(`sha1:${await sha1(filePath)}`);
			if (item) {
				summary.media.reused++;
			} else if (args.dryRun) {
				summary.media.uploaded++;
				console.log(`  would upload ${ref.file}`);
				continue;
			} else {
				const form = new FormData();
				form.set("file", await openAsBlob(filePath, { type: mimeType }), ref.file);
				if (ref.alt) form.set("alt", ref.alt);
				// No width/height: EmDash measures the image itself, which lets the
				// summary flag a content.json size that does not match the file.
				const { data } = await api("POST", "/media", { form });
				item = data.item;
				if (data.deduplicated) summary.media.reused++;
				else {
					summary.media.uploaded++;
					console.log(`  uploaded ${ref.file}`);
				}
			}
			// Keep the library's alt text in step with content.json.
			if (ref.alt && item.alt !== ref.alt) {
				if (args.dryRun) console.log(`  would set alt text on ${ref.file}`);
				else {
					await api("PUT", `/media/${item.id}`, { json: { alt: ref.alt } });
					item = { ...item, alt: ref.alt };
				}
				summary.media.altUpdated++;
			}
			if (
				ref.kind === "image" &&
				item.width &&
				item.height &&
				(item.width !== ref.width || item.height !== ref.height)
			) {
				summary.media.dimensionMismatch.push(
					`${ref.file}: content.json ${ref.width}x${ref.height}, file ${item.width}x${item.height}`,
				);
			}
			mediaByFile.set(ref.file, item);
		} catch (error) {
			summary.media.failed.push({ file: ref.file, error: error.message });
		}
	}

	// Older library items that carry a current file's name but other contents.
	const current = new Set([...mediaByFile.values()].map((item) => item.id));
	for (const item of existing) {
		if (refs.has(item.filename) && mediaByFile.has(item.filename) && !current.has(item.id)) {
			summary.media.superseded.push(`${item.filename} (${item.id})`);
		}
	}
}

/** The value EmDash's admin stores in an `image` field. */
function imageValue(ref) {
	const item = mediaByFile.get(ref.file);
	if (!item) return null;
	return {
		id: item.id,
		provider: "local",
		alt: ref.alt ?? "",
		width: ref.width,
		height: ref.height,
		filename: item.filename,
		mimeType: item.mimeType,
		meta: { storageKey: item.storageKey },
	};
}

/** The value EmDash's admin stores in a `file` field. */
function fileValue(ref) {
	const item = mediaByFile.get(ref.file);
	if (!item) return null;
	return {
		id: item.id,
		provider: "local",
		filename: item.filename,
		mimeType: item.mimeType,
		meta: { storageKey: item.storageKey },
	};
}

// ---------------------------------------------------------------------------
// content.json entry -> EmDash field values
// ---------------------------------------------------------------------------

/** Replace image references anywhere in a value; everything else passes through. */
function convertValue(value) {
	if (Array.isArray(value)) return value.map(convertValue);
	if (isImageRef(value)) return imageValue(value);
	if (isRecord(value)) {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convertValue(v)]));
	}
	return value;
}

/** Collection-specific reshaping (see cms/seed/seed.json for the field list). */
function toEmDashData(collection, source) {
	const data = { ...source };

	if (collection === "reels") {
		// `hls` is migration-only. `video` becomes a file field plus three
		// plain fields, since a file value carries no dimensions or duration.
		delete data.hls;
		const video = data.video;
		delete data.video;
		if (isVideoRef(video)) {
			data.video = fileValue(video);
			data.video_width = video.width ?? null;
			data.video_height = video.height ?? null;
			data.video_duration = video.duration ?? null;
		} else {
			data.video = null;
		}
	}

	if (collection === "page_correspondences" && isRecord(data.ghost)) {
		// A single nested object: flattened into ghost_* fields.
		const { image, x, y, w, z } = data.ghost;
		delete data.ghost;
		Object.assign(data, { ghost_image: image, ghost_x: x, ghost_y: y, ghost_w: w, ghost_z: z });
	}

	const converted = convertValue(data);
	// An empty string is not a valid `url` value; "no link" is stored as null.
	for (const [key, value] of Object.entries(converted)) {
		if ((key === "url" || key.endsWith("_url")) && value === "") converted[key] = null;
	}
	return converted;
}

// ---------------------------------------------------------------------------
// Comparison (is the stored entry already what content.json says?)
// ---------------------------------------------------------------------------

/**
 * True when `stored` holds everything `wanted` asks for. Keys the server adds
 * are ignored; null and undefined are the same; a stored 0/1 matches a boolean
 * (boolean columns read back as integers).
 */
function matches(wanted, stored) {
	if (wanted === null || wanted === undefined) return stored === null || stored === undefined;
	if (typeof wanted === "boolean") return stored === wanted || stored === Number(wanted);
	if (Array.isArray(wanted)) {
		return (
			Array.isArray(stored) &&
			stored.length === wanted.length &&
			wanted.every((item, index) => matches(item, stored[index]))
		);
	}
	if (isRecord(wanted)) {
		return isRecord(stored) && Object.keys(wanted).every((key) => matches(wanted[key], stored[key]));
	}
	return wanted === stored;
}

// ---------------------------------------------------------------------------
// Entries
// ---------------------------------------------------------------------------

async function syncCollection(collection, entries) {
	const stats = { created: 0, updated: 0, unchanged: 0, published: 0, failed: [] };
	summary.entries[collection] = stats;

	let existing;
	try {
		existing = await listAll(`/content/${collection}`, { status: "all" });
	} catch (error) {
		stats.failed.push({ slug: "*", error: error.message });
		return;
	}
	const bySlug = new Map(existing.map((item) => [item.slug, item]));

	for (const entry of entries) {
		const { slug } = entry;
		try {
			const data = toEmDashData(collection, entry.data);
			let item = bySlug.get(slug);
			let rev;
			let wrote = false;

			if (!item) {
				if (args.dryRun) {
					console.log(`  would create and publish ${collection}/${slug}`);
					stats.created++;
					stats.published++;
					continue;
				}
				const created = await api("POST", `/content/${collection}`, { json: { slug, data } });
				item = created.data.item;
				rev = created.data._rev;
				wrote = true;
				stats.created++;
			} else if (!matches(data, item.data)) {
				// The list returns the live (published) values of a published entry,
				// so this compares content.json with what the site currently shows.
				if (args.dryRun) {
					console.log(`  would update and publish ${collection}/${slug}`);
					stats.updated++;
					stats.published++;
					continue;
				}
				// Read the entry for its current revision token, then save.
				const current = await api("GET", `/content/${collection}/${item.id}`);
				const updated = await api("PUT", `/content/${collection}/${item.id}`, {
					json: {
						data,
						...(current.data._rev ? { _rev: current.data._rev } : {}),
						...(args.overrideLock ? { overrideLock: true } : {}),
					},
				});
				item = updated.data.item;
				rev = updated.data._rev;
				wrote = true;
				stats.updated++;
			} else {
				stats.unchanged++;
			}

			// Publish what this run wrote, and anything that is not live yet. An
			// entry that is already live with the right values is left alone, so
			// an editor's unpublished draft on top of it is neither published nor
			// discarded.
			if (wrote || item.status !== "published") {
				if (args.dryRun) {
					console.log(`  would publish ${collection}/${slug}`);
				} else {
					await api("POST", `/content/${collection}/${item.id}/publish`, {
						json: {
							...(rev ? { _rev: rev } : {}),
							...(args.overrideLock ? { overrideLock: true } : {}),
						},
					});
				}
				stats.published++;
			}
		} catch (error) {
			stats.failed.push({ slug, error: error.message });
		}
	}
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
	const source = JSON.parse(await readFile(args.content, "utf8"));
	const collections = Object.entries(source.collections ?? {}).filter(
		([name]) => !args.only || args.only.has(name),
	);
	if (collections.length === 0) fail("No collections to import");

	console.log(`EmDash:  ${BASE_URL}${args.dryRun ? "  (dry run - nothing is written)" : ""}`);
	console.log(`Content: ${args.content}`);

	// Fail early, with a readable message, on a bad URL or token.
	try {
		await api("GET", "/schema/collections");
	} catch (error) {
		if (error.status === 403) {
			// A token without schema:read is fine; it only needs content + media scopes.
		} else if (error.status === 401) {
			fail(`EmDash rejected the token (${error.message})`);
		} else {
			fail(`Cannot reach the EmDash API: ${error.message}`);
		}
	}

	// 1. Media
	const refs = new Map(); // file -> { kind, file, alt, width, height }
	for (const [, entries] of collections) {
		for (const entry of entries) {
			walkRefs(entry.data, (kind, ref) => {
				const known = refs.get(ref.file);
				// The first non-empty alt text for a file becomes its library alt.
				if (!known) refs.set(ref.file, { kind, ...ref });
				else if (!known.alt && ref.alt) known.alt = ref.alt;
			});
		}
	}
	console.log(`\nMedia: ${refs.size} files referenced`);
	await syncMedia(refs);

	// 2. Entries
	console.log("\nEntries:");
	for (const [collection, entries] of collections) {
		await syncCollection(collection, entries);
		const s = summary.entries[collection];
		console.log(
			`  ${collection.padEnd(22)} ${String(entries.length).padStart(2)} in file | ` +
				`created ${s.created}, updated ${s.updated}, unchanged ${s.unchanged}, ` +
				`published ${s.published}, failed ${s.failed.length}`,
		);
	}

	// 3. Summary
	const m = summary.media;
	const missingImages = m.missing.filter((x) => x.kind === "image");
	const missingVideos = m.missing.filter((x) => x.kind === "video");
	const totals = Object.values(summary.entries).reduce(
		(acc, s) => ({
			created: acc.created + s.created,
			updated: acc.updated + s.updated,
			unchanged: acc.unchanged + s.unchanged,
			published: acc.published + s.published,
			failed: acc.failed + s.failed.length,
		}),
		{ created: 0, updated: 0, unchanged: 0, published: 0, failed: 0 },
	);

	console.log("\nSummary");
	console.log(
		`  media:   ${m.uploaded} uploaded, ${m.reused} already in library, ` +
			`${m.altUpdated} alt text updated, ${m.failed.length} failed`,
	);
	if (missingVideos.length > 0) {
		console.log(
			`           ${missingVideos.length} video(s) not found in ${args.videos} - skipped, ` +
				`their reels are imported without a video: ${missingVideos.map((x) => x.file).join(", ")}`,
		);
	}
	if (missingImages.length > 0) {
		console.log(
			`           ${missingImages.length} IMAGE(S) NOT FOUND in ${args.images}: ` +
				missingImages.map((x) => x.file).join(", "),
		);
	}
	for (const line of m.dimensionMismatch) console.log(`           size differs - ${line}`);
	if (m.superseded.length > 0) {
		console.log(
			`           ${m.superseded.length} older library item(s) share a name with a current file but hold ` +
				`different contents (replaced by a newer upload, not deleted): ${m.superseded.join(", ")}`,
		);
	}
	for (const f of m.failed) console.log(`           FAILED ${f.file}: ${f.error}`);
	console.log(
		`  entries: ${totals.created} created, ${totals.updated} updated, ` +
			`${totals.unchanged} unchanged, ${totals.published} published, ${totals.failed} failed`,
	);
	for (const [collection, s] of Object.entries(summary.entries)) {
		for (const f of s.failed) console.log(`           FAILED ${collection}/${f.slug}: ${f.error}`);
	}

	const problems = m.failed.length + missingImages.length + totals.failed;
	if (problems > 0) {
		console.log(`\n${problems} problem(s) - see above.`);
		process.exitCode = 1;
	} else {
		console.log("\nDone.");
	}
}

main().catch((error) => {
	console.error(`error: ${error.message}`);
	process.exit(1);
});
