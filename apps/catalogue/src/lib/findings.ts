/**
 * What the Architecture page says about the system, written by hand: verified, inferred and
 * unknown statements, each with the file (and line) it rests on. A reference is a `path`, or a
 * `{ file, at }` pattern that is turned into `path:line` when the page is built, so a moved line
 * follows and a deleted one fails `pnpm check architecture`. A finding with `count` is confirmed
 * against the scan at build.
 */

import type { Spot } from "./architecture";

/** A number the scan computes, so a finding that quotes it can be confirmed on every build. */
export type CountKey =
  | "tokens.total"
  | "tokens.withoutDescription"
  | "tokens.unread"
  | "tokens.sameLightDark"
  | "tokens.sameInDarkByDesign"
  | "semantic.names"
  | "semantic.componentAliases"
  | "specs"
  | "react.files"
  | "react.specFiles"
  | "react.useInteraction"
  | "react.colours"
  | "react.dimensions"
  | "react-native.files"
  | "react-native.specFiles"
  | "react-native.colours"
  | "react-native.dimensions";

export interface Finding {
  /** Short, stable, kebab-case. */
  id: string;
  /** Which page section it belongs to. */
  topic: "packages" | "tokens" | "components" | "kits" | "checks";
  /** verified: read in the code; inferred: follows from what was read; unknown: could not be settled from this repository. */
  tag: "verified" | "inferred" | "unknown";
  /** One or two plain sentences. */
  text: string;
  /** What the statement rests on: a repository-relative `path` (or `path:line`), or a file and a pattern for the line. */
  refs: (string | Spot)[];
  /** The number the text quotes, to compare with the scan's. */
  count?: { key: CountKey; claimed: number };
}

const BUTTON_SPEC = "packages/core/src/variants/actions/button.ts";

