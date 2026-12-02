#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { deflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INCLUDE_FILES = new Set([
  "manifest.json",
  "desktop.js",
  "desktop.css",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
]);
const INCLUDE_DIRS = new Set(["assets", "page", "shared", "web", "widget"]);
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
const version = manifest.version;
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  throw new Error(`Invalid manifest version: ${version}`);
}

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let value = i;
  for (let bit = 0; bit < 8; bit += 1) {
    value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
  }
  crcTable[i] = value >>> 0;
}

function crc32(buffer) {
  let value = 0xffffffff;
  for (const byte of buffer) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function collectDirectory(relDir) {
  const output = [];
  const queue = [relDir];
  while (queue.length) {
    const rel = queue.pop();
    const absolute = path.join(ROOT, rel);
    for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
      const child = `${rel}/${entry.name}`;
      if (entry.isSymbolicLink()) throw new Error(`Symbolic links are not allowed: ${child}`);
      if (entry.isDirectory()) queue.push(child);
      else if (entry.isFile()) output.push(child);
    }
  }
  return output;
}

const files = [];
for (const name of INCLUDE_FILES) {
  if (fs.existsSync(path.join(ROOT, name))) files.push(name);
}
for (const dir of INCLUDE_DIRS) {
  if (fs.existsSync(path.join(ROOT, dir))) files.push(...collectDirectory(dir));
}
files.sort((left, right) => left.localeCompare(right, "en"));

if (!files.includes("manifest.json")) throw new Error("manifest.json is required at ZIP root.");
for (const required of [manifest.desktop?.script, manifest.desktop?.style, manifest.page?.entry, manifest.page?.style, manifest.widget?.entry, manifest.widget?.style, manifest.web?.entry, manifest.web?.style]) {
  if (required && !files.includes(required)) throw new Error(`Required file missing from package: ${required}`);
}

const localParts = [];
const centralParts = [];
let localOffset = 0;
const usedMethods = new Set();

for (const rel of files) {
  const data = fs.readFileSync(path.join(ROOT, rel));
  const deflated = deflateRawSync(data, { level: 9 });
  const useDeflate = deflated.length < data.length;
  const method = useDeflate ? 8 : 0;
  const payload = useDeflate ? deflated : data;
  const checksum = crc32(data);
  const name = Buffer.from(rel.replaceAll("\\", "/"), "utf8");
  usedMethods.add(method);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(0, 10);
  local.writeUInt16LE(0x0021, 12);
  local.writeUInt32LE(checksum, 14);
  local.writeUInt32LE(payload.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  localParts.push(local, name, payload);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(0x0314, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(method, 10);
  central.writeUInt16LE(0, 12);
  central.writeUInt16LE(0x0021, 14);
  central.writeUInt32LE(checksum, 16);
  central.writeUInt32LE(payload.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt16LE(0, 30);
  central.writeUInt16LE(0, 32);
  central.writeUInt16LE(0, 34);
  central.writeUInt16LE(0, 36);
  central.writeUInt32LE((0o100644 << 16) >>> 0, 38);
  central.writeUInt32LE(localOffset, 42);
  centralParts.push(central, name);
  localOffset += local.length + name.length + payload.length;
}

const centralDirectory = Buffer.concat(centralParts);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(0, 4);
end.writeUInt16LE(0, 6);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralDirectory.length, 12);
end.writeUInt32LE(localOffset, 16);
end.writeUInt16LE(0, 20);

const zip = Buffer.concat([...localParts, centralDirectory, end]);
if (zip.length > 64 * 1024 * 1024) throw new Error(`ZIP exceeds 64 MiB: ${zip.length} bytes`);
const distinctOut = path.join(ROOT, "dist", `claude-ui-${version}.zip`);
fs.mkdirSync(path.dirname(distinctOut), { recursive: true });
fs.writeFileSync(distinctOut, zip);
const hash = crypto.createHash("sha256").update(zip).digest("hex");
console.log(`Created ${path.relative(ROOT, distinctOut).replaceAll("\\", "/")}`);
console.log(`Files: ${files.length}`);
console.log(`Bytes: ${zip.length}`);
console.log(`Methods: ${[...usedMethods].map((method) => method === 0 ? "STORE" : "DEFLATE").join(", ")}`);
console.log(`SHA-256: ${hash}`);
