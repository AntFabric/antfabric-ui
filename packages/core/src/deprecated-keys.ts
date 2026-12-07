/**
 * The theme keys nothing reads. Since 2.0 every component draws from its spec's classes (`variants/`), so the component-tier tokens 1.2's
 * recipes read are still in `tokens.ts`, still accepted by `defineTheme` and still written as variables by `themeCss`, but no component reads
 * them: a theme that sets one changes nothing anyone sees. Each is deprecated in 2.11.0 and goes in 3.0.0; until then nothing about it moves
 * (its variable is written, a theme's id and every render stay as they were).
 *
 *   deprecatedKeys   the keys, by group, each sorted: `pnpm check readers` holds this list to exactly the leaves the reader scan
 *                    (`apps/catalogue/scripts/token-readers.ts`) finds no reader of, less `keptUnread`
 *   keptUnread       semantic roles nothing in the kit reads that stay: the vocabulary is an app's to read too, so each says why
 *   instead          what to write instead, by path, then by group, then from the group's owners in `token-registry.ts`
 *
 * `defineTheme` warns once per key (development only) when a theme's own `tokens` set one, `pnpm tokens:build` writes each note into
 * `tokens.ts` as `@deprecated` (so the published types strike it through), into `tokens.json` as `$deprecated` and into MIGRATION-2.0.md.
 * Hand-written, and not exported from the package's index.
 */

import { pascal } from "./format";
import { tokenRegistry } from "./token-registry";
import { cssVarName } from "./vars";

/** The version that deprecates the keys below, and the one that removes them. */
export const KEYS_DEPRECATED_IN = "2.11.0";
export const KEYS_REMOVED_IN = "3.0.0";

/** Every theme key nothing reads, by group (the path is `<group>.<key>`), groups and keys sorted. */
export const deprecatedKeys: Readonly<Record<string, readonly string[]>> = {
  agentSteps: ["iconSize", "markerSize"],
  breadcrumbs: ["crumbMaxWidth", "recordingDotSize", "recordingGap"],
  button: ["iconSizeLg", "iconSizeMd", "iconSizeSm", "labelFontSizeLg", "labelFontSizeMd", "labelFontSizeSm"],
  chart: ["donutSize", "gaugeWidth", "keyWidth", "partMinWidth", "ringSize", "ruleHeight", "sideWidth", "splitGap", "splitHeight", "splitMinWidth", "tabMinWidth"],
  checkbox: ["tickSize"],
  chip: ["maxWidth", "paddingX"],
  choice: ["dotSize", "pillGap", "ringOffsetY", "ringWidth"],
  commandPalette: ["fieldPaddingY", "listMaxHeight", "optionPaddingX", "slotSize", "width"],
  connectionBanner: ["actionHeight", "paddingY"],
  contextMenu: ["emojiFontSize", "emojiGridFontSize", "sceneOffsetX"],
  dialog: ["actionMinWidth", "bodyGap", "bodyMaxHeight", "iconSize"],
  fab: ["markSize", "size"],
  hoverCard: ["avatarSize", "guestHeight", "guestPaddingX", "headGap", "presenceDotSize"],
  inAppBanner: ["dismissInset", "width"],
  kpi: ["cardTrendHeight", "chipSize", "meterCompactWidth", "meterHeight", "meterMinWidth", "tileBarsWidth", "tileTrendHeight", "tileTrendWidth"],
  menu: ["rowHeightCoarse", "width", "widthContext"],
  mobileHeader: ["largeTitleLineHeight", "rowMinHeight", "titleInset"],
  navRail: ["badgeOffsetX", "badgeOffsetY", "chipHeight", "itemSize", "logoFontSize", "logoRadius", "logoSize", "widthOpen"],
  notificationItem: ["kindBadgeRadius", "kindBadgeSize", "metaGap", "textGap", "tileSize"],
  notificationSchedule: ["noteMaxWidth", "width"],
  osBadge: ["androidDot", "androidDotInset", "browserFavicon", "browserFaviconLabel", "browserFaviconRadius", "browserHang", "browserStripW", "browserTabH", "browserTabW", "iosHangX", "iosHangY", "iosPadX", "iosSize", "iosTilePadX", "iosTilePadY", "linuxH", "linuxHangX", "linuxHangY", "linuxLabel", "linuxMinW", "linuxPadX", "macHangX", "macHangY", "macIconRadius", "macIconSize", "macRunDot", "macSize", "winBarH", "winBarW", "winButtonSize", "winHangX", "winHangY", "winPadX", "winSize", "winTaskbarH"],
  osHeader: ["androidHomeBarH", "androidHomeBarW", "androidNavH", "iosHomeBarH", "iosHomeBarW", "islandH", "islandTop", "islandW", "punchSize", "punchTop"],
  osMenu: ["linuxItemH", "macBarH", "macDropPad", "macDropRadius", "macDropTop", "macGlassRadius", "macItemH", "macTitleH", "macTitlePadX", "winFlyoutLeft", "winFlyoutTop", "winRadius"],
  osNotification: ["androidFieldH", "androidFieldRadius", "androidIconSize", "androidRadius", "badgeEdge", "badgeSize", "browserActionH", "closeHang", "fieldH", "iconSize", "iosActionRadius", "iosBody", "iosControlH", "iosFieldRadius", "iosHairline", "iosHeader", "iosIconSize", "iosLine", "iosMenuRadius", "iosMenuW", "iosRadius", "iosTime", "linuxActionH", "macActionH", "macIconSize", "sendSize", "sliverFarH", "sliverH", "w", "winSendSize"],
  osTray: ["glyph", "linuxBarH", "linuxRowH", "macRowH", "sheetW", "statusBarH", "statusGap", "statusItemH", "submenuTop", "winRowH", "winTaskbarH"],
  osWindow: ["linuxCaption", "macLight", "macLightsInset", "macLightsW", "winCaptionW"],
  permissionPrompt: ["addressHeight", "lockSize", "tileSize", "width"],
  questionPanel: ["argKeyMinWidth", "argsMaxHeight", "confirmInset", "detailsMaxHeight", "elbowHeight", "elbowRadius", "elbowWidth", "keySize", "maxWidth"],
  radioGroup: ["cardMinWidth"],
  segmentedControl: ["cardInset", "countSize", "paddingX"],
  select: ["chipHeight", "chipPaddingLeft", "dotGap", "linkHeight", "linkPaddingX", "paddingLeftSm", "panelMaxHeight", "panelMinWidth", "panelPadding", "triggerGap"],
  sessionState: ["proseMaxWidth", "tileSize", "width"],
  sheet: ["contentMinHeight", "titleLineHeight"],
  sidebarSection: ["hashWidth", "sectionGap", "sectionHeaderHeight", "sectionPaddingTop"],
  switch: ["thumbSize", "trackHeight", "trackPadding", "trackWidth"],
  tabBar: ["badgeOffsetX", "itemHeight", "itemSizeSqueezed", "labelLineHeight", "labelMaxWidth"],
  table: ["cellPaddingX", "checkWidth", "denseRowHeight", "dividerColor", "headHeight", "headerColor", "rowHeight", "rowHoverColor", "rowSelectedColor", "sparkHeight", "sparkWidth"],
  tabs: ["countSize", "indicatorRadius"],
  thinkingIndicator: ["cellRadius", "cellSize", "markWidth", "maxWidth"],
  tooltip: ["kbdFontSize", "kbdHeight", "paddingX", "paddingY"],
  updateBanner: ["bannerWidth", "buttonSize", "cardPaddingX", "cardPaddingY", "cardWidth", "dotInset", "versionTileSize"],
  workspaceSwitcher: ["badgeOffsetX", "badgeOffsetY", "markerOffsetY", "markerRadius", "markerWidth", "menuRowHeight", "menuWidth", "tileRadius", "tileRingWidth"],
};

