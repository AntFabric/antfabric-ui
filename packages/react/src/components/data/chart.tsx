import { createContext, useContext, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Legend as RechartsLegend, Tooltip as RechartsTooltip } from "recharts";
import { CHART_HEIGHT_STEPS, SCALE_STEP, useStrings, type ChartHeight, type KitStrings } from "@antfabric/ui-core";
import { chartColors, chartLabels, chartVars, payloadTip, seriesColors, useSeries, type ChartConfig, type ChartFormatter, type ChartPayloadItem, type Series, type Tip } from "@antfabric/ui-core/chart";
import { usePlatform } from "../../platform";
import { ChartFrame } from "../../data/frame";
import { Legend } from "../../data/legend";
import { rechartsTheme, useChartTokens, useReducedMotion } from "../../data/theme";
import { TipCard } from "../../data/tooltip";

export type { ChartConfig, ChartHeight };

/** What a chart's parts read from the ChartContainer around them: the config, each key's colour and name, and the plot's size. */
export interface ChartContextValue {
  config: ChartConfig;
  /** Each key's plain colour: the config's, or the palette's at the key's place. */
  colors: Record<string, string>;
  /** Each key's name for people. */
  labels: Record<string, string>;
  width: number;
  height: number;
}

const ChartContext = createContext<ChartContextValue | null>(null);

/** The config, colours, names and size of the ChartContainer around the caller, or null outside one. */
export function useChart(): ChartContextValue | null {
  return useContext(ChartContext);
}

/** A plot's height in px from its length on the scale (`md` is `h-60`, 240). */
export const chartHeight = (height: ChartHeight): number => CHART_HEIGHT_STEPS[height] * SCALE_STEP;

