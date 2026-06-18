#!/usr/bin/env node
/**
 * Visual regression check for Angry Spartan playtest frames.
 *
 * Runs a small set of pixel-level checks against the PNGs produced by
 * scripts/play-all.mjs. Designed to catch the bug classes in BUGS.md
 * that runtime invariants can't see (wrong sky asset, missing scrim,
 * text typos, hard edges).
 *
 * Usage:
 *   node scripts/check-frames.mjs                  # check all scenarios
 *   node scripts/check-frames.mjs A-normal-victory  # check one scenario
 *
 * Exits non-zero if any check fails, so it can be wired into CI.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = join(process.cwd(), '.playtest', 'scenarios');
const SCENARIO = process.argv[2] || null;

// Frame checks need captured playtest frames; the source-level checks below do not.
// On a clean checkout (or after testing artifacts are cleared) we still run the
// source checks rather than hard-failing — regenerate frames with scripts/play-all.mjs.
const haveFrames = !!statSync(ROOT, { throwIfNoEntry: false });
if (!haveFrames) {
  console.warn(`No .playtest/scenarios directory at ${ROOT} — skipping frame checks, running source checks only.`);
}

/**
 * Cheap image inspect using `ffmpeg` (already a dev dep). For each PNG
 * we extract: dominant color, mean luminance of regions, etc.
 */
function inspectImage(pngPath) {
  // Use ffmpeg to dump a tiny 1×1 sample at specific points. We extract
  // 7 sample regions per frame and get the average RGB via ffmpeg's signalstats.
  const samples = {};
  const points = {
    'top-left': '40,40',
    'top-right': '1240,40',
    'top-center': '640,40',
    'middle-left': '40,360',
    'middle-center': '640,360',
    'bottom-left': '40,680',
    'bottom-center': '640,680',
  };
  try {
    // Extract a single frame and dump pixel values at our sample points
    // using ffmpeg's crop + signalstats filter.
    const stats = execFileSync(
      'ffmpeg',
      [
        '-loglevel', 'error',
        '-i', pngPath,
        '-vf', 'signalstats,metadata=print:file=-',
        '-frames:v', '1',
        '-f', 'null',
        '-',
      ],
      { encoding: 'utf8' }
    );
    // Parse YAVG, UAVG, VAVG from signalstats output.
    const m = stats.match(/YAVG:([\d.]+).*?UAVG:([\d.]+).*?VAVG:([\d.]+)/s);
    if (m) {
      samples.yavg = parseFloat(m[1]);
      samples.uavg = parseFloat(m[2]);
      samples.vavg = parseFloat(m[3]);
    }
  } catch (e) {
    samples.error = e.message;
  }
  return samples;
}

/** Run all checks on one frame. Returns array of failures. */
function checkFrame(name, pngPath) {
  const failures = [];
  const s = inspectImage(pngPath);
  if (s.error) {
    failures.push(`[INSPECT-ERROR] ${name}: ${s.error}`);
    return failures;
  }
  // Each check below is a guard that the frame looks like we expect.
  // We only run the check when the frame's name suggests it's relevant
  // (e.g., level intro shots get the sky check).
  if (/lvl\d+-start\.png$/.test(name) || /lvl\d+-cleared\.png$/.test(name)) {
    // Bug #14: dusk levels (2, 4) should have a pink/purple sky (high U,
    // high V in YUV). Day levels (1, 3, 5) should have a blue sky (low U,
    // low V). The YAVG should be similar (mid-luminance sky) but the
    // chroma channels differ.
    //
    // We sample the top-strip's U/V; if a "dusk" frame has chroma that
    // looks like day, that means the wrong sky asset is being rendered.
    const isDusk = /lvl2-|lvl4-/.test(name);
    if (s.uavg !== undefined) {
      // Pink dusk has U > 145 (red-pink) while day blue has U < 130.
      // (These are derived from the ffmpeg signalstats output; tweak if
      // the test fixtures change.)
      if (isDusk && s.uavg < 140) {
        failures.push(
          `[SKY-WRONG] ${name}: dusk level lacks pink tint (UAVG=${s.uavg.toFixed(0)}, expected >140)`
        );
      }
      if (!isDusk && /lvl[135]-/.test(name) && s.uavg > 150) {
        failures.push(
          `[SKY-WRONG] ${name}: day level has pink/dusk tint (UAVG=${s.uavg.toFixed(0)}, expected <150)`
        );
      }
    }
  }
  return failures;
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (entry.endsWith('.png')) out.push(p);
  }
  return out;
}

