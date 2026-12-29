import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");

const REQUIRED_FILES = [
  "index.html",
  "en/index.html",
  "es/index.html",
  "403.html",
  "404.html",
  "50x.html",
  "favicon.svg",
];
const CONTENT_ROUTES = [
  "en/index.html",
  "es/index.html",
  "403.html",
  "404.html",
  "50x.html",
];
const ERROR_PAGES = ["403.html", "404.html", "50x.html"];
const FORBIDDEN_SERVER_PATHS = ["_server_islands", "_actions", "server"];

function walkFiles(dir, extension) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, extension));
    } else if (!extension || entry.name.endsWith(extension)) {
      results.push(fullPath);
    }
  }
  return results;
}

function resolvesInDist(rawPath) {
  const cleanPath = rawPath.split("#")[0].split("?")[0];
  if (!cleanPath || cleanPath === "/") {
    return fs.existsSync(path.join(DIST_DIR, "index.html"));
  }

  let decoded;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {
    decoded = cleanPath;
  }

  const relative = decoded.replace(/^\/+/, "");
  const candidate = path.resolve(DIST_DIR, relative);

  if (!candidate.startsWith(DIST_DIR + path.sep) && candidate !== DIST_DIR) {
    return false;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return true;
  }
  if (fs.existsSync(path.join(candidate, "index.html"))) {
    return true;
  }
  if (fs.existsSync(`${candidate}.html`)) {
    return true;
  }
  return false;
}

const errors = [];

if (!fs.existsSync(DIST_DIR) || !fs.statSync(DIST_DIR).isDirectory()) {
  console.error(
    "Health check failed: dist/ directory not found. Run `npm run build` first.",
  );
  process.exit(1);
}

for (const rel of REQUIRED_FILES) {
  const fullPath = path.join(DIST_DIR, rel);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required static file: dist/${rel}`);
  } else if (fs.statSync(fullPath).size === 0) {
    errors.push(`Required static file is empty: dist/${rel}`);
  }
}

for (const rel of FORBIDDEN_SERVER_PATHS) {
  const fullPath = path.join(DIST_DIR, rel);
  if (fs.existsSync(fullPath)) {
    errors.push(`Forbidden server runtime artifact found: dist/${rel}`);
  }
}

const htmlFiles = walkFiles(DIST_DIR, ".html");
let verifiedRefs = 0;

for (const file of htmlFiles) {
  const relFile = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, "utf8");

  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) {
    errors.push(`Missing <html lang="..."> in dist/${relFile}`);
  }

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!titleMatch || titleMatch[1].trim().length === 0) {
    errors.push(`Missing or empty <title> in dist/${relFile}`);
  }

  const normalizedRel = relFile.replace(/\\/g, "/");
  if (CONTENT_ROUTES.includes(normalizedRel)) {
    if (!/<meta\b[^>]*\bname=["']description["'][^>]*>/i.test(html)) {
      errors.push(`Missing <meta name="description"> in dist/${relFile}`);
    }
  }

  if (ERROR_PAGES.includes(normalizedRel)) {
    if (/<script\b/i.test(html)) {
      errors.push(`Error page dist/${relFile} must not include <script> tags.`);
    }
    if (/<astro-island\b/i.test(html)) {
      errors.push(`Error page dist/${relFile} must not include Astro islands.`);
    }
    if (/<meta\b[^>]*\bname=["']generator["']/i.test(html)) {
      errors.push(
        `Error page dist/${relFile} must not expose <meta name="generator">.`,
      );
    }
    if (/\/api\/|localhost:8080/i.test(html)) {
      errors.push(
        `Error page dist/${relFile} must not reference backend API URLs or paths.`,
      );
    }
  }

  if (ERROR_PAGES.includes(normalizedRel)) {
    if (/<script\b/i.test(html)) {
      errors.push(`Error page dist/${relFile} must not include <script> tags.`);
    }
    if (/<astro-island\b/i.test(html)) {
      errors.push(`Error page dist/${relFile} must not include Astro islands.`);
    }
    if (/<meta\b[^>]*\bname=["']generator["']/i.test(html)) {
      errors.push(
        `Error page dist/${relFile} must not expose <meta name="generator">.`,
      );
    }
    if (/\/api\/|localhost:8080/i.test(html)) {
      errors.push(
        `Error page dist/${relFile} must not reference backend API URLs or paths.`,
      );
    }
  }

  const anchorRegex = /<a\b[^>]*>/gi;
  let anchorMatch;
  while ((anchorMatch = anchorRegex.exec(html)) !== null) {
    const tag = anchorMatch[0];
    if (/\btarget=["']_blank["']/i.test(tag)) {
      const relMatch = tag.match(/\brel=["']([^"']*)["']/i);
      const relTokens = relMatch
        ? relMatch[1].toLowerCase().split(/\s+/).filter(Boolean)
        : [];
      if (
        !relTokens.includes("noopener") ||
        !relTokens.includes("noreferrer")
      ) {
        errors.push(
          `External target="_blank" link missing rel="noopener noreferrer" in dist/${relFile}: ${tag}`,
        );
      }
    }
  }

  const attrRegex = /\b(?:href|src)=["'](\/[^"']*)["']/gi;
  let attrMatch;
  while ((attrMatch = attrRegex.exec(html)) !== null) {
    const ref = attrMatch[1];
    if (ref.startsWith("//")) continue;
    verifiedRefs += 1;
    if (!resolvesInDist(ref)) {
      errors.push(`Unresolved internal path "${ref}" in dist/${relFile}`);
    }
  }
}

const cssFiles = walkFiles(path.join(DIST_DIR, "_astro"), ".css");
for (const file of cssFiles) {
  const relFile = path.relative(DIST_DIR, file);
  const css = fs.readFileSync(file, "utf8");
  if (/font-display\s*:\s*swap\b/i.test(css)) {
    errors.push(
      `Found forbidden "font-display: swap" in dist/${relFile} (use "font-display: block" in src/styles/fonts.css).`,
    );
  }
}

if (errors.length > 0) {
  console.error(`Health check failed with ${errors.length} issue(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Health check passed: ${htmlFiles.length} HTML routes, ${verifiedRefs} internal links/assets verified, ${cssFiles.length} CSS bundle(s) checked.`,
);
