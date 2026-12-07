// Checks the built site in _site. "npm test" builds the site first, then runs this.
//
// 1. Every local href and src must point to a file that exists, with the exact
//    same letter case. macOS ignores case and the web server does not, so the
//    check compares names against directory listings instead of asking the
//    file system whether the path exists.
// 2. A link to "#id" or "page#id" must point to an id that exists.
// 3. Pages must contain no <script> and must not load anything from another host.
// 4. Every page must have its CSS in a <style> tag, and a url() in the CSS that
//    points to this site must point to a file that exists.
// 5. sitemap.xml must exist. Every address in it must be an address of this site
//    and must point to a file that exists, with the same letter case.
// 6. sitemap.xml must list every page that has no <meta name="robots" content="noindex">,
//    each one once, and nothing else.
//
// No dependencies. Exits with code 1 if anything fails.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import site from "../src/_data/site.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "_site");
const LOCAL = "http://local.invalid";
const siteOrigin = new URL(site.url).origin;

if (!fs.existsSync(root)) {
  console.error('No _site folder. Run "npm run build" first.');
  process.exit(1);
}

const listings = new Map();
function entries(dir) {
  if (!listings.has(dir)) {
    let found = null;
    try {
      found = new Map(fs.readdirSync(dir, { withFileTypes: true }).map((e) => [e.name, e]));
    } catch {
      found = null;
    }
    listings.set(dir, found);
  }
  return listings.get(dir);
}

// Returns "file", "dir" or null. Every segment must match a directory entry exactly.
function kindOf(segments) {
  let dir = root;
  for (let i = 0; i < segments.length; i += 1) {
    const list = entries(dir);
    const entry = list && list.get(segments[i]);
    if (!entry) return null;
    const last = i === segments.length - 1;
    if (last) return entry.isDirectory() ? "dir" : "file";
    if (!entry.isDirectory()) return null;
    dir = path.join(dir, segments[i]);
  }
  return "dir";
}

// Maps a URL path to the file the server would send. Returns its segments, or null.
function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const segments = decoded.split("/").filter(Boolean);
  if (decoded.endsWith("/") || segments.length === 0) {
    const withIndex = [...segments, "index.html"];
    return kindOf(withIndex) === "file" ? withIndex : null;
  }
  const kind = kindOf(segments);
  if (kind === "file") return segments;
  if (kind === "dir") {
    const withIndex = [...segments, "index.html"];
    return kindOf(withIndex) === "file" ? withIndex : null;
  }
  const withHtml = [...segments.slice(0, -1), `${segments.at(-1)}.html`];
  return kindOf(withHtml) === "file" ? withHtml : null;
}

function walk(dir, extension, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, extension, out);
    else if (entry.name.endsWith(extension)) out.push(full);
  }
  return out;
}

const TAG = /<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*\/?>/g;
const ATTR = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/g;
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ENTITIES[name]);
}

function parseTags(html) {
  const tags = [];
  const body = html.replace(/<!--[\s\S]*?-->/g, "");
  for (const match of body.matchAll(TAG)) {
    const attrs = {};
    for (const attr of match[2].matchAll(ATTR)) {
      attrs[attr[1].toLowerCase()] = decodeEntities(attr[2] ?? attr[3] ?? attr[4] ?? "");
    }
    tags.push({ name: match[1].toLowerCase(), attrs });
  }
  return tags;
}

const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const ids = new Set();
    for (const tag of parseTags(fs.readFileSync(file, "utf8"))) {
      if (tag.attrs.id) ids.add(tag.attrs.id);
      if (tag.name === "a" && tag.attrs.name) ids.add(tag.attrs.name);
    }
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

// rel values that make the browser fetch the href while it loads the page.
const FETCHING_RELS = new Set([
  "stylesheet", "icon", "apple-touch-icon", "mask-icon", "manifest",
  "preload", "modulepreload", "prefetch", "preconnect", "dns-prefetch",
]);
const IMAGE_METAS = new Set(["og:image", "og:image:url", "og:image:secure_url", "twitter:image"]);

const problems = [];
let checked = 0;
const pages = walk(root, ".html").sort();
// Full addresses of the pages without noindex. The sitemap must list exactly these.
const indexable = new Set();

