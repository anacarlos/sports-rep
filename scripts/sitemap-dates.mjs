// Writes lib/sitemap-dates.json: every page Google should list, with the day its content last changed.
// Runs by itself before every build (see "prebuild" in package.json), so there's nothing to update by hand:
//   - a new page, product, event, guide or comparison is added
//   - a removed one is dropped
//   - a page's date moves only when its own content changes, which is what Google asks for
// Commit lib/sitemap-dates.json with your other changes, so the live site knows the dates too.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "lib", "sitemap-dates.json");
const today = new Date().toISOString().slice(0, 10);

async function main() {
  // Lets Node read the site's TypeScript files, which import each other without ".ts".
  registerHooks({
    resolve(spec, ctx, next) {
      const base = spec.startsWith("@/") ? path.join(ROOT, spec.slice(2))
        : spec.startsWith(".") && ctx.parentURL ? path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec) : "";
      return base && existsSync(`${base}.ts`) ? { ...next(pathToFileURL(`${base}.ts`).href, ctx), format: "module-typescript" } : next(spec, ctx);
    },
  });
  const lib = (name) => import(`@/lib/${name}`);
  const [{ products, events, scheduleFor }, guides, { outfits }, { comparisons }, { sportPages }, { HELP }, { plans }, { locations }, legal, { BOOK }] =
    await Promise.all(["catalog", "guides", "outfits", "comparisons", "sportPages", "help", "training", "locations", "legal", "book"].map(lib));

  const pages = {}; // path → everything that decides what the page says
  const names = (list) => list.map((x) => [x.slug, x.name, x.title, x.price, x.date]);
  const pieces = (slugs) => products.filter((p) => slugs.includes(p.slug)).map(({ monthlyUnits, ...p }) => p);

  // Pages made from the site's data. Sales figures are left out: they aren't a real change to the page.
  for (const { monthlyUnits, ...p } of products) pages[`/products/${p.slug}`] = [p, guides.pieceInfo(p.slug)];
  for (const { sold, ...e } of events) pages[`/events/${e.slug}`] = [e, guides.eventInfo(e.slug), scheduleFor(e), guides.prepFor(e), guides.kitFor(e.slug).map((p) => p.slug)];
  for (const o of outfits) pages[`/style-guides/${o.slug}`] = [o, names(pieces(o.pieces.map(([slug]) => slug)))];
  for (const c of comparisons) pages[`/compare/${c.slug}`] = [c, pieces([c.a, c.b])];
  for (const s of sportPages) pages[`/sports/${s.slug}`] = [s, names(products.filter((p) => p.category === s.category || s.also.includes(p.slug))), names(events.filter((e) => s.sports.includes(e.sport)))];

  // Every other public page, found by looking through the app folder.
  const data = {
    "/": names(events), "/volunteer": names(events), "/kit-finder": names(events), "/insights": names(products), "/products": names(products), "/events": names(events), "/book": BOOK, "/help": HELP, "/training": plans,
    "/style-guides": [names(outfits), comparisons.map((c) => c.slug)], "/compare": comparisons.map((c) => [c.slug, c.answer]),
    "/locations": locations.map((l) => [l.city, l.blurb, names(l.events)]),
    ...Object.fromEntries(legal.LEGAL_DOCS.map((d) => [d.path, d])),
  };
  const sources = {};
  (function walk(dir, url) {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      if (f.isDirectory()) {
        if (!f.name.includes("[") && f.name !== "api") walk(path.join(dir, f.name), f.name.startsWith("(") ? url : `${url}/${f.name}`);
      } else if (f.name === "page.tsx") {
        const source = readFileSync(path.join(dir, f.name), "utf8").replace(/\r\n/g, "\n");
        // Skip pages that ask not to be listed, and old addresses that only redirect.
        if (/index:\s*false/.test(source) || /permanentRedirect\(/.test(source)) continue;
        const page = url || "/";
        sources[page] = path.join(dir, f.name);
        pages[page] = [source, data[page]];
      }
    }
  })(path.join(ROOT, "app"), "");

  const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
  const out = {};
  for (const page of Object.keys(pages).sort()) {
    const hash = createHash("sha256").update(JSON.stringify(pages[page])).digest("hex").slice(0, 12);
    out[page] = { updated: old[page]?.hash === hash ? old[page].updated : old[page] ? today : firstDate(sources[page]), hash };
  }
  const text = JSON.stringify(out, null, 2) + "\n";
  const before = existsSync(FILE) ? readFileSync(FILE, "utf8").replace(/\r\n/g, "\n") : "";
  if (text !== before) writeFileSync(FILE, text);
  const changed = Object.keys(out).filter((p) => out[p].hash !== old[p]?.hash);
  const gone = Object.keys(old).filter((p) => !out[p]);
  console.log(`Sitemap: ${Object.keys(out).length} pages, ${changed.length} new or changed, ${gone.length} removed.`);
}

/** For a page seen for the first time: the day its file was last committed, or today if it's brand new. */
function firstDate(file) {
  if (!file) return today;
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { cwd: ROOT, encoding: "utf8" }).trim() || today;
  } catch {
    return today;
  }
}

main().catch((err) => {
  // Never stop the site from building: it carries on with the dates saved last time.
  console.warn("Sitemap: couldn't update the dates, using the saved ones.", err);
});
