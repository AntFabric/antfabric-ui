/**
 * `pnpm emoji:build`: writes `packages/core/src/emoji/data.gen.ts` (the full emoji set, `@antfabric/ui-core/emoji-data`) from the pinned
 * emojibase-data. Run it after moving the pin, and commit what it writes; `pnpm check emoji` fails when the file is stale.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { emojiDataText, emojiRows, emojibaseVersion } from "./emoji-data";
import { repoRoot } from "../src/lib/scan";

const file = join(repoRoot(), "packages/core/src/emoji/data.gen.ts");
mkdirSync(dirname(file), { recursive: true });
const text = emojiDataText();
writeFileSync(file, text);
console.log(`emoji: wrote packages/core/src/emoji/data.gen.ts (${emojiRows().length} emoji from emojibase-data ${emojibaseVersion()}, ${Math.round(text.length / 1024)} KB)`);
