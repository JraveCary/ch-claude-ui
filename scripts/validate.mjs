#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_ZIP_BYTES = 64 * 1024 * 1024;
const MAX_ICON_BYTES = 128 * 1024;
const MAX_SCREENSHOT_BYTES = 512 * 1024;
const MAX_SCREENSHOTS_BYTES = 2 * 1024 * 1024;
const ID_RE = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;
const VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const ENTRY_KEYS = ["page", "widget", "web", "desktop", "backend"];
const CATEGORIES = new Set(["appearance", "interface", "workflow", "analytics", "integrations", "tools"]);
const SETTING_TYPES = new Set(["boolean", "select", "string", "number", "textarea"]);
const PAGE_TOKENS = [
  "--cx-page-bg",
  "--cx-page-surface",
  "--cx-page-text",
  "--cx-page-text-muted",
  "--cx-page-border",
  "--cx-page-accent",
  "--cx-page-danger",
  "--cx-page-radius",
];

const args = process.argv.slice(2);
const zipArgIndex = args.indexOf("--zip");
const tagArgIndex = args.indexOf("--tag");
const explicitZip = zipArgIndex >= 0 ? args[zipArgIndex + 1] : null;
const releaseTag = tagArgIndex >= 0 ? args[tagArgIndex + 1] : null;
const errors = [];
const warnings = [];
const passes = [];

function pass(message) {
  passes.push(message);
}

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function safeRelative(rel) {
  return typeof rel === "string"
    && rel.length > 0
    && !rel.includes("\\")
    && !rel.startsWith("/")
    && !rel.split("/").includes("..");
}

function bilingual(value, field, required = true) {
  if (!value || typeof value !== "object") {
    if (required) fail(`${field} must be an object with en and zh-CN.`);
    return;
  }
  for (const key of ["en", "zh-CN"]) {
    if (typeof value[key] !== "string" || !value[key].trim()) {
      fail(`${field}.${key} must be a non-empty string.`);
    }
  }
}

function imageKind(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  return "";
}

function validateImage(rel, maxBytes, label) {
  if (!safeRelative(rel)) {
    fail(`${label} path must be a safe relative POSIX path: ${rel}`);
    return 0;
  }
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    fail(`${label} does not exist: ${rel}`);
    return 0;
  }
  const bytes = fs.statSync(file).size;
  const buffer = fs.readFileSync(file);
  const kind = imageKind(buffer);
  const ext = path.extname(rel).slice(1).toLowerCase();
  const expected = ext === "jpg" ? "jpeg" : ext;
  if (!kind || kind !== expected) {
    fail(`${label} extension/signature mismatch: ${rel} (${ext || "no extension"} vs ${kind || "unknown"})`);
  }
  if (bytes > maxBytes) fail(`${label} exceeds ${maxBytes} bytes: ${rel} is ${bytes} bytes.`);
  return bytes;
}

