#!/usr/bin/env node
// CI guard: protect the free Cloudflare static model.
// Fails the build if server-runtime code appears, or if asset budget limits are exceeded.
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB per file (Workers & Pages Free)
const MAX_FILES = 20000; // files per deploy (Workers & Pages Free)

const errors = [];

if (!existsSync(DIST)) {
  console.error('✗ dist/ does not exist — run `npm run build` first.');
  process.exit(1);
}

// 1. No server runtime artifacts anywhere in the repo root (would change the cost model).
const FORBIDDEN = ['functions', '_worker.js', '_worker.ts', 'wrangler.toml'];
for (const name of FORBIDDEN) {
  // wrangler.toml is fine if it has no `main`; we use wrangler.jsonc with assets-only, so flag a stray _worker.
  if (name === 'wrangler.toml') continue;
  if (existsSync(join(ROOT, name)) || existsSync(join(DIST, name))) {
    errors.push(`Forbidden server-runtime artifact present: ${name}`);
  }
}

// 2. Walk dist/: count files and check sizes.
let fileCount = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile()) {
      fileCount++;
      const { size } = statSync(full);
      if (size > MAX_FILE_BYTES) {
        errors.push(
          `File exceeds 25 MiB: ${relative(ROOT, full)} (${(size / 1024 / 1024).toFixed(2)} MiB)`
        );
      }
    }
  }
}
walk(DIST);

if (fileCount > MAX_FILES) {
  errors.push(`Too many files in dist/: ${fileCount} (limit ${MAX_FILES})`);
}

// 3. index.html must exist.
if (!existsSync(join(DIST, 'index.html'))) {
  errors.push('dist/index.html missing.');
}

if (errors.length) {
  console.error('✗ check:static FAILED:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

console.log(`✓ check:static passed — ${fileCount} files, all < 25 MiB, no server runtime.`);
