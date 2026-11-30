import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { chartSpec, defineVariants, type ChartHeight } from "@antfabric/ui-core";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../components/feedback/empty";
import { Icon } from "../lib/icon";
import { cn } from "../lib/utils";
import { LoadingBars } from "./loading";

/* structural: the width a chart has on the server and until it is measured, so its first render is the same everywhere */
const DEFAULT_WIDTH = 520;

/** The width of the element `ref` is put on, measured before paint and kept as it resizes. `initial` is what the server and the first render use. */
export function useWidth(initial = DEFAULT_WIDTH): [number, React.RefObject<HTMLDivElement | null>] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width) || initial);
    // jsdom (a consumer's Jest or Vitest) has no ResizeObserver: the width measured once stands.
    if (typeof ResizeObserver !== "function") return;
    // One update a frame: dragging a panel edge fires the observer faster than the screen draws, and each width re-lays out the whole plot.
    let frame = 0;
    const watch = new ResizeObserver(([e]) => {
      const next = Math.max(0, Math.round(e!.contentRect.width));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth(next));
    });
    watch.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [initial]);
  return [width, ref];
}

const chart = defineVariants(chartSpec, { merge: cn });

export interface ChartFrameProps extends Omit<ComponentProps<"div">, "children" | "role"> {
  /** The plot's height, in px. With `grow` it is the least the plot has. */
  height: number;
  /** The same height as a length on the scale: the body and the state box take its class (`h-60`) instead of a px height. */
  scale?: ChartHeight;
  /** The plot takes the height its content needs (a ring with a list that may be longer than it), and `height` is the least. The loading and empty states keep `height`. */
  grow?: boolean;
  /** What the chart is, for a screen reader: the figure's name. The ready-made charts pass the summary itself, so the figure is read as the sentence. */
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
  /** Draws the plot at the width the frame measured, and the height it was given. recharts takes numbers, never a responsive container. */
  children: (width: number, height: number) => ReactNode;
  style?: CSSProperties;
}

/**
 * What every chart sits in, ChartContainer's drawing: it measures its own width (a fixed default on the server), draws loading as a Skeleton
 * and empty and error as an Empty, and is named by `label`: the ready-made charts pass the sentence `summarize` writes, which a screen reader
 * hears and nothing prints. The relief for series under 3:1 on the card is the tooltip and "View as table". The chart library is handed an
 * explicit width and height.
 */
export function ChartFrame({ height, scale, grow = false, label, loading = false, empty = false, emptyTitle, emptyLine, error, errorLine = "", loadingLabel, children, className, style, ...props }: ChartFrameProps) {
  const [width, ref] = useWidth();
  const c = chart({ height: scale, grow });
  // A height on the scale is the class's; any other is the frame's own, measured by the chart (a ring's diameter).
  const sized: CSSProperties | undefined = scale ? undefined : grow ? { minHeight: height } : { height };
  const state = (icon: "chart-column" | "circle-alert", title: string, line: string) => (
    <div data-slot="chart-state" className={c["chart-state"]} style={scale ? undefined : { height }}>
      <Empty compact>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon name={icon} />
          </EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          {line ? <EmptyDescription>{line}</EmptyDescription> : null}
        </EmptyHeader>
      </Empty>
    </div>
  );
  let body: ReactNode;
  if (loading) body = <LoadingBars width={width} height={height} label={loadingLabel} />;
  else if (error) body = state("circle-alert", error, errorLine);
  else if (empty) body = state("chart-column", emptyTitle, emptyLine);
  else
    body = (
      <div data-slot="chart-body" className={c["chart-body"]} style={sized}>
        {width > 0 ? children(width, height) : null}
      </div>
    );
  return (
    <div ref={ref} data-slot="chart" role="figure" aria-label={label} aria-busy={loading} {...props} className={cn(c.chart, className)} style={style}>
      {body}
    </div>
  );
}
