import { useState, type ReactNode } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { chartSpec, defineVariants, type ChartHeight } from "@antfabric/ui-core";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../components/feedback/empty";
import { Icon } from "../lib/icon";
import { slotProps } from "../lib/part-classes";
import { nativeClasses } from "../lib/utils";
import { LoadingBars } from "./loading";

/* structural: the width a chart has on the server and until it is measured, so its first render is the same everywhere */
const DEFAULT_WIDTH = 520;

/**
 * The width of the view `onLayout` is put on, kept as it changes: `[width, onLayout]`. `initial` is what the first render (and the
 * server) uses, so a chart's first render is the same everywhere. For a visual that takes its parent's width (a trend bled into a card).
 */
export function useWidth(initial = DEFAULT_WIDTH): [number, (e: LayoutChangeEvent) => void] {
  const [width, setWidth] = useState(initial);
  return [width, (e) => setWidth(Math.max(0, Math.round(e.nativeEvent.layout.width)))];
}

const chart = defineVariants(chartSpec, { merge: nativeClasses });

export interface ChartFrameProps {
  /** The plot's height, in points. With `grow` it is the least the plot has. */
  height: number;
  /** The same height as a length on the scale: the body and the state box take its class (`h-60`) instead of a height in points. */
  scale?: ChartHeight;
  /** The plot takes the height its content needs (a ring with a list that may be longer than it), and `height` is the least. The loading and empty states keep `height`. */
  grow?: boolean;
  /** The plot holds controls (a list of rows to press), so it is not one image: the chart labels the part that is an image itself, and the frame names only itself. */
  interactive?: boolean;
  /** What the chart is, for a screen reader: the plot's name. The ready-made charts pass the summary itself, so the plot is read as the sentence. */
  label: string;
  loading?: boolean;
  /** Nothing to draw: the frame says so instead of an empty plot. */
  empty?: boolean;
  /** The empty state's title and the line under it. The chart passes its own strings: the frame has no text of its own. */
  emptyTitle: string;
  emptyLine: string;
  /** The data failed: the error state's title in place of the plot, and the line under it. Left out, there is none. */
  error?: string;
  errorLine?: string;
  /** What a screen reader hears for the grey bars while the chart loads. */
  loadingLabel: string;
  /** Draws the plot at the width the frame measured and the height it was given. gifted-charts takes numbers, not a percentage. */
  children: (width: number, height: number) => ReactNode;
  /** The product's testID for the frame (default `chart-frame`), and its pass-through props (nativeID, the accessibility label and hint), after the frame's own. */
  testID?: string;
  root?: Record<string, unknown>;
  className?: string;
  style?: ViewStyle;
}

/**
 * What every chart sits in, ChartContainer's drawing: it measures its own width (a fixed default until the first layout, and on the server),
 * draws loading as a Skeleton and empty and error as an Empty, and is named by `label`: the ready-made charts pass the sentence `summarize` writes,
 * which a screen reader hears and nothing prints. The relief for series under 3:1 on the card is the tooltip and "View as table". The chart library
 * is handed an explicit width and height.
 */
export function ChartFrame({ height, scale, grow = false, interactive = false, label, loading = false, empty = false, emptyTitle, emptyLine, error, errorLine = "", loadingLabel, children, testID = "chart-frame", root, className, style }: ChartFrameProps) {
  const [width, measure] = useWidth();
  const c = chart({ height: scale, grow });
  const sized: ViewStyle | undefined = scale ? undefined : grow ? { minHeight: height } : { height };
  const state = (icon: "chart-column" | "circle-alert", title: string, line: string) => (
    <View {...slotProps("chart-state")} className={c["chart-state"]} style={scale ? undefined : { height }}>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon name={icon} />
          </EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          {line ? <EmptyDescription>{line}</EmptyDescription> : null}
        </EmptyHeader>
      </Empty>
    </View>
  );
  let body: ReactNode;
  if (loading) body = <LoadingBars width={width} height={height} label={loadingLabel} />;
  else if (error) body = state("circle-alert", error, errorLine);
  else if (empty) body = state("chart-column", emptyTitle, emptyLine);
  // The plot is one image, named by the sentence: a chart is not a thing a screen reader can walk through bar by bar.
  else if (interactive)
    body = (
      <View testID="chart-plot" {...slotProps("chart-body")} className={c["chart-body"]} style={sized}>
        {width > 0 ? children(width, height) : null}
      </View>
    );
  else
    body = (
      <View testID="chart-plot" {...slotProps("chart-body")} accessible accessibilityRole="image" accessibilityLabel={label} className={c["chart-body"]} style={sized}>
        {width > 0 ? children(width, height) : null}
      </View>
    );
  return (
    <View testID={testID} {...slotProps("chart")} accessible={loading || empty || !!error} accessibilityRole="image" accessibilityLabel={label} accessibilityState={{ busy: loading }} {...root} onLayout={measure} className={nativeClasses(c.chart, className)} style={style}>
      {body}
    </View>
  );
}
