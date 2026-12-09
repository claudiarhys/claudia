// Brings an existing EmDash database's schema up to cms/seed/seed.json through the schema API.
// Additive only: creates missing collections/fields, updates changed labels/options, reorders fields.
// Never deletes a collection or a field. Usage: node apply-schema.mjs <seed.json> [--dry-run]
import { readFileSync } from "node:fs";

const base = (process.env.EMDASH_URL ?? "").replace(/\/+$/, "");
const token = process.env.EMDASH_TOKEN ?? "";
if (!base || !token) throw new Error("EMDASH_URL and EMDASH_TOKEN are required");
const dry = process.argv.includes("--dry-run");
const seed = JSON.parse(readFileSync(process.argv[2], "utf8"));

async function api(method, pathname, body) {
	const response = await fetch(`${base}/_emdash/api${pathname}`, {
		method,
		headers: {
			Authorization: `Bearer ${token}`,
			Accept: "application/json",
			...(body ? { "Content-Type": "application/json" } : {}),
		},
		body: body ? JSON.stringify(body) : undefined,
	});
	const text = await response.text();
	let json;
	try { json = JSON.parse(text); } catch { /* not JSON */ }
	if (!response.ok || json?.success !== true) {
		throw new Error(`${method} ${pathname} -> HTTP ${response.status} ${json?.error ? JSON.stringify(json.error) : text.slice(0, 300)}`);
	}
	return json.data;
}
const write = async (label, method, pathname, body) => {
	console.log(`${dry ? "[dry-run] " : ""}${label}`);
	if (!dry) return api(method, pathname, body);
};

const norm = (v) => JSON.stringify(v ?? null, (k, val) => (val && typeof val === "object" && !Array.isArray(val) ? Object.fromEntries(Object.entries(val).sort()) : val));
const COLLECTION_PROPS = ["label", "labelSingular", "description", "admin", "supports", "sortOrder", "group", "titleField"];
const FIELD_PROPS = ["label", "type", "required", "validation", "options", "defaultValue", "searchable", "indexed"];
const FIELD_DEFAULTS = { required: false, searchable: false, indexed: false };
const fieldBody = (f, sortOrder) => {
	const body = { slug: f.slug, label: f.label, type: f.type, sortOrder };
	for (const k of ["required", "unique", "defaultValue", "validation", "widget", "options", "searchable", "indexed"]) if (f[k] !== undefined) body[k] = f[k];
	return body;
};

const counts = { collectionsCreated: 0, collectionsUpdated: 0, fieldsCreated: 0, fieldsUpdated: 0, reordered: 0 };
const live = new Map((await api("GET", "/schema/collections")).items.map((c) => [c.slug, c]));

for (const c of seed.collections) {
	let liveFields = [];
	if (!live.has(c.slug)) {
		const body = { slug: c.slug, label: c.label, source: "seed" };
		for (const k of ["labelSingular", "description", "icon", "admin", "supports", "sortOrder", "group"]) if (c[k] !== undefined) body[k] = c[k];
		await write(`create collection ${c.slug}`, "POST", "/schema/collections", body);
		counts.collectionsCreated++;
	} else {
		liveFields = (await api("GET", `/schema/collections/${c.slug}?includeFields=true`)).item.fields.sort((a, b) => a.sortOrder - b.sortOrder);
	}

	const bySlug = new Map(liveFields.map((f) => [f.slug, f]));
	for (const [index, f] of c.fields.entries()) {
		const existing = bySlug.get(f.slug);
		if (!existing) {
			await write(`  add field ${c.slug}.${f.slug} (${f.type})`, "POST", `/schema/collections/${c.slug}/fields`, fieldBody(f, index));
			counts.fieldsCreated++;
			continue;
		}
		const changed = FIELD_PROPS.filter((k) => norm(f[k] ?? FIELD_DEFAULTS[k]) !== norm(existing[k] ?? FIELD_DEFAULTS[k]));
		if (changed.includes("type")) throw new Error(`${c.slug}.${f.slug}: type differs (seed ${f.type}, live ${existing.type}); not changed automatically`);
		if (changed.length) {
			const body = Object.fromEntries(changed.map((k) => [k, f[k] ?? FIELD_DEFAULTS[k] ?? null]));
			await write(`  update field ${c.slug}.${f.slug}: ${changed.join(", ")}`, "PUT", `/schema/collections/${c.slug}/fields/${f.slug}`, body);
			counts.fieldsUpdated++;
		}
	}
	const extra = liveFields.filter((f) => !c.fields.some((x) => x.slug === f.slug)).map((f) => f.slug);
	if (extra.length) console.log(`  note: ${c.slug} has fields that are not in the seed (left alone): ${extra.join(", ")}`);

	// Field order = seed order, then anything the seed does not know.
	const wanted = [...c.fields.map((f) => f.slug), ...extra];
	if (liveFields.map((f) => f.slug).join() !== wanted.join()) {
		await write(`  reorder fields of ${c.slug}`, "POST", `/schema/collections/${c.slug}/fields/reorder`, { fieldSlugs: wanted });
		counts.reordered++;
	}

	// Collection properties (titleField can only be set once its field exists).
	const current = dry && !live.has(c.slug) ? {} : (await api("GET", `/schema/collections/${c.slug}`)).item;
	const changed = COLLECTION_PROPS.filter((k) => norm(c[k]) !== norm(current[k]));
	if (changed.length) {
		const body = Object.fromEntries(changed.map((k) => [k, c[k] ?? null]));
		await write(`  update collection ${c.slug}: ${changed.join(", ")}`, "PUT", `/schema/collections/${c.slug}`, body);
		if (live.has(c.slug)) counts.collectionsUpdated++;
	}
}
const unknown = [...live.keys()].filter((slug) => !seed.collections.some((c) => c.slug === slug));
if (unknown.length) console.log(`note: collections not in the seed (left alone): ${unknown.join(", ")}`);
console.log(JSON.stringify(counts));
