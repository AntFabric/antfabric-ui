/**
 * A chart's config (shadcn's `ChartConfig`): what each series key is called, the icon beside it and its colour. Both kits read it the same way:
 * a key with no colour takes the palette's colour at its place (`chart.series1Color` … `series8`, wrapping after eight), so a config of labels
 * alone draws the kit's own series colours. The colour a library is handed is always a plain colour, never a variable.
 */
import type { IconName } from "../items";
import type { Tip } from "./tip";

/** One series key: its name for people, an icon for its legend entry, and a plain colour (a palette colour when left out). */
export interface ChartConfigEntry<Icon = unknown> {
  label?: string;
  icon?: Icon;
  color?: string;
}

export type ChartConfigOf<Icon = unknown> = Record<string, ChartConfigEntry<Icon>>;

/** The config both kits take: an icon is a lucide name or the icon component. */
export type ChartConfig = ChartConfigOf<IconName>;

/** Each key's colour: its own, or the palette's at the key's place in the config. */
export function chartColors(config: ChartConfigOf, palette: readonly string[]): Record<string, string> {
  return Object.fromEntries(Object.keys(config).map((key, i) => [key, config[key]!.color ?? palette[i % palette.length]!]));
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

/** What a chart library hands a tooltip or a legend for one series: its key, its name, its value and its colour. */
export interface ChartPayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: unknown;
  color?: string;
}

/**
 * A tooltip's rows from what the library hands it (recharts' `payload`) and the config: each row is named and coloured by the config when it has
 * the key, and its value is printed by `format` (the value as it is when left out).
 */
export function payloadTip(title: string, payload: readonly ChartPayloadItem[], config: ChartConfigOf, colors: Record<string, string>, format: (value: unknown) => string = (v) => String(v ?? "")): Tip {
  return {
    title,
    rows: payload.map((item, i) => {
      const key = String(item.dataKey ?? item.name ?? i);
      return { key, label: config[key]?.label ?? String(item.name ?? key), value: format(item.value), color: colors[key] ?? item.color ?? "" };
    }),
    total: null,
  };
}
