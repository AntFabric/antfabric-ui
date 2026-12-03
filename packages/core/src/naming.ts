/**
 * How a token is named, as data: the grammar, the fixed words, and what each means. `naming.json` (written by `pnpm tokens:build`, served
 * at `/naming.json`) is this file for tools and agents; `pnpm check names` holds every token to it.
 *
 *   semantic    category . property . role            color.text.muted · size.control.md · font.lineHeight.body · motion.duration.fast
 *   component   componentId . partPropertyVariant     chip.removeSize · select.panelMaxHeight · chart.gridColor · dialog.widthForm
 *
 * A semantic token's first word is its category and its second the property the role is for. A component token's group is the camelCase
 * of the component's docs id (or a family several components share: `chart`, `kpi`, `choice`, `sheet`), and its key is one camelCase word
 * that ends in what the value is (`Height`, `PaddingX`, `Color`), after the part it belongs to and before a variant. Words are whole: no
 * `H`, `W`, `Pad`. A mode is never in a name: light and dark, and web, desktop and mobile, are values of one token.
 */

import { tokenMeta, tokenRegistry } from "./token-registry";

export const naming = {
  tiers: {
    primitive: "A raw value mirrored from the product (`primitives.color.coral.500`). No component reads one.",
    semantic: "A role any component may read, named category first (`color.text.muted`).",
    component: "A value owned by the components its group names (`chip.removeSize`). An alias of a semantic token wherever the role is the same.",
  },
  /** The semantic categories, the properties each has, and what they hold. `null` means the category has no property level (`radius.card`). */
  categories: {
    color: { is: "A colour, by what it paints.", properties: { text: "Text and icons.", background: "Fills and surfaces.", border: "Edges, dividers and focus rings." } },
    font: {
      is: "Type.",
      properties: { family: "A font family.", size: "A font size.", lineHeight: "The line height that goes with the size of the same name.", weight: "A font weight.", letterSpacing: "Letter spacing, in em.", file: "The file the phone loads for a face and a weight." },
    },
    size: {
      is: "The size of a thing: a height, a width or a side.",
      properties: { control: "A control's height.", icon: "An icon's side.", stroke: "An icon's line weight.", dot: "A status dot's diameter.", row: "A list row's height.", avatar: "An avatar's side.", target: "The least a pointer or touch target is.", layout: "The app frame: rails, bars and insets." },
    },
    space: { is: "Padding, gaps and margins: one scale, and the gutters under `space.gutter`.", properties: null },
    radius: { is: "A corner radius, named for the thing that wears it.", properties: null },
    border: { is: "A border's width. Its colour is `color.border.*`.", properties: { width: "A border's width." } },
    motion: { is: "How things move.", properties: { duration: "How long.", easing: "The curve." } },
    elevation: { is: "Lift off the surface.", properties: { shadow: "A shadow." } },
    zIndex: { is: "Stacking order.", properties: null },
    opacity: { is: "A fade applied to a whole element.", properties: null },
    effect: { is: "A material's filter values.", properties: { glass: "Liquid Glass: blur and saturation.", scrim: "The dim layer behind a modal: its blur." } },
  },
  /** What a component token's key ends in (before a variant): the property the value is. */
  componentProperties: {
    Height: "A height.", Width: "A width.", MinHeight: "The least height.", MaxHeight: "The most height.", MinWidth: "The least width.", MaxWidth: "The most width.",
    Size: "A side or a diameter, where width and height are one.", Radius: "A corner radius.", Gap: "The space between two things.",
    Padding: "Padding on every side.", PaddingX: "Padding at both sides.", PaddingY: "Padding above and below.", PaddingLeft: "Padding at the start.", PaddingTop: "Padding above.",
    Inset: "How far in from an edge.", OffsetX: "A sideways shift (negative hangs outside).", OffsetY: "A vertical shift (negative hangs outside).", Offset: "A shift on both axes.", Overhang: "How far past an edge.",
    FontSize: "A font size.", LineHeight: "A line height.", Color: "A colour.", Shadow: "A shadow.", FontFamily: "A font family.", FontFile: "The phone's font file.",
    Dash: "The length of a dash.", Travel: "How far a part slides.", Breakpoint: "The width at which the layout changes.",
  },
  /** Words that follow the property: a size, or a state. */
  sizes: ["xxs", "xs", "sm", "md", "lg", "xl", "2xs", "3xs", "2xl", "3xl", "4xl", "5xl"],
  states: { hover: "Under the pointer.", pressed: "Held down.", focus: "Has keyboard focus.", selected: "The current or chosen one.", disabled: "Cannot be used." },
  emphasis: { subtle: "Quietest.", muted: "Quiet.", default: "The usual one: no word is also the default.", strong: "Loudest." },
  /** Words a designer may know by another name. */
  glossary: {
    "color.background": "Called surface in some systems: a fill something sits on.",
    "color.text": "Called foreground (fg): text and icons.",
    soft: "A pale wash of a colour, for a tinted surface. Text on it is `on<Colour>Soft`.",
    "on<Fill>": "The text and icon colour that reads on that fill: `color.text.onBrand` on `color.background.brand.default`.",
    lineHeight: "Called leading.",
    letterSpacing: "Called tracking.",
    scrim: "The dim layer behind a modal: a backdrop.",
    target: "The area a pointer or a finger can hit, which may be larger than what is drawn.",
    gutter: "The space between panes and around a page.",
  },
  /** A mode is a value, never a word in a name. */
  modes: { scheme: ["light", "dark"], profile: ["web", "desktop", "mobile"], os: ["android"] },
  /**
   * The 2.0 vocabulary (`semantic.ts`, `theme.css`): the standard names, unprefixed, in kebab case. A colour is a role, then the words that
   * narrow it, then what it is of that role, in this order: a form (`-soft`, `-text`, `-tint`, `-border`), a state (`-hover`, `-active`), and
   * `-foreground` for the text that reads on it. A size, a width and a type role are a role and its step.
   */
  vocabulary: {
    grammar: { color: "role[-qualifier…][-soft|-text|-tint|-border][-hover|-active][-foreground]", size: "role[-step…]", space: "one step of the space scale (3xs, 2xs, xs, sm, sm-md, md, md-lg, lg, lg-xl, xl, 2xl, 3xl, 4xl, 5xl)", width: "role[-qualifier]", other: "one kebab-case role" },
    colorRoles: {
      background: "The page.", foreground: "Body text and icons.", placeholder: "A field's placeholder.", link: "A link.", card: "A card.", popover: "A menu, a popover.", raised: "A surface lifted over the page.",
      chrome: "The window's own bars.", recessed: "A surface set into the page.", app: "Behind everything in the window.", primary: "The brand.", unread: "An unread row's wash.", secondary: "A secondary control.",
      muted: "A quiet fill.", accent: "The hover wash (the standard's accent).", highlight: "AntFabric's lavender (1.2's accent).", destructive: "A destructive action.", success: "Success.", warning: "A warning.", info: "Information.",
      border: "An edge.", input: "A field's edge.", ring: "The focus ring.", overlay: "A translucent bar over content.", scrim: "The dim layer behind a modal.", inverse: "The inverted surface (a dark toast on a light page).",
      track: "A track under a fill.", skeleton: "A loading placeholder.", glass: "Liquid Glass.", sidebar: "The sidebar set, as the standard names it.", chart: "A chart series.", data: "A data component's palette.",
      tag: "A tag's tone.", presence: "A presence dot.", identity: "A person's or an agent's colour.", find: "Words a find matched.",
    },
    colorQualifiers: ["strong", "subtle", "faint", "muted", "emphasis", "selected", "primary", "accent", "ring", "clear", "tinted", "solid", "sheen", "neutral", "brand", "success", "warning", "danger", "info", "positive", "negative", "away", "offline", "dnd", "ink", "indigo", "green", "ochre", "red", "agent", "off", "thumb", "entry", "1", "2", "3", "4", "5", "6", "7", "8"],
    forms: { soft: "A pale wash of the role.", text: "The role as text on the page, where it differs from the fill.", tint: "A tint of the role for a large area.", border: "The role's edge.", strong: "The role at its strongest." },
    roleStates: { hover: "Under the pointer.", active: "Held down, or the current one." },
    foreground: "The text and icon colour that reads on the role: `primary-foreground` on `primary`.",
    sizeRoles: { control: "A control's height.", action: "An action's height (a button's) at a size name, which a theme may set apart from control's.", field: "A field's height (a select's trigger) at a size name, which a theme may set apart from control's.", icon: "An icon's side.", avatar: "An avatar's side.", row: "A list row's height.", target: "The least a target is.", dot: "A status dot.", gutter: "The space between panes and around a page.", "top-bar":"The window's top bar.", breadcrumbs: "The breadcrumb bar.", "tab-bar":"The phone's tab bar.", "status-bar":"The phone's status bar.", "home-indicator":"The phone's home indicator inset.", segment: "A segment's height (a toggle group's, and a medium toggle's), which a theme may set apart from control's.", choice: "The row around a choice (a checkbox, a radio, a switch): the gap between its control and its words, and its padding." },
    sizeSteps: ["xxs", "xs", "sm", "md", "lg", "xl", "input", "icon", "default", "min", "pane", "page", "tag", "prefix", "trailing", "gap", "padding", "inline"],
    widthRoles: { sidebar: "The navigation column.", rail: "The icon rail.", pane: "A pane beside the content.", content: "A reading column.", dialog: "A dialog.", sheet: "A side sheet's panel.", search: "The search slot in the top bar.", tooltip: "A tooltip's bubble.", "hover-card":"A hover card." },
    widthQualifiers: ["list", "aside", "reading", "prose", "sm", "md", "auth", "min", "max"],
  },
} as const;