/** Semantic roles nothing in the kit reads, kept: a role is public vocabulary an app reads too (`t.radius.none`, `var(--af-radius-none)`). */
export const keptUnread: Readonly<Record<string, string>> = {
  "elevation.shadow.none": "The flat step of the elevation scale: the name an app gives a surface with no shadow, beside `shadow.card` and `shadow.menu`.",
  "radius.none": "The scale's square corner, so a square corner has a name an app can read beside `radius.card`.",
  "size.layout.phoneCard": "A phone card's width (a 393pt screen less 16 each side): layout an app reads for its own cards.",
};

/** What one OS picture's key says: the kit draws the operating system's chrome as it is, so nothing in it is a theme's. */
const OS_PICTURE = "A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern).";

/** What to write instead of a key, by its path (first) or its group. One that names nothing listed fails `pnpm check readers`. */
export const instead: { readonly byPath: Readonly<Record<string, string>>; readonly byGroup: Readonly<Record<string, string>> } = {
  byPath: {
    "button.iconSizeLg": "Button lg draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size.",
    "button.iconSizeMd": "Button md draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size.",
    "button.iconSizeSm": "Button sm draws its icon `size-icon-sm` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.sm`, which moves every icon of that size.",
    "button.labelFontSizeLg": "Button lg draws its label `text-size-body-sm` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.bodySm`, which moves every text of that role.",
    "button.labelFontSizeMd": "Button md draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role.",
    "button.labelFontSizeSm": "Button sm draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role.",
    "chart.donutSize": "DonutChart's size is its `size` prop (`\"50\"` is `size-50`, 200): pass another step.",
    "chart.gaugeWidth": "GaugeChart's width is its `size` prop (`\"70\"` is `w-70`, 280): pass another step.",
    "chart.ringSize": "GoalRings' size is its `size` prop (`\"47\"` is `size-47`, 188): pass another step.",
    "connectionBanner.actionHeight": "ConnectionBanner's retry is `h-action-inline`: set the role `size.control.actionInline` (it moves every inline action), or give the part a `className`.",
    "dialog.actionMinWidth": "DialogFooter makes each button at least `*:min-w-28` (112): give it `className=\"*:min-w-32\"`, or one Button its own `min-w-*`.",
    "dialog.bodyMaxHeight": "DialogBody scrolls past `max-h-70` (280): give it `className=\"max-h-140\"`, or a theme `vars` value and `max-h-(--ds-dialog-body)` over it.",
    "questionPanel.maxWidth": "QuestionPanel is at most `max-w-170` (680): give it a `className`.",
    "table.cellPaddingX": "TableHead and TableCell pad `ps-3 pe-3` (12): restyle them with `className`.",
    "table.checkWidth": "The selection column's TableHead and TableCell are `w-10` (40): restyle them with `className`.",
    "table.denseRowHeight": "A `dense` table's TableCell is `h-9` (36): restyle it with `className`.",
    "table.dividerColor": "A row's rule is `border-b-border`: set `color.border.subtle` in the theme (it moves every subtle edge), or give one table's parts a `className`.",
    "table.headHeight": "TableHead is `h-9` (36): restyle it with `className`.",
    "table.headerColor": "TableHead fills `bg-recessed`: set `color.background.recessed` in the theme (it moves every recessed surface), or give one table's parts a `className`.",
    "table.rowHeight": "TableCell is `h-11` (44): restyle it with `className`.",
    "table.rowHoverColor": "A row's cells fill `group-hover/row:bg-accent` under the pointer: set `color.background.hover` (it moves every hover fill), or give one table's parts a `className`.",
    "table.rowSelectedColor": "A selected row's cells fill `bg-data-accent-soft`: set `color.background.data.accentSoft` (it moves every surface on it), or give one table's parts a `className`.",
    "thinkingIndicator.maxWidth": "ThinkingIndicator is at most `max-w-120` (480): give it a `className`.",
  },
  byGroup: {
    chart: "The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one.",
    kpi: "The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern).",
    osBadge: OS_PICTURE,
    osHeader: OS_PICTURE,
    osMenu: OS_PICTURE,
    osNotification: OS_PICTURE,
    osTray: OS_PICTURE,
    osWindow: OS_PICTURE,
    sheet: "Sheet, Drawer and the phone's sheets draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern).",
  },
};

