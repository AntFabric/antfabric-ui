// What a token is, for deciding whether a release changed it: shared by `pnpm api:lock` / `pnpm check api` (apps/catalogue/scripts/api-surface.ts)
// and the release guard (scripts/release-version.mjs), so the two cannot disagree.
//
// A token's entry in reports/api.lock.json is `<type> <tier>`, then ` internal` where it is left out of the documented set, then ` deprecated`
// where no component reads it (packages/core/src/deprecated-keys.ts). Becoming internal or deprecated (or no longer either) changes nothing a
// product wrote: the token resolves, is themed and is written as before. A 1.2 lock's renamed name, `deprecated → <new path>`, still worked as
// whatever its target was, so it matches any kind.

/**
 * The kind a token entry means, or `null` for a 1.2-style renamed name (`deprecated → <path>`), which matches anything.
 * @param {string} what
 * @returns {string | null}
 */
export function tokenKind(what) {
  if (/^deprecated → /.test(what)) return null;
  return what.replace(/ deprecated$/, "").replace(/ internal$/, "");
}

/**
 * Whether two lock entries for one token are the same kind (so the change between them breaks nobody).
 * @param {string} was
 * @param {string} now
 * @returns {boolean}
 */
export function sameKind(was, now) {
  const [a, b] = [tokenKind(was), tokenKind(now)];
  return a === null || b === null || a === b;
}