const SPACE_STEPS = ["3xs", "2xs", "xs", "sm", "sm-md", "md", "md-lg", "lg", "lg-xl", "xl", "2xl", "3xl", "4xl", "5xl"];

const MODE_WORDS = new Set(["light", "dark", "web", "desktop", "mobile", "mac", "windows", "linux", "browser", "ios", "android"]);

/**
 * What is wrong with a 2.0 name (`semantic.ts`), by `naming.vocabulary`; empty when nothing is. `kind` is the table it is in.
 */
export function semanticNameProblems(kind: string, name: string): string[] {
  const v = naming.vocabulary;
  const out: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) return [`"${name}" is not kebab case`];
  const words = name.split("-");
  if (words.some((w) => MODE_WORDS.has(w))) out.push("names a mode: a scheme, a platform or an OS is a value of one name, not a word in it");
  const rolesOf = (roles: object) => Object.keys(roles).sort((a, b) => b.length - a.length);
  const role = (roles: object) => rolesOf(roles).find((r) => name === r || name.startsWith(`${r}-`));
  if (kind === "color") {
    const r = role(v.colorRoles);
    if (!r) return [...out, `"${words[0]}" is not a colour role (${Object.keys(v.colorRoles).join(", ")})`];
    const rest = name === r ? [] : name.slice(r.length + 1).split("-");
    if (rest[rest.length - 1] === "foreground") rest.pop();
    if (rest.length && rest[rest.length - 1]! in v.roleStates) rest.pop();
    if (rest.length && rest[rest.length - 1]! in v.forms) rest.pop();
    for (const w of rest) if (!(v.colorQualifiers as readonly string[]).includes(w)) out.push(`"${w}" is not a qualifier, and a form, a state or "foreground" comes after the qualifiers in that order`);
    return out;
  }
  if (kind === "size") {
    const r = role(v.sizeRoles);
    if (!r) return [...out, `"${name}" does not start with a size role (${Object.keys(v.sizeRoles).join(", ")})`];
    for (const w of name === r ? [] : name.slice(r.length + 1).split("-")) if (!(v.sizeSteps as readonly string[]).includes(w)) out.push(`"${w}" is not a size step (${v.sizeSteps.join(", ")})`);
    return out;
  }
  if (kind === "space") {
    if (!SPACE_STEPS.includes(name)) out.push(`"${name}" is not a step of the space scale (${SPACE_STEPS.join(", ")})`);
    return out;
  }
  if (kind === "width") {
    const r = role(v.widthRoles);
    if (!r) return [...out, `"${name}" does not start with a width role (${Object.keys(v.widthRoles).join(", ")})`];
    const rest = name === r ? [] : name.slice(r.length + 1).split("-");
    if (rest.length > 1) out.push("a width is a role and at most one qualifier");
    for (const w of rest) if (!(v.widthQualifiers as readonly string[]).includes(w)) out.push(`"${w}" is not a width qualifier (${v.widthQualifiers.join(", ")})`);
    return out;
  }
  return out;
}