function scanRuntimeCsp() {
  const runtimeRoots = ["page", "widget", "web", "shared"];
  const files = [];
  for (const root of runtimeRoots) {
    const base = path.join(ROOT, root);
    if (!fs.existsSync(base)) continue;
    const queue = [base];
    while (queue.length) {
      const current = queue.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) queue.push(full);
        else if (entry.isFile() && /\.(?:js|mjs|css|html)$/i.test(entry.name)) files.push(full);
      }
    }
  }
  for (const name of ["desktop.js", "desktop.css"]) {
    const full = path.join(ROOT, name);
    if (fs.existsSync(full)) files.push(full);
  }

  const highRisk = [
    [/\beval\s*\(/, "eval("],
    [/\bnew\s+Function\b/, "new Function"],
    [/\bchild_process\b/, "child_process"],
    [/\brequire\s*\(/, "CommonJS require("],
  ];
  const external = [
    [/@import\s+(?:url\()?\s*["']?https?:\/\//i, "external CSS @import"],
    [/url\(\s*["']?https?:\/\//i, "external CSS url()"],
    [/\b(?:fetch|import)\s*\(\s*["']https?:\/\//i, "external runtime fetch/import"],
    [/<script[^>]+src\s*=\s*["']https?:\/\//i, "external script"],
  ];

  for (const file of files) {
    const rel = path.relative(ROOT, file).replaceAll("\\", "/");
    const source = fs.readFileSync(file, "utf8");
    for (const [pattern, label] of highRisk) {
      if (pattern.test(source)) fail(`CSP risk ${label} in ${rel}.`);
    }
    for (const [pattern, label] of external) {
      if (pattern.test(source)) fail(`CSP risk ${label} in ${rel}.`);
    }
    const rawUrls = source.match(/https?:\/\/[^\s"'`)]+/g) || [];
    for (const url of rawUrls) {
      if (!url.startsWith("http://www.w3.org/")) {
        warn(`Static URL in ${rel}: ${url} (verify it is a comment, not a runtime dependency).`);
      }
    }
  }
  pass(`CSP scan covered ${files.length} runtime files.`);
}

function requireSource(rel, label) {
  if (!safeRelative(rel)) {
    fail(`${label} path is unsafe: ${rel}`);
    return "";
  }
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    fail(`${label} missing: ${rel}`);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

function validatePageLike(name, entry, expectsWidget) {
  if (!entry || typeof entry !== "object") {
    fail(`${name} entry must be an object.`);
    return;
  }
  if (entry.apiVersion !== 1) fail(`${name}.apiVersion must be 1.`);
  const source = requireSource(entry.entry, `${name}.entry`);
  if (source && !/\.mjs$/i.test(entry.entry)) fail(`${name}.entry must be .mjs.`);
  if (source && !/export\s+(?:async\s+)?function\s+mount\s*\(/.test(source) && !/export\s*\{[^}]*\bmount\b/.test(source)) {
    fail(`${name}.entry must export mount(root, api).`);
  }
  if (source && !/return\s+(?:cleanup|dispose|\(\)\s*=>|function\b)/.test(source)) {
    fail(`${name}.entry must return a cleanup function.`);
  }
  if (source && !/api\.signal|api\.track/.test(source)) {
    warn(`${name}.entry has no visible api.signal/api.track teardown integration.`);
  }
  if (entry.style) requireSource(entry.style, `${name}.style`);
  if (name === "page" && entry.title) bilingual(entry.title, "page.title");
  if (expectsWidget && !/root\.replaceChildren|root\.append|root\.replaceWith/.test(source)) {
    warn(`${name}.entry does not visibly mount into the provided root.`);
  }
}

function validateEntrypoints(manifest) {
  const present = ENTRY_KEYS.filter((key) => manifest[key]);
  if (present.length === 0) fail("Manifest must declare at least one extension entry.");
  else pass(`Declared entries: ${present.join(", ")}.`);

  if (manifest.page) validatePageLike("page", manifest.page, false);
  if (manifest.widget) validatePageLike("widget", manifest.widget, true);

  if (manifest.web) {
    const web = manifest.web;
    if (web.apiVersion !== 1) fail("web.apiVersion must be 1.");
    const source = requireSource(web.entry, "web.entry");
    if (source && !/\.mjs$/i.test(web.entry)) fail("web.entry must be an .mjs ESM module.");
    if (source && !/export\s+(?:async\s+)?function\s+activate\s*\(/.test(source) && !/export\s*\{[^}]*\bactivate\b/.test(source)) {
      fail("web.entry must export activate(api).");
    }
    if (source && !/api\.track|return\s+(?:dispose|cleanup)/.test(source)) fail("web.entry lacks a visible cleanup path.");
    if (source && !/api\.signal/.test(source)) warn("web.entry does not visibly subscribe to api.signal.");
    if (web.style) requireSource(web.style, "web.style");
  }

  if (manifest.desktop) {
    const desktop = manifest.desktop;
    if (desktop.apiVersion !== 1) fail("desktop.apiVersion must be 1.");
    const source = requireSource(desktop.script, "desktop.script");
    if (source && !/\.js$/i.test(desktop.script)) fail("desktop.script must be a classic .js file.");
    if (source) {
      const defineCalls = source.match(/\bdefine\s*\(/g) || [];
      if (defineCalls.length !== 1) fail(`desktop.script must call define({ activate }) exactly once; found ${defineCalls.length}.`);
      if (!/\bactivate\s*\(/.test(source)) fail("desktop.script does not define activate(api).");
      if (!/api\.dom\.mount|api\.dom\.mark/.test(source)) fail("desktop.script does not use api.dom.mount/mark.");
      if (/^\s*(?:import|export)\b/m.test(source)) fail("desktop.script contains ESM syntax.");
    }
    if (desktop.style) requireSource(desktop.style, "desktop.style");
  }

  if (manifest.backend) {
    fail("Backend entry is present; this release is expected to remain frontend-only for automatic Marketplace review.");
  } else {
    pass("No backend entry declared; extension is frontend-only.");
  }
}

function validatePageTokens(manifest) {
  if (!manifest.page?.style) {
    warn("No page.style found; 8 --cx-page-* token check skipped.");
    return;
  }
  const css = fs.readFileSync(path.join(ROOT, manifest.page.style), "utf8");
  const missing = PAGE_TOKENS.filter((token) => !css.includes(token));
  if (missing.length) fail(`page.style is missing standard tokens: ${missing.join(", ")}`);
  else pass(`page.style includes all ${PAGE_TOKENS.length} standard --cx-page-* tokens.`);
}

function validateSettings(manifest) {
  if (!Array.isArray(manifest.settingsSchema)) {
    warn("settingsSchema is absent.");
    return;
  }
  const keys = new Set();
  for (let index = 0; index < manifest.settingsSchema.length; index += 1) {
    const item = manifest.settingsSchema[index];
    const where = `settingsSchema[${index}]`;
    if (!item || typeof item !== "object") {
      fail(`${where} must be an object.`);
      continue;
    }
    if (typeof item.key !== "string" || !item.key.trim()) fail(`${where}.key is required.`);
    else if (keys.has(item.key)) fail(`Duplicate settings key: ${item.key}`);
    else keys.add(item.key);
    if (!SETTING_TYPES.has(item.type)) fail(`${where}.type is unsupported: ${item.type}`);
    bilingual(item.label, `${where}.label`);
    bilingual(item.description, `${where}.description`);
    if (item.type === "select") {
      if (!Array.isArray(item.options) || item.options.length === 0) fail(`${where}.options must be non-empty.`);
      for (let optionIndex = 0; optionIndex < (item.options?.length || 0); optionIndex += 1) {
        const option = item.options[optionIndex];
        if (!option || typeof option.value !== "string") fail(`${where}.options[${optionIndex}].value is required.`);
        bilingual(option?.label, `${where}.options[${optionIndex}].label`);
      }
    }
  }
  pass(`Validated ${manifest.settingsSchema.length} bilingual settings.`);
}

function findEocd(buffer) {
  const minimum = Math.max(0, buffer.length - 0xffff - 22);
  for (let offset = buffer.length - 22; offset >= minimum; offset -= 1) {
    if (buffer.readUInt32LE(offset) === 0x06054b50) return offset;
  }
  return -1;
}

function parseZip(buffer) {
  if (buffer.length > MAX_ZIP_BYTES) fail(`ZIP exceeds 64 MiB: ${buffer.length} bytes.`);
  const eocd = findEocd(buffer);
  if (eocd < 0) throw new Error("EOCD record not found.");
  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  const entries = [];
  for (let index = 0; index < count; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error(`Bad central directory at entry ${index}.`);
    const madeBy = buffer.readUInt16LE(offset + 4);
    const flags = buffer.readUInt16LE(offset + 8);
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const externalAttributes = buffer.readUInt32LE(offset + 38);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    if (![0, 8].includes(method)) fail(`Unsupported ZIP method ${method} for ${name}.`);
    if ((flags & 1) !== 0) fail(`Encrypted ZIP entry is not allowed: ${name}.`);
    if (!safeRelative(name) && !name.endsWith("/")) fail(`Unsafe ZIP path: ${name}`);
    const host = madeBy >> 8;
    const unixType = (externalAttributes >>> 16) & 0xf000;
    if (host === 3 && unixType === 0xa000) fail(`Symlink is not allowed in ZIP: ${name}`);
    entries.push({ name, method, compressedSize, uncompressedSize, localOffset });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function readZipFile(buffer, entry) {
  const offset = entry.localOffset;
  if (buffer.readUInt32LE(offset) !== 0x04034b50) throw new Error(`Bad local header for ${entry.name}.`);
  const nameLength = buffer.readUInt16LE(offset + 26);
  const extraLength = buffer.readUInt16LE(offset + 28);
  const start = offset + 30 + nameLength + extraLength;
  const compressed = buffer.subarray(start, start + entry.compressedSize);
  const output = entry.method === 0 ? compressed : inflateRawSync(compressed);
  if (output.length !== entry.uncompressedSize) throw new Error(`Uncompressed size mismatch for ${entry.name}.`);
  return output;
}

function validateZip(zipFile, manifest) {
  const absolute = path.resolve(ROOT, zipFile);
  if (!fs.existsSync(absolute)) {
    fail(`ZIP does not exist: ${zipFile}`);
    return;
  }
  const buffer = fs.readFileSync(absolute);
  let entries;
  try {
    entries = parseZip(buffer);
  } catch (error) {
    fail(`Invalid ZIP ${zipFile}: ${error.message}`);
    return;
  }
  const files = entries.filter((entry) => !entry.name.endsWith("/"));
  const forbidden = files.filter((entry) => (
    /(^|\/)(?:\.github|docs|scripts|sources|tests?|reports?|dist)(?:\/|$)/i.test(entry.name)
    || /(^|\/)(?:README(?:\.[^.]+)?|CHANGELOG(?:\.[^.]+)?|发布审计报告(?:\.[^.]+)?)$/i.test(entry.name)
  ));
  for (const entry of forbidden) fail(`Development/repository file leaked into extension ZIP: ${entry.name}`);
  const rootManifest = files.find((entry) => entry.name === "manifest.json");
  const nestedManifests = files.filter((entry) => entry.name.endsWith("/manifest.json"));
  let manifestEntry = rootManifest;
  if (!manifestEntry) {
    if (nestedManifests.length !== 1) {
      fail(`ZIP must contain manifest.json at root or under one unique top-level directory; found ${nestedManifests.length}.`);
    } else {
      manifestEntry = nestedManifests[0];
      const prefix = manifestEntry.name.slice(0, -"manifest.json".length);
      if (files.some((entry) => !entry.name.startsWith(prefix))) fail("ZIP contains entries outside the unique top-level directory.");
    }
  }
  if (manifestEntry) {
    try {
      const packedManifest = JSON.parse(readZipFile(buffer, manifestEntry).toString("utf8"));
      if (packedManifest.id !== manifest.id) fail(`ZIP manifest id mismatch: ${packedManifest.id} vs ${manifest.id}`);
      if (packedManifest.version !== manifest.version) fail(`ZIP manifest version mismatch: ${packedManifest.version} vs ${manifest.version}`);
      if (packedManifest.manifestVersion !== 2) fail("ZIP manifest must use manifestVersion 2.");
    } catch (error) {
      fail(`Cannot read manifest from ZIP: ${error.message}`);
    }
  }
  const required = ["manifest.json", manifest.desktop?.script, manifest.desktop?.style, manifest.page?.entry, manifest.web?.entry]
    .filter(Boolean);
  const names = new Set(files.map((entry) => entry.name));
  for (const rel of required) {
    const candidate = rootManifest ? rel : `${files[0].name.split("/")[0]}/${rel}`;
    if (!names.has(candidate)) fail(`ZIP is missing required file: ${candidate}`);
  }
  if (!/^claude-ui-\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?\.zip$/.test(path.basename(absolute))) {
    fail(`ZIP filename must be claude-ui-<version>.zip: ${path.basename(absolute)}`);
  }
  pass(`ZIP validated: ${files.length} files, ${buffer.length} bytes, manifest at ${manifestEntry?.name || "missing"}.`);
}

try {
  const manifestPath = path.join(ROOT, "manifest.json");
  if (!fs.existsSync(manifestPath)) throw new Error("manifest.json is missing.");
  const manifest = readJson(manifestPath);
  if (manifest.manifestVersion !== 2) fail("manifestVersion must be 2.");
  if (manifest.id !== "claude-ui") fail(`Stable extension id must be claude-ui; found ${manifest.id}.`);
  if (!ID_RE.test(String(manifest.id || ""))) fail(`Invalid id format: ${manifest.id}`);
  if (!VERSION_RE.test(String(manifest.version || ""))) fail(`Invalid semantic version: ${manifest.version}`);
  if (typeof manifest.author !== "string" || !manifest.author.trim()) fail("author is required.");
  bilingual(manifest.name, "name");
  bilingual(manifest.description, "description");
  if (manifest.details !== undefined) bilingual(manifest.details, "details");
  if (!Array.isArray(manifest.categories) || manifest.categories.length === 0) fail("categories must be a non-empty array.");
  else {
    const seen = new Set();
    for (const category of manifest.categories) {
      if (!CATEGORIES.has(category)) fail(`Unsupported category: ${category}`);
      if (seen.has(category)) fail(`Duplicate category: ${category}`);
      seen.add(category);
    }
  }
  if (!manifest.icon) fail("icon is required.");
  else validateImage(manifest.icon, MAX_ICON_BYTES, "icon");
  if (!Array.isArray(manifest.screenshots) || manifest.screenshots.length === 0) fail("At least one screenshot is required.");
  else {
    if (manifest.screenshots.length > 4) fail(`At most 4 screenshots are allowed; found ${manifest.screenshots.length}.`);
    let total = 0;
    for (const screenshot of manifest.screenshots) {
      total += validateImage(screenshot, MAX_SCREENSHOT_BYTES, "screenshot");
    }
    if (total > MAX_SCREENSHOTS_BYTES) fail(`Screenshot total exceeds 2 MiB: ${total} bytes.`);
    pass(`Validated ${manifest.screenshots.length} screenshots (${total} bytes total).`);
  }
  validateEntrypoints(manifest);
  validateSettings(manifest);
  validatePageTokens(manifest);
  scanRuntimeCsp();

  if (manifest.backend) fail("backend is present; registry automatic frontend-only merge is not available.");
  if (releaseTag && releaseTag !== `v${manifest.version}`) fail(`Release tag ${releaseTag} must equal v${manifest.version}.`);

  const packageJsonPath = path.join(ROOT, "package.json");
  if (fs.existsSync(packageJsonPath)) {
    const packageJson = readJson(packageJsonPath);
    if (packageJson.version !== manifest.version) fail(`package.json version ${packageJson.version} must match manifest ${manifest.version}.`);
  }

  const descriptorPath = path.join(ROOT, "sources", "claude-ui.json");
  if (fs.existsSync(descriptorPath)) {
    const descriptor = readJson(descriptorPath);
    if (descriptor.id !== manifest.id) fail(`Registry descriptor id ${descriptor.id} must match manifest ${manifest.id}.`);
    if (descriptor.asset && descriptor.asset !== `claude-ui-${manifest.version}.zip`) {
      fail(`Registry descriptor asset ${descriptor.asset} must match claude-ui-${manifest.version}.zip.`);
    }
    if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(String(descriptor.repository || ""))) {
      fail(`Registry descriptor repository must be a GitHub repository URL: ${descriptor.repository}`);
    }
    if (/YOUR_GITHUB_OWNER/.test(String(descriptor.repository || ""))) {
      warn("Registry descriptor still contains YOUR_GITHUB_OWNER.");
    }
    if (!VERSION_RE.test(String(descriptor.minCodexHostVersion || ""))) {
      fail("Registry descriptor minCodexHostVersion must be a semantic version.");
    }
    pass("Registry descriptor shape matches the manifest version.");
  } else {
    warn("sources/claude-ui.json is absent.");
  }

  const defaultZip = path.join("dist", `claude-ui-${manifest.version}.zip`);
  const zipFile = explicitZip || (fs.existsSync(path.join(ROOT, defaultZip)) ? defaultZip : null);
  if (zipFile) validateZip(zipFile, manifest);
  else warn(`No ZIP provided; run package first, then validate --zip ${defaultZip}.`);

  console.log(`claude-ui ${manifest.version} static validation`);
  for (const item of passes) console.log(`PASS  ${item}`);
  for (const item of warnings) console.log(`WARN  ${item}`);
  for (const item of errors) console.log(`FAIL  ${item}`);
  console.log(`\n${passes.length} passed, ${warnings.length} warnings, ${errors.length} errors.`);
  if (errors.length) process.exitCode = 1;
} catch (error) {
  console.error(`FATAL ${error.stack || error.message}`);
  process.exitCode = 1;
}
