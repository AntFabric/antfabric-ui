/**
 * A chart's config (shadcn's `ChartConfig`): what each series key is called, the icon beside it and its colour. Both kits read it the same way:
 * a key with no colour takes the palette's colour at its place (`chart.series1Color` … `series8`, wrapping after eight), so a config of labels
 * alone draws the kit's own series colours. The colour a library is handed is always a plain colour, never a variable.
 */
import type { IconName } from "../items";
import type { Tip } from "./tip";

/** One series key: its name for people, an icon for its legend entry, and a plain colour, or one per scheme (a palette colour when left out). */
export interface ChartConfigEntry<Icon = unknown> {
  label?: string;
  icon?: Icon;
  color?: string;
  /** A colour per scheme (shadcn's `theme`), for a key whose colour is not the palette's: `{ light: "#0177ff", dark: "#3b95f0" }`. */
  theme?: { light: string; dark: string };
}

export type ChartConfigOf<Icon = unknown> = Record<string, ChartConfigEntry<Icon>>;

/** The config both kits take: an icon is a lucide name or the icon component. */
export type ChartConfig = ChartConfigOf<IconName>;

/** Each key's colour in this scheme: its own, its scheme's (`theme`), or the palette's at the key's place in the config. */
export function chartColors(config: ChartConfigOf, palette: readonly string[], scheme: "light" | "dark" = "light"): Record<string, string> {
  return Object.fromEntries(Object.keys(config).map((key, i) => [key, config[key]!.color ?? config[key]!.theme?.[scheme] ?? palette[i % palette.length]!]));
}

/** Each key's name for people: its label, or the key itself. */
export function chartLabels(config: ChartConfigOf): Record<string, string> {
  return Object.fromEntries(Object.keys(config).map((key) => [key, config[key]!.label ?? key]));
}

/**
 * The config's colours as CSS custom properties (`--color-<key>`), which the web's ChartContainer sets on its figure so a product's own SVG or
 * HTML inside it can read `var(--color-<key>)`. A key that is not a CSS identifier's tail is left out.
 */
export function chartVars(colors: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(colors).filter(([key]) => /^[A-Za-z0-9_-]+$/.test(key)).map(([key, color]) => [`--color-${key}`, color]));
}

/** What a chart library hands a tooltip or a legend for one series: its key, its name, its value, its colour and the row it came from. */
export interface ChartPayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: unknown;
  color?: string;
  /** The row the point was drawn from (recharts' `payload` of an item). */
  payload?: Record<string, unknown>;
}

/** shadcn's `formatter`: prints one row's value, given its value, its name, the item, its place and the whole payload. */
export type ChartFormatter = (value: unknown, name: string, item: ChartPayloadItem, index: number, payload: readonly ChartPayloadItem[]) => string;

/**
 * The config key a payload item is (shadcn's lookup): the row's `nameKey` field when one is given; else its `dataKey` when the config has it; else
 * its name. A pie's `dataKey` is its value field, so its segments are found by their name (or by `nameKey`).
 */
export function payloadKey(item: ChartPayloadItem, config: ChartConfigOf, nameKey?: string): string {
  if (nameKey) {
    const own = item.payload?.[nameKey] ?? (item as Record<string, unknown>)[nameKey];
    if (own != null) return String(own);
  }
  const data = item.dataKey == null ? undefined : String(item.dataKey);
  if (data !== undefined && data in config) return data;
  if (item.name != null && String(item.name) in config) return String(item.name);
  return data ?? String(item.name ?? "");
}

/** The series colours a ready-made chart draws in: each key's config colour (or its scheme's), else the palette's at the key's place. */
export function configColors(keys: readonly string[], config: ChartConfigOf | undefined, palette: readonly string[], scheme: "light" | "dark" = "light"): string[] {
  return keys.map((key, i) => config?.[key]?.color ?? config?.[key]?.theme?.[scheme] ?? palette[i % palette.length]!);
}

/** A ready-made chart's names for its keys: its `labels`, with the config's labels over them. */
export function configLabels(labels: Record<string, string>, config?: ChartConfigOf): Record<string, string> {
  const out = { ...labels };
  for (const [key, entry] of Object.entries(config ?? {})) if (entry.label !== undefined) out[key] = entry.label;
  return out;
}

export interface PayloadTipOptions {
  /** The row's field that names each item's config key (a pie's segment name). */
  nameKey?: string;
  /** The config key, or the row's field, whose label is the card's title instead of the category. */
  labelKey?: string;
  formatter?: ChartFormatter;
}

/**
 * A tooltip's rows from what the library hands it (recharts' `payload`) and the config: each row is named and coloured by the config when it has
 * the key, and its value is printed by `formatter` (the value as it is when left out).
 */
export function payloadTip(title: string, payload: readonly ChartPayloadItem[], config: ChartConfigOf, colors: Record<string, string>, { nameKey, labelKey, formatter }: PayloadTipOptions = {}): Tip {
  const head = labelKey ? (config[labelKey]?.label ?? String(payload[0]?.payload?.[labelKey] ?? title)) : title;
  return {
    title: head,
    rows: payload.map((item, i) => {
      const key = payloadKey(item, config, nameKey);
      const name = config[key]?.label ?? String(item.name ?? key);
      return { key, label: name, value: formatter ? formatter(item.value, name, item, i, payload) : String(item.value ?? ""), color: colors[key] ?? item.color ?? "" };
    }),
    total: null,
  };
}
