/**
 * `pnpm api:lock`: writes `reports/api.lock.json`, the public surface of the three packages (`scripts/api-surface.ts`): every token and
 * every exported name. Commit it with the change that moved it; `pnpm check api` fails while it is stale.
 *
 * It refuses to drop an entry, or to change what a token is, unless the change is still unreleased as a major:
 *
 * - the packages' major version is above the one the lock was written at (the first change after raising it), or
 * - the packages' version has no git tag yet (`v<version>`) and its major is above the newest tag's major. A major in progress (2.0.0 on
 *   `feat/2.0`, the newest tag v1.2.0) may keep reshaping its own surface until it is released.
 *
 * Once `v<version>` is tagged, a removal needs the next major again. A name that leaves breaks whoever installed the last version: keep the
 * old name as a deprecated alias, or raise the major version in the three package.json files first.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { API_LOCK, apiDiff, apiSurface, breaking, lockPath, lockText, major, readLock } from "./api-surface";

const now = apiSurface();
const was = readLock();

/** The release tags (`v1.2.0`), or none when git is not there to ask. */
function tags(): string[] {
  try {
    return execFileSync("git", ["tag", "--list", "v*"], { encoding: "utf8" }).split("\n").map((t) => t.trim()).filter((t) => /^v\d+\.\d+\.\d+$/.test(t));
  } catch {
    return [];
  }
}

/** Whether `version` is an unreleased major: untagged, and its major above every tagged one. */
function unreleasedMajor(version: string): boolean {
  const all = tags();
  if (!all.length || all.includes(`v${version}`)) return false;
  const newest = Math.max(...all.map((t) => major(t.slice(1))));
  return major(version) > newest;
}

if (was) {
  const diff = apiDiff(was, now);
  const broke = breaking(diff);
  if (broke.length && major(now.version) <= major(was.version) && !unreleasedMajor(now.version)) {
    console.error(`api: ${broke.length} breaking change(s) against ${API_LOCK} (locked at ${was.version}), and the packages are still at ${now.version}:`);
    for (const line of broke.slice(0, 40)) console.error(`  - ${line}`);
    if (broke.length > 40) console.error(`  … and ${broke.length - 40} more`);
    console.error("Keep each old name as a deprecated alias, or raise the major version in packages/*/package.json and run this again.");
    process.exit(1);
  }
  console.log(`api: ${diff.added.length} added, ${diff.removed.length} removed, ${diff.changed.length} changed since the lock at ${was.version}`);
}

writeFileSync(lockPath(), lockText(now));
console.log(`api: wrote ${API_LOCK} (${Object.keys(now.tokens).length} tokens, ${Object.values(now.exports).reduce((n, names) => n + names.length, 0)} exports in ${Object.keys(now.exports).length} entries)`);