export const FINDINGS: Finding[] = [
  {
    id: "one-token-source",
    topic: "packages",
    tag: "verified",
    text: "Both kits read the same token object from @antfabric/ui-core: the web through tokensCss() and the class names theme.css aliases to its variables, the phone through resolveTokens() and semanticVars(). Neither kit defines a value of its own.",
    refs: [
      { file: "packages/core/src/css.ts", at: /^export function tokensCss/ },
      { file: "packages/core/src/native.ts", at: /^export function resolveTokens/ },
      { file: "packages/core/src/semantic.ts", at: /^export function semanticVars/ },
    ],
  },
  {
    id: "core-source-exported",
    topic: "packages",
    tag: "verified",
    text: "In this repository @antfabric/ui-core exports its TypeScript source from src/index.ts, so the kits and the catalogue run with no build step. The dist/ that npm gets is made by pnpm build:packages.",
    refs: [{ file: "packages/core/package.json", at: /"\.": "\.\/src\/index\.ts"/ }],
  },
  {
    id: "state-code-shared",
    topic: "packages",
    tag: "verified",
    text: "ForceState and useForcedState, which let the catalogue force a hover, press or focus, live once in core's state.ts. useInteraction() on the web and usePress() on the phone both read them.",
    refs: [
      { file: "packages/core/src/state.ts", at: /^export function ForceState/ },
      { file: "packages/react/src/lib/interaction.ts", at: /useForcedState\(\)/ },
      { file: "packages/react-native/src/lib/press.ts", at: /useForcedState\(\)/ },
    ],
  },
  {
    id: "product-apps-outside",
    topic: "packages",
    tag: "unknown",
    text: "The product apps are not in this repository, so it cannot be checked from here whether they consume the kits. The README says where that stands.",
    refs: ["README.md"],
  },
  {
    id: "primitives-are-internal",
    topic: "tokens",
    tag: "verified",
    text: "Primitives (--af-p-…) are the raw values under the tokens. A token whose value is a primitive holds a reference to it, and the stylesheet writes the primitive's variable once. No component reads one, and pnpm check fails if one does.",
    refs: [{ file: "packages/core/src/token-registry.ts", at: /^ \*   primitive / }, { file: "packages/core/src/primitives.ts" }],
  },
  {
    id: "class-names-are-aliases",
    topic: "tokens",
    tag: "verified",
    text: "Each class name is an alias of one token's variable and holds no value of its own: --primary is var(--af-color-background-brand-default). A theme, a scheme, a platform, an OS or a brand moves the variable, and the class follows. The page's token count is every name semantic.ts holds.",
    refs: [{ file: "packages/core/src/semantic.ts", at: /^export const semantic = / }, { file: "packages/core/theme.css", at: /^\s+--primary:var\(/ }],
    count: { key: "semantic.names", claimed: 264 },
  },
  {
    id: "vocabulary-is-closed",
    topic: "tokens",
    tag: "verified",
    text: "theme.css empties Tailwind's default colour, type, radius, shadow and breakpoint scales, so bg-red-500, text-sm, rounded-lg and sm: produce nothing. The kit's class rules (an opacity modifier, color-mix(), the default palette, a container query) are errors in pnpm check literals.",
    refs: [{ file: "packages/core/theme.css", at: /--color-\*: initial/ }, { file: "apps/catalogue/src/lib/scan.ts", at: /^export function classFindings/ }],
  },
  {
    id: "component-tier-leftover",
    topic: "tokens",
    tag: "verified",
    text: "The token file still holds component-tier tokens (switch.thumbSize, chip.removeSize), kept from 1.2. A 2.0 spec reads none by its component name: a shared decision is a role, one component's own is a step of the 4px scale in its spec. 23 class names still alias one (track-off is switch.trackOffColor).",
    refs: [{ file: "packages/core/src/token-registry.ts", at: /^ \*   component / }, { file: "packages/core/theme.css", at: /^\s+--track-off:/ }],
    count: { key: "semantic.componentAliases", claimed: 23 },
  },
  {
    id: "tokens-unused",
    topic: "tokens",
    tag: "verified",
    text: "502 tokens are read by no kit file through a t. path. Most are component-tier tokens that the 2.0 specs do not read, and the OS pictures' geometry. They are still in the public set, so removing one is a breaking change. The chart palette, the phone's font files and glass under Increase Contrast are read another way and are not counted.",
    refs: [{ file: "packages/core/src/tokens.ts" }, { file: "reports/baseline.json" }],
    count: { key: "tokens.unread", claimed: 502 },
  },
  {
    id: "same-light-dark",
    topic: "tokens",
    tag: "verified",
    text: "20 tokens have the same value in light and dark and are marked sameInDark in descriptions.ts, each with the reason (the brand, a person's colour, the OS's own chrome).",
    refs: [{ file: "packages/core/src/descriptions.ts" }],
    count: { key: "tokens.sameInDarkByDesign", claimed: 20 },
  },
  {
    id: "descriptions-on-profiles",
    topic: "tokens",
    tag: "verified",
    text: "In tokens.ts only the three profiles (web, desktop, mobile) carry a $description. The description of every token lives in a typed side file, descriptions.ts, keyed by leaf path.",
    refs: [{ file: "packages/core/src/tokens.ts", at: /\$description/ }, { file: "packages/core/src/descriptions.ts", at: /^export const descriptions/ }],
  },
  {
    id: "radius-card-override",
    topic: "tokens",
    tag: "verified",
    text: "radius.card is the only shared token a profile overrides: 12 in shared, and 16 in profiles.mobile. A theme that sets it in shared alone moves every platform but the phone.",
    refs: [
      { file: "packages/core/src/tokens.ts", at: /^\s+card: "\{primitives\.raw\.12\}"/ },
      { file: "packages/core/src/tokens.ts", at: /^\s+card: "\{primitives\.raw\.16\}"/ },
    ],
  },
  {
    id: "token-values-copied",
    topic: "tokens",
    tag: "unknown",
    text: "The token values were copied from the desktop app's desktop.css and the mobile app's tokens.ts. Whether they still match those files cannot be checked here.",
    refs: [{ file: "packages/core/src/tokens.ts", at: /Values come from AntFabric's desktop app/ }],
  },
  {
    id: "desktop-web-one-kit",
    topic: "kits",
    tag: "verified",
    text: "Desktop and web share one kit, @antfabric/ui-react. The data-af-platform attribute picks profiles.desktop or profiles.web, and the web profile's own description says its values are the library's own, confirmed by design, with no web app to copy from.",
    refs: [{ file: "packages/react/src/platform.tsx", at: /"data-af-platform": platform/ }, { file: "packages/core/src/tokens.ts", at: /The web profile has no app to copy from yet/ }],
  },
  {
    id: "theme-switching-differs",
    topic: "kits",
    tag: "verified",
    text: "In the React kit a scheme, platform or theme change is an attribute on the root, so nothing re-renders. In the phone kit ThemeProvider resolves a new token object and gives Uniwind its values, and the consumers re-render.",
    refs: [{ file: "packages/core/src/css.ts", at: /^export function tokensCss/ }, { file: "packages/react-native/src/theme.tsx", at: /<ScopedVariables variables=/ }],
  },
  {
    id: "web-states-are-variants",
    topic: "kits",
    tag: "verified",
    text: "On the web a part's hover, press, focus and disabled looks are variants in its spec (hover:, active:, focus-visible:, disabled:), and theme.css makes each also match [data-af-force~=…], so a render can force a state. A few components still keep state in code with useInteraction(), for what a class cannot see.",
    refs: [{ file: "packages/core/theme.css", at: /^@custom-variant hover/ }, { file: "packages/react/src/lib/interaction.ts", at: /^export function useInteraction/ }],
    count: { key: "react.useInteraction", claimed: 7 },
  },
  {
    id: "phone-has-no-hover",
    topic: "kits",
    tag: "verified",
    text: "The phone has no hover, so a spec's hover: classes do nothing there. A press is Uniwind's active:, and usePress() adds the pressed and focused state a child's ink follows and the catalogue forces.",
    refs: [{ file: "packages/react-native/src/lib/press.ts", at: /^export function usePress/ }, { file: BUTTON_SPEC, at: /mobile:active:scale-97/ }],
  },
  {
    id: "motion-offsets-duplicated",
    topic: "kits",
    tag: "verified",
    text: "MOTION in core gives the durations and easings, and theme.css's animate-af-* classes are built from it. The entrance offsets (8px, -14px, scale 0.94) are written again as keyframes in core's css.ts and again in the phone kit's from().",
    refs: [{ file: "packages/core/src/css.ts", at: /@keyframes af-in-rise/ }, { file: "packages/react-native/src/lib/motion.tsx", at: /^function from\(/ }],
  },
  {
    id: "glass-stubbed-in-catalogue",
    topic: "kits",
    tag: "inferred",
    text: "The catalogue stubs expo-glass-effect, so the GlassView path in the phone kit's glass.tsx only runs on a device. This follows from the alias and the import, not from a test.",
    refs: [{ file: "apps/catalogue/astro.config.mjs", at: /expo-glass-effect\$/ }, { file: "packages/react-native/src/lib/glass.tsx", at: /require\("expo-glass-effect"\)/ }],
  },
  {
    id: "props-one-api",
    topic: "kits",
    tag: "verified",
    text: "Every prop that differs between the kits is scoped to platforms in the docs. pnpm check fails when a kit's XProps does not match its documented props for its platforms.",
    refs: [{ file: "apps/catalogue/scripts/check.tsx", at: /^ \*   code     each kit's `XProps`/ }],
  },
  {
    id: "react-component-count",
    topic: "components",
    tag: "verified",
    text: "@antfabric/ui-react has 117 component files. Each is its own file, and pnpm check holds it to its docs.",
    refs: [{ file: "packages/react/src/components" }],
    count: { key: "react.files", claimed: 117 },
  },
  {
    id: "rn-component-count",
    topic: "components",
    tag: "verified",
    text: "@antfabric/ui-react-native has 105 component files, a separate implementation of each component that the phone has.",
    refs: [{ file: "packages/react-native/src/components" }],
    count: { key: "react-native.files", claimed: 105 },
  },
  {
    id: "react-on-specs",
    topic: "components",
    tag: "verified",
    text: "113 of the 117 React component files draw their classes from a spec: they call defineVariants(). The other four have no spec of their own.",
    refs: [{ file: "packages/core/src/variants/index.ts", at: /^export const variantSpecs/ }],
    count: { key: "react.specFiles", claimed: 113 },
  },
  {
    id: "rn-on-specs",
    topic: "components",
    tag: "verified",
    text: "On the phone 96 of the 105 component files read the same specs with defineVariants(spec, { merge: nativeClasses }). The other nine have none of their own, and the components still on createStyles() read resolved tokens as numbers instead.",
    refs: [{ file: "packages/react-native/src/lib/utils.ts", at: /^export function nativeClasses/ }],
    count: { key: "react-native.specFiles", claimed: 96 },
  },
  {
    id: "specs-in-core",
    topic: "components",
    tag: "verified",
    text: "117 specs live in core, one per component, and both kits read them. A spec's slot is the data-slot its part draws, and pnpm check holds its variant names to the documented options.",
    refs: [{ file: "packages/core/src/variants/index.ts", at: /^export const variantSpecs/ }, { file: "apps/catalogue/scripts/class-checks.ts" }],
    count: { key: "specs", claimed: 117 },
  },
  {
    id: "button-variants-shared",
    topic: "components",
    tag: "verified",
    text: "The Button's variant-to-class mapping is one spec, read by both kits. The ink variant, which once differed between them when pressed, is active:bg-primary-active on both.",
    refs: [{ file: BUTTON_SPEC, at: /ink: \{ button: / }],
  },
  {
    id: "button-label-size",
    topic: "components",
    tag: "verified",
    text: "The Button's label is text-size-caption (sm and md) or text-size-body-sm (lg) on the web and desktop. On the phone the spec says mobile:text-size-body at every size.",
    refs: [{ file: BUTTON_SPEC, at: /sm: \{ button: `\$\{WORDS\} h-action-sm/ }, { file: BUTTON_SPEC, at: /lg: \{ button: `\$\{WORDS\} h-action-lg/ }],
  },
  {
    id: "button-haptic-missing",
    topic: "components",
    tag: "inferred",
    text: "The Button docs ask for a light impact haptic on press-in on mobile, but no file in the phone kit imports a haptics module.",
    refs: [{ file: "packages/docs/src/components/actions/button.ts", at: /Light impact haptic on press-in/ }, { file: "packages/react-native/src/components/actions/button.tsx" }],
  },
  {
    id: "button-edge-width",
    topic: "components",
    tag: "verified",
    text: "The Button has no border-width literal: the secondary variant's edge is the border utility in the spec, which reads border.width.hairline.",
    refs: [{ file: BUTTON_SPEC, at: /secondary: \{ button: "border border-border-muted/ }],
  },
  {
    id: "react-colour-literals",
    topic: "components",
    tag: "verified",
    text: "The React kit has no colour literal in a component file. A colour is a class name, or a token read as a value.",
    refs: [{ file: "apps/catalogue/src/lib/scan.ts", at: /^const HEX = / }],
    count: { key: "react.colours", claimed: 0 },
  },
  {
    id: "rn-colour-literals",
    topic: "components",
    tag: "verified",
    text: "The phone kit has no colour literal in a component file either.",
    refs: [{ file: "apps/catalogue/src/lib/scan.ts", at: /^const HEX = / }],
    count: { key: "react-native.colours", claimed: 0 },
  },
  {
    id: "react-dimension-literals",
    topic: "components",
    tag: "verified",
    text: "The React kit has 7 dimension literals in component files, numbers on a size key where a token or a scale step could carry the decision. The ratchet in literals.allow.json only goes down.",
    refs: [{ file: "packages/react/literals.allow.json" }],
    count: { key: "react.dimensions", claimed: 7 },
  },
  {
    id: "rn-dimension-literals",
    topic: "components",
    tag: "verified",
    text: "The phone kit has 9 dimension literals in component files, held to a ratchet the same way.",
    refs: [{ file: "packages/react-native/literals.allow.json" }],
    count: { key: "react-native.dimensions", claimed: 9 },
  },
  {
    id: "checks-read-values",
    topic: "checks",
    tag: "verified",
    text: "pnpm check hashes every render over its resolved values, after a CSS cascade of the kit's own Tailwind entry, so a class and an inline style that draw the same thing hash the same and a changed fill moves the hash. A literal colour fails the ratchet.",
    refs: [{ file: "apps/catalogue/scripts/css-cascade.ts" }, { file: "reports/renders.snapshot.json" }],
  },
  {
    id: "class-rules-compiled",
    topic: "checks",
    tag: "verified",
    text: "Every class a kit file or spec writes must compile against the kit's entry (the phone's against Uniwind's), and a spec may read only semantic utilities and the 4px scale: pnpm check names the component, platform and class that does not.",
    refs: [{ file: "apps/catalogue/src/lib/scan.ts", at: /^export function classStrings/ }, { file: "apps/catalogue/scripts/class-checks.ts" }],
  },
  {
    id: "usecontrollable-declared",
    topic: "checks",
    tag: "verified",
    text: "Every useControllable(value, onEvent) call must match a changes declaration on onEvent in the docs, or the check fails.",
    refs: [{ file: "apps/catalogue/scripts/check.tsx", at: /declare it in the docs as/ }],
  },
];
