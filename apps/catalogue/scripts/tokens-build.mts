/**
 * `pnpm tokens:build`: writes the files agents and tools read, from the source of truth:
 *
 *   packages/core/src/tokens.ts      first, the `@deprecated` line above each copy of a key nothing reads (`deprecated-keys-gen.ts`, from
 *                                    `packages/core/src/deprecated-keys.ts`); the values are not touched
 *   MIGRATION-2.0.md                 the generated table of those keys, between its `deprecated-keys` markers
 *   packages/core/tokens.json        the design tokens in the W3C Design Tokens format (`packages/core/src/dtcg.ts`)
 *   packages/core/theme.css          the 2.0 vocabulary for Tailwind v4: variables, `@theme inline`, utilities, variants (`semantic-build.ts`)
 *   packages/core/native.css         the variants, font files and shadows again for Uniwind on the phone (`semantic-build.ts`)
 *   packages/core/semantic.json      the 2.0 vocabulary as W3C Design Tokens, each a reference to its 1.2 token
 *   packages/core/src/tw-merge-config.ts  tailwind-merge's extension for the same names
 *   packages/docs/components.json    every component's props, parts, a11y and examples (`scripts/agent-surface.ts`)
 *   llms.txt                         the entry point for an agent: what the library is, where the data is, the rules
 *
 * All of them are committed; `pnpm check` fails when one differs from what this would write.
 */

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { nativeCssText, semanticJsonText, themeCssText, tokensJson, twMergeConfigText } from "@antfabric/ui-core/dtcg";
import { glossaryMd, namingJson } from "@antfabric/ui-core/naming";
import { componentsJson, llmsTxt } from "./agent-surface";
import { DEPRECATED_GEN, deprecatedGen } from "./deprecated-gen";
import { MIGRATION_MD, TOKENS_TS, readRoot, withDeprecations, withMigrationBlock } from "./deprecated-keys-gen";

const root = (p: string) => fileURLToPath(new URL(`../../../${p}`, import.meta.url));
const kb = (s: string) => `${(s.length / 1024).toFixed(0)} KB`;

for (const [path, text] of [
  [TOKENS_TS, withDeprecations(readRoot(TOKENS_TS))],
  [MIGRATION_MD, withMigrationBlock(readRoot(MIGRATION_MD))],
  [DEPRECATED_GEN, deprecatedGen()],
  ["packages/core/tokens.json", tokensJson()],
  ["packages/core/theme.css", themeCssText()],
  ["packages/core/native.css", nativeCssText()],
  ["packages/core/semantic.json", semanticJsonText()],
  ["packages/core/src/tw-merge-config.ts", twMergeConfigText()],
  ["packages/core/naming.json", namingJson()],
  ["GLOSSARY.md", glossaryMd()],
  ["packages/docs/components.json", componentsJson()],
  ["llms.txt", llmsTxt()],
] as const) {
  writeFileSync(root(path), text);
  console.log(`tokens: wrote ${path} (${kb(text)})`);
}