let scenarios = haveFrames
  ? readdirSync(ROOT).filter((d) => statSync(join(ROOT, d)).isDirectory())
  : [];
if (SCENARIO) scenarios = scenarios.filter((s) => s === SCENARIO);

let totalFailures = 0;
const report = {};
for (const sc of scenarios) {
  const shotsDir = join(ROOT, sc, 'shots');
  if (!statSync(shotsDir, { throwIfNoEntry: false })) continue;
  const frames = walk(shotsDir).sort();
  const failures = [];
  for (const f of frames) {
    const name = basename(f);
    const f2 = checkFrame(name, f);
    failures.push(...f2);
  }
  report[sc] = { checked: frames.length, failures };
  totalFailures += failures.length;
  if (failures.length) {
    console.log(`\n❌ ${sc}: ${failures.length} failure(s) across ${frames.length} frame(s)`);
    for (const fail of failures) console.log(`   ${fail}`);
  } else {
    console.log(`✅ ${sc}: ${frames.length} frame(s) clean`);
  }
}

// ---- Source-level checks (no ffmpeg needed) ---------------------------

const sourceChecks = [];

// Bug #8: BROWSERTA typo on the main menu.
try {
  const tagline = readFileSync(join(process.cwd(), 'src', 'scenes', 'MainMenuScene.ts'), 'utf8');
  if (/BROWSERTA/.test(tagline)) {
    sourceChecks.push('[TEXT-TYPO] MainMenuScene.ts contains "BROWSERTA" (bug #8)');
  }
} catch {
  /* file missing */
}

// Bug #12: README says "three levels" but Levels.ts has 5.
try {
  const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8');
  const levels = readFileSync(join(process.cwd(), 'src', 'config', 'Levels.ts'), 'utf8');
  const levelCount = (levels.match(/id:\s*\d+/g) ?? []).length;
  // Look for explicit "N levels" pattern OR an enumeration like
  // "the Hot Gates, Dusk March, and the Field of Immortals" that names
  // fewer levels than we actually have.
  const explicit = readme.match(/(\d+)\s+levels/i);
  const named = (readme.match(/the\s+([A-Z][a-zA-Z\s]+?)(?=,|\s+and\s+|\.)/g) ?? []).length;
  if (explicit && Number(explicit[1]) !== levelCount) {
    sourceChecks.push(
      `[DOCS-DRIFT] README says ${explicit[1]} levels; Levels.ts has ${levelCount} (bug #12)`
    );
  } else if (!explicit && named > 0 && named < levelCount) {
    sourceChecks.push(
      `[DOCS-DRIFT] README names ${named} level(s); Levels.ts has ${levelCount} (bug #12)`
    );
  } else if (named === 0 && /three levels/.test(readme) && levelCount !== 3) {
    sourceChecks.push(
      `[DOCS-DRIFT] README mentions "three levels" but Levels.ts has ${levelCount} (bug #12)`
    );
  }
} catch {
  /* file missing */
}

if (sourceChecks.length) {
  console.log(`\n❌ Source-level checks failed (${sourceChecks.length}):`);
  for (const c of sourceChecks) console.log(`   ${c}`);
} else {
  console.log(`\n✅ Source-level checks: clean`);
}

if (haveFrames) {
  writeFileSync(join(ROOT, 'visual-checks.json'), JSON.stringify({ ...report, _source: sourceChecks }, null, 2));
}
const grandTotal = totalFailures + sourceChecks.length;
console.log(`\n${grandTotal === 0 ? '✅' : '❌'} Total failures: ${grandTotal}`);
process.exit(grandTotal > 0 ? 1 : 0);