export interface ChartProps extends Omit<ComponentProps<"div">, "children" | "role"> {
  /** Each series key's name, icon and colour: `{ fabric: { label: "Fabric" }, people: { label: "People", color: "#…" } }`. A key with no colour takes the palette's at its place. */
  config?: ChartConfig;
  /** The plot's height, a step of the 4px scale: "60" is 240, "45" is 180. */
  height?: ChartHeight;
  /** The plot grows with its content (a ring over its key), and `height` is the least it has. */
  grow?: boolean;
  /** What the chart is, for a screen reader: the figure's name. A sentence that says what the data shows reads best. */
  label: string;
  /** Grey bars in place of the plot, from the kit's Skeleton; the figure is `aria-busy`. */
  loading?: boolean;
  /** Nothing to draw: the empty state in place of the plot. */
  empty?: boolean;
  /** The data failed: the error state in place of the plot. `true` says the kit's words; a string is the state's title. */
  error?: boolean | string;
  /** The empty state's title. */
  emptyTitle?: string;
  /** The line under the empty state's title. */
  emptyLine?: string;
  /** The line under the error state's title. */
  errorLine?: string;
  /** This container's built-in text over the tree's and the English defaults. */
  strings?: Partial<KitStrings["chart"]>;
  /** The plot: a function of the size the container measured (recharts takes numbers), or anything to draw as it is. */
  children?: ReactNode | ((size: { width: number; height: number }) => ReactNode);
  /** Classes over the figure, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The figure a chart is drawn in. It measures its width (a fixed width on the server and before it has laid out, so the first render is the same
 * everywhere), gives the plot its height on the scale, names the figure, and stands in for the plot while it loads, when there is nothing to draw
 * and when the data failed. Its config names and colours each series: the parts read it, the colours are `--color-<key>` on the figure for a
 * product's own SVG or HTML, and the plain colour of each key is what a library is handed.
 *
 *   const config = { fabric: { label: "Fabric" } };
 *   const colors = chartColors(config, seriesColors(useChartTokens()));
 *   <ChartContainer config={config} label="Resolved by team">
 *     {({ width, height }) => (
 *       <BarChart width={width} height={height} data={rows}>
 *         <Bar dataKey="fabric" fill={colors.fabric} />
 *         <ChartTooltip />
 *       </BarChart>
 *     )}
 *   </ChartContainer>
 */
export function Chart({ config = {}, height = "60", grow = false, label, loading = false, empty = false, error = false, emptyTitle, emptyLine, errorLine, strings, children, className, style, ...props }: ChartProps) {
  const str = useStrings("chart", strings);
  const tk = useChartTokens();
  const { scheme } = usePlatform();
  const colors = chartColors(config, seriesColors(tk), scheme);
  const labels = chartLabels(config);
  const px = chartHeight(height);
  return (
    <ChartFrame
      {...props}
      height={px}
      scale={height}
      grow={grow}
      label={label}
      loading={loading}
      empty={empty}
      emptyTitle={emptyTitle ?? str("empty")}
      emptyLine={emptyLine ?? str("emptyLine")}
      error={error === false ? undefined : error === true ? str("error") : error}
      errorLine={errorLine ?? str("errorLine")}
      loadingLabel={str("loadingChart")}
      className={className}
      // The config's colours as variables, for the product's own drawing; the kit's parts and the library take the plain colours.
      style={{ ...(chartVars(colors) as CSSProperties), ...style }}
    >
      {(width, h) => (
        <ChartContext.Provider value={{ config, colors, labels, width, height: h }}>{typeof children === "function" ? children({ width, height: h }) : children}</ChartContext.Provider>
      )}
    </ChartFrame>
  );
}

/** shadcn's name for the root: the same component as `Chart`. */
export const ChartContainer = Chart;
export type ChartContainerProps = ChartProps;

export interface ChartTooltipContentProps {
  /** The card's rows, worked out by the caller (`tipRows`). Left out, they come from what the library hands the content (`payload`, `label`) and the config. */
  tip?: Tip;
  /** The label of the total's row, for a tip that has one (a stack). */
  totalLabel?: string;
  /** What recharts hands a tooltip's content: whether it is showing, the series under the pointer, and the category. */
  active?: boolean;
  payload?: readonly ChartPayloadItem[];
  label?: string | number;
  /** The row's field that names each item's config key (shadcn's `nameKey`): a pie's segment name, since its `dataKey` is its value field. */
  nameKey?: string;
  /** The config key (or the row's field) whose label is the card's title, instead of the category (shadcn's `labelKey`). */
  labelKey?: string;
  /** Prints a row's value (shadcn's signature, returning the text): `(value, name, item, index, payload)`. Left out, the value as it is. */
  formatter?: ChartFormatter;
  /** Classes over the card, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The tooltip's card: the category, then a row per series (its swatch, name and value) and a stack's total. Drawn in the chart's tooltip colours,
 * which have no utility, from the resolved tokens, as the libraries draw. Give it `tip`, or put it in `ChartTooltip` and it reads recharts' payload
 * through the config.
 */
export function ChartTooltipContent({ tip, totalLabel, active = true, payload, label, nameKey, labelKey, formatter, className, style }: ChartTooltipContentProps) {
  const chart = useChart();
  const card = tip ?? (active && payload?.length ? payloadTip(String(label ?? ""), payload, chart?.config ?? {}, chart?.colors ?? {}, { nameKey, labelKey, formatter }) : null);
  return card ? <TipCard tip={card} totalLabel={totalLabel} className={className} style={style} /> : null;
}

export interface ChartTooltipProps extends ComponentProps<typeof RechartsTooltip> {
  /** The card recharts draws for the point under the pointer. Left out, `<ChartTooltipContent />`, which reads the payload through the config. */
  content?: ComponentProps<typeof RechartsTooltip>["content"];
  /** What marks the point under the pointer: the dashed crosshair (the default), or a wash behind a bar (`rechartsTheme(…).cursor.bar`). */
  cursor?: ComponentProps<typeof RechartsTooltip>["cursor"];
}

/**
 * recharts' Tooltip with the kit's look: the glide between points, the dashed crosshair, and the card (`ChartTooltipContent`). Put it inside a
 * recharts chart; any prop recharts' Tooltip takes overrides the kit's.
 */
export function ChartTooltip(props: ChartTooltipProps) {
  const theme = rechartsTheme(useChartTokens(), useReducedMotion());
  return <RechartsTooltip {...theme.tooltip} content={<ChartTooltipContent />} {...props} />;
}

export interface ChartLegendContentProps {
  /** The chart's series (`useSeries`), which the keys toggle. Left out, the keys are the config's, and their state is `hidden`. */
  series?: Series;
  /** The keys turned off, when there is no `series`. Left out, the legend keeps its own, starting with every key on. */
  hidden?: string[];
  /** Called with every key that is off after a press, when there is no `series`. The last one showing cannot be turned off. */
  onHiddenChange?: (hidden: string[]) => void;
  /** Each key's name (default the config's, else the key). */
  labels?: Record<string, string>;
  /** What a screen reader calls the group of toggles ("Series"). */
  label: string;
  /** Each key draws its series' dash and marker (`true`), or its swatch in the series' texture (`"texture"`), as the plot draws them. */
  marks?: boolean | "texture";
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The series key: a toggle per series, struck through while it is off. One series needs no key, so it draws nothing; the last one showing cannot be turned off. */
export function ChartLegendContent({ series, hidden, onHiddenChange, labels, label, marks = false, className, style }: ChartLegendContentProps) {
  const chart = useChart();
  const keys = Object.keys(chart?.config ?? {});
  const own = useSeries(keys, keys.map((k) => chart?.colors[k] ?? ""), { hidden, onHiddenChange });
  return <Legend series={series ?? own} labels={labels ?? chart?.labels ?? {}} label={label} marks={marks} className={className} style={style} />;
}

export interface ChartLegendProps extends ComponentProps<typeof RechartsLegend> {
  /** What the key draws: a ChartLegendContent given the chart's series. */
  content?: ComponentProps<typeof RechartsLegend>["content"];
}

/** recharts' Legend, for a product that wants the key inside the plot: give it `content` (a ChartLegendContent with the chart's series). */
export function ChartLegend(props: ChartLegendProps) {
  return <RechartsLegend {...props} />;
}