const PLATFORM_WORD = /(^|[a-z])(Android|Ios|Mac|Win|Windows|Linux|Browser)([A-Z]|$)|^(android|ios|mac|win|windows|linux|browser)([A-Z]|$)/;
const ABBREVIATION = /[a-z](H|W)$|[a-z](H|W)[A-Z]|Pad(?!ding)|(Min|Max)(H|W)(?![a-z])/;
const PROPERTY = new RegExp(`(${Object.keys(naming.componentProperties).sort((a, b) => b.length - a.length).join("|")})(?=[A-Z0-9]|$)`);
const SEGMENT = /^([a-z][A-Za-z0-9]*|[2-5]x[sl])$/;

/**
 * What is wrong with a token's name, by the rules above; empty when nothing is. An `internal` token (a picture of OS chrome) is held only
 * to the shape of its segments: it is not part of the documented vocabulary.
 */
export function tokenNameProblems(path: string): string[] {
  const out: string[] = [];
  const segments = path.split(".");
  const meta = tokenMeta(path);
  for (const s of segments) if (!SEGMENT.test(s)) out.push(`"${s}" is not a camelCase word`);
  if (meta.visibility === "internal") return out;
  if (meta.tier === "semantic") {
    const category = naming.categories[meta.group as keyof typeof naming.categories];
    if (!category) return [...out, `"${meta.group}" is not a category (${Object.keys(naming.categories).join(", ")})`];
    if (category.properties) {
      if (segments.length < 3) out.push(`a ${meta.group} token is ${meta.group}.<property>.<role>`);
      else if (!(segments[1]! in category.properties)) out.push(`"${segments[1]}" is not a property of ${meta.group} (${Object.keys(category.properties).join(", ")})`);
    }
    if (segments.slice(1).some((s) => PLATFORM_WORD.test(s))) out.push("names a platform: a platform is a mode of one token, not a word in its name");
    return out;
  }
  if (segments.length !== 2) out.push("a component token is <componentId>.<key>, one camelCase key");
  const key = segments[segments.length - 1]!;
  if (ABBREVIATION.test(key)) out.push(`"${key}" abbreviates a word (Height, Width, Padding, PaddingX)`);
  if (!PROPERTY.test(key[0]!.toUpperCase() + key.slice(1))) out.push(`"${key}" does not say what the value is (${Object.keys(naming.componentProperties).slice(0, 8).join(", ")}, …)`);
  return out;
}