for (const file of pages) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const pageUrl = new URL(`/${rel}`, LOCAL);
  const html = fs.readFileSync(file, "utf8");
  const report = (message) => problems.push(`${rel}: ${message}`);

  // ref: the raw attribute value. loads: true when the browser fetches it by itself.
  const check = (ref, what, loads) => {
    const value = ref.trim();
    if (value === "") return report(`${what} is empty`);
    let url;
    try {
      url = new URL(value, pageUrl);
    } catch {
      return report(`${what} "${value}" is not a valid URL`);
    }
    if (url.protocol === "data:") return undefined;
    const local = url.origin === LOCAL || url.origin === siteOrigin;
    if (!local) {
      if (loads) report(`${what} "${value}" loads from another host`);
      return undefined;
    }
    checked += 1;
    const segments = resolveFile(url.pathname);
    if (!segments) return report(`${what} "${value}" has no matching file (names must match letter case)`);
    if (url.hash.length > 1 && segments.at(-1).endsWith(".html")) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!idsOf(path.join(root, ...segments)).has(id)) {
        report(`${what} "${value}" points to an id that does not exist`);
      }
    }
    return undefined;
  };

  let noindex = false;
  for (const { name, attrs } of parseTags(html)) {
    if (name === "script") report("contains a <script> tag");
    if (name === "meta" && (attrs.name || "").toLowerCase() === "robots" && /\bnoindex\b/i.test(attrs.content || "")) {
      noindex = true;
    }
    if (name === "base") report("contains a <base> tag, which this check does not support");

    if (attrs.href !== undefined) {
      const rels = (attrs.rel || "").toLowerCase().split(/\s+/);
      const loads = name === "link" && rels.some((r) => FETCHING_RELS.has(r));
      check(attrs.href, `<${name}> href`, loads);
    }
    for (const key of ["src", "poster", "data"]) {
      if (attrs[key] !== undefined && (key !== "data" || name === "object")) {
        check(attrs[key], `<${name}> ${key}`, true);
      }
    }
    for (const key of ["srcset", "imagesrcset"]) {
      if (attrs[key] === undefined) continue;
      for (const candidate of attrs[key].split(",")) {
        const ref = candidate.trim().split(/\s+/)[0];
        if (ref) check(ref, `<${name}> ${key}`, true);
      }
    }
    if (name === "meta" && IMAGE_METAS.has((attrs.property || attrs.name || "").toLowerCase())) {
      check(attrs.content || "", `<meta> ${attrs.property || attrs.name}`, false);
    }
  }

  // The address of about/index.html is /about/. The address of 404.html is /404.html.
  if (!noindex) {
    const segments = rel.replace(/(^|\/)index\.html$/, "$1").split("/").map(encodeURIComponent);
    indexable.add(new URL(`/${segments.join("/")}`, siteOrigin).href);
  }

  // The CSS of a page is in its <style> tag. A page without it has no styling at all.
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  if (!styles.some((css) => css.trim() !== "")) report("has no CSS: the <style> tag is missing or empty");

  // A url() in the CSS is checked like a src: no other host, and a local file must exist.
  const inlineStyles = [...html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]);
  for (const css of [...styles, ...inlineStyles]) {
    if (/@import/i.test(css)) report("CSS uses @import");
    for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]*))\s*\)/gi)) {
      check(match[1] ?? match[2] ?? match[3], "CSS url()", true);
    }
  }
}

// The sitemap holds full addresses of this site, one in each <loc>.
const sitemap = path.join(root, "sitemap.xml");
let listed = 0;
const inSitemap = new Set();
if (kindOf(["sitemap.xml"]) !== "file") {
  problems.push("sitemap.xml: the file is missing");
} else {
  const xml = fs.readFileSync(sitemap, "utf8");
  for (const match of xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)) {
    const address = decodeEntities(match[1].trim());
    listed += 1;
    let url = null;
    try {
      url = new URL(address);
    } catch {
      url = null;
    }
    if (!url || url.origin !== siteOrigin) {
      problems.push(`sitemap.xml: "${address}" is not an address of this site`);
      continue;
    }
    checked += 1;
    if (!resolveFile(url.pathname)) {
      problems.push(`sitemap.xml: address "${address}" has no matching file (names must match letter case)`);
    } else if (inSitemap.has(url.href)) {
      problems.push(`sitemap.xml: "${address}" is listed more than once`);
    } else if (!indexable.has(url.href)) {
      problems.push(`sitemap.xml: "${address}" must not be listed. It is not the address of a page without noindex`);
    }
    inSitemap.add(url.href);
  }
  if (listed === 0) problems.push("sitemap.xml: lists no pages");
  for (const address of indexable) {
    if (!inSitemap.has(address)) problems.push(`sitemap.xml: the page "${address}" is not listed`);
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} problem(s) in _site:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`OK. ${pages.length} page(s), ${listed} sitemap address(es), ${checked} local link(s) checked.`);