const ownersText = (group: string): string => {
  const names = (tokenRegistry[group]?.owners ?? []).map(pascal);
  if (!names.length) return "Nothing in the kit draws this since 2.0: restyle the part with `className` (`classNames` on a pattern).";
  const list = names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `${list} ${names.length === 1 ? "draws this from its spec's" : "draw this from their specs'"} classes: restyle the part with \`className\` (\`classNames\` on a pattern).`;
};

// Built on first use: the module does nothing when it loads, so a production build that never calls it drops it whole.
let listed: Set<string> | undefined;

/** Whether a token path (`dialog.bodyMaxHeight`) is a deprecated key. */
export const isDeprecatedKey = (path: string): boolean => (listed ??= new Set(Object.entries(deprecatedKeys).flatMap(([group, keys]) => keys.map((k) => `${group}.${k}`)))).has(path);

/** What to write instead of a deprecated key. */
export const insteadOf = (path: string): string => instead.byPath[path] ?? instead.byGroup[path.split(".")[0]!] ?? ownersText(path.split(".")[0]!);

const removed = KEYS_REMOVED_IN.replace(/\.0$/, "");
/** The one-line note a deprecated key carries in the types, `tokens.json` and the docs: that nothing reads it, and what to write instead. */
export const deprecatedKeyNote = (path: string): string => `Nothing reads it since 2.0 (removed in ${removed}). ${insteadOf(path)}`;

// Safe where there is no `process` (a browser build that does not replace it): no warning there.
declare const process: { env?: { NODE_ENV?: string } } | undefined;
const isDev = (): boolean => {
  try {
    return process?.env?.NODE_ENV !== "production";
  } catch {
    return false;
  }
};
let warned: Set<string> | undefined;

/**
 * Says, once per key per page and only in development, that a theme sets a key nothing reads: the theme, the layer, the path, its variable
 * (still written) and what to write instead. `defineTheme` calls it behind a test a production build folds away; this guard is the second.
 */
export function warnDeprecatedKey(theme: string, layer: string, path: string): void {
  warned ??= new Set();
  if (warned.has(path) || !isDev()) return;
  warned.add(path);
  console.warn(
    `[antfabric-ui] defineTheme(${JSON.stringify(theme)}): ${layer} sets ${path}, which no component reads since 2.0, so it draws nothing ` +
      `(deprecated in ${KEYS_DEPRECATED_IN}, removed in ${KEYS_REMOVED_IN}; its variable ${cssVarName(path)} is still written). Instead: ${insteadOf(path)}`,
  );
}