/** `naming.json`: the vocabulary and the groups, for a tool or an agent that has to read or write a token name. */
export function namingJson(): string {
  const groups = Object.fromEntries(Object.entries(tokenRegistry).map(([name, g]) => [name, { tier: g.tier, ...(g.owners ? { components: g.owners } : {}), ...(g.visibility === "internal" ? { visibility: "internal" } : {}) }]));
  return `${JSON.stringify({ $description: "How AntFabric UI's design tokens are named. Generated by `pnpm tokens:build` from packages/core/src/naming.ts and token-registry.ts; `pnpm check names` holds every token to it.", grammar: { semantic: "category.property.role", component: "componentId.partPropertyVariant", cssVariable: "--af- + the path in kebab case", figmaVariable: "the path with / for ." }, ...naming, groups }, null, 2)}\n`;
}

/** `GLOSSARY.md`: the same vocabulary for a person, every word once. Written by `pnpm tokens:build`; `pnpm check names` fails when it is stale. */
export function glossaryMd(): string {
  const table = (head: [string, string], rows: [string, string][]) => [`| ${head[0]} | ${head[1]} |`, "|---|---|", ...rows.map(([a, b]) => `| \`${a}\` | ${b} |`)].join("\n");
  const families = Object.entries(tokenRegistry).filter(([, g]) => g.tier === "component" && (g.owners?.length ?? 0) > 1 && g.visibility !== "internal");
  return [
    "# Token glossary",
    "",
    "Every word a token name is made of, once. Generated by `pnpm tokens:build` from `packages/core/src/naming.ts`: do not edit it. The same data is `/naming.json`; `pnpm describe tokens --find \"<words>\"` searches the tokens and `pnpm describe tokens --explain <path>` reads one name back.",
    "",
    "## How a name is built",
    "",
    "| Tier | Shape | Examples |",
    "|---|---|---|",
    "| Semantic | `category.property.role` | `color.text.muted`, `size.control.md`, `font.lineHeight.body` |",
    "| Component | `componentId.partPropertyVariant` | `chip.removeSize`, `select.panelMaxHeight`, `chart.gridColor` |",
    "",
    "The CSS variable is `--af-` plus the path in kebab case (`--af-color-text-muted`). In Figma the variable is the path with `/`. A mode (light, dark; web, desktop, mobile, Android) is never part of a name.",
    "",
    "## Tiers",
    "",
    table(["Tier", "What it is"], Object.entries(naming.tiers)),
    "",
    "## Categories and their properties",
    "",
    ...Object.entries(naming.categories).flatMap(([name, c]) => [`### \`${name}\``, "", c.is, "", ...(c.properties ? [table(["Property", "What it holds"], Object.entries(c.properties).map(([k, v]) => [`${name}.${k}`, v])), ""] : [])]),
    "## What a component token's key ends in",
    "",
    table(["Word", "The value is"], Object.entries(naming.componentProperties).map(([k, v]) => [k, v])),
    "",
    "## Sizes, states and emphasis",
    "",
    `Sizes: ${naming.sizes.map((x) => `\`${x}\``).join(", ")}.`,
    "",
    table(["State", "When"], Object.entries(naming.states)),
    "",
    table(["Emphasis", "Meaning"], Object.entries(naming.emphasis)),
    "",
    "## Other words for the same thing",
    "",
    table(["Here", "Elsewhere"], Object.entries(naming.glossary)),
    "",
    "## The 2.0 vocabulary",
    "",
    "The standard names, unprefixed, in kebab case (`packages/core/src/semantic.ts`, served as `theme.css` and `semantic.json`); each is an alias of the 1.2 token above it. A colour is `" +
      naming.vocabulary.grammar.color +
      "`; a size `" +
      naming.vocabulary.grammar.size +
      "`; a width `" +
      naming.vocabulary.grammar.width +
      "`.",
    "",
    table(["Colour role", "What it paints"], Object.entries(naming.vocabulary.colorRoles)),
    "",
    table(["Form or state", "Meaning"], [...Object.entries(naming.vocabulary.forms), ...Object.entries(naming.vocabulary.roleStates), ["foreground", naming.vocabulary.foreground]]),
    "",
    `Qualifiers: ${naming.vocabulary.colorQualifiers.map((x) => `\`${x}\``).join(", ")}.`,
    "",
    table(["Size role", "What it sizes"], Object.entries(naming.vocabulary.sizeRoles)),
    "",
    `Size steps: ${naming.vocabulary.sizeSteps.map((x) => `\`${x}\``).join(", ")}.`,
    "",
    table(["Width role", "What it is"], Object.entries(naming.vocabulary.widthRoles)),
    "",
    `Width qualifiers: ${naming.vocabulary.widthQualifiers.map((x) => `\`${x}\``).join(", ")}.`,
    "",
    "## Component families",
    "",
    "A component token's group is the camelCase of its component's docs id. These groups are shared by several components:",
    "",
    table(["Group", "Components"], families.map(([name, g]) => [name, g.owners!.join(", ")])),
    "",
  ].join("\n");
}
