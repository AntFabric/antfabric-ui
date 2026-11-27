import { useEffect, type ComponentProps, type CSSProperties } from "react";
import { defineVariants, skeletonSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/announce";
import { cn } from "../../lib/utils";

export type SkeletonShape = "line" | "block" | "circle" | "tag" | "panel" | "row";
export type SkeletonLead = "face" | "tile" | "none";

export interface SkeletonRow {
  /** Title bar width, px. */
  title: number;
  /** Subtitle bar width, px. */
  subtitle: number;
}

const skeleton = defineVariants(skeletonSpec, { merge: cn });

export interface SkeletonProps extends Omit<ComponentProps<"div">, "children"> {
  /** A single shape, or `row`: the list-row preset (a lead, a title and a subtitle per row). */
  shape?: SkeletonShape;
  /** Shapes only: a length or a percentage, sized to what is coming. */
  width?: string;
  /** Shapes only. */
  height?: string;
  /** What a screen reader hears, once, when the placeholder appears: "Loading messages", not "Loading". It is also the placeholder's name. */
  label?: string;
  /** Pass useSlowFlag(loading): laid out but invisible for the first 300 ms, so nothing jumps when it fades in. */
  visible?: boolean;
  /** Row preset: a face, an icon tile, or text only. */
  lead?: SkeletonLead;
  /** Row preset: 1 a name-only row, 2 name and subtitle, 3 name and a two-line subtitle. */
  lines?: 1 | 2 | 3;
  /** Row preset: a short line at the trailing edge (a time, an age). */
  trailing?: boolean;
  /** Row preset: one entry per row, with its bar widths. Vary them so a column never reads as one stamp. */
  rows?: SkeletonRow[];
  /** Classes over the root, merged over the skeleton's own. */
  className?: string;
  /** This placeholder's built-in text (the default announcement) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["skeleton"]>;
  style?: CSSProperties;
}

/** The rows when the app passes none: widths that vary, so a column never reads as one stamp. */
const ROWS: SkeletonRow[] = [
  { title: 148, subtitle: 196 },
  { title: 96, subtitle: 140 },
  { title: 132, subtitle: 180 },
];

/**
 * A grey shape where data is about to appear, or a list-row preset. A 120px band of sheen crosses each shape every 1.4s (`animate-sheen`);
 * reduced motion parks it. Said once, through the page's announcer, when it appears: it is a group named by its label, never a live region.
 *
 *   <Skeleton shape="line" width="160px" label="Loading messages" />
 */
export function Skeleton({
  shape = "line",
  width = "160px",
  height = "12px",
  label,
  visible = true,
  lead = "face",
  lines = 2,
  trailing = false,
  rows = ROWS,
  className,
  strings,
  style,
  ...props
}: SkeletonProps) {
  const s = useStrings("skeleton", strings);
  const classes = skeleton({ shape, lead, visible });
  const { "skeleton-bar": skeletonBarClass, "skeleton-lead": skeletonLeadClass, "skeleton-row": skeletonRowClass, "skeleton-shape": skeletonShapeClass, "skeleton-subtitle": skeletonSubtitleClass, "skeleton-title": skeletonTitleClass } = classes;
  const name = label ?? s("loading");
  // Said once, through the page's announcer, when the placeholder appears: a live region that arrives with its text is not read, and
  // a page of placeholders should not be a page of live regions.
  useEffect(() => {
    if (visible) announce(name);
  }, [name, visible]);
  const leadSize = lines === 1 ? "size-5" : "size-9";
  const bar = (w: number, h: "h-2.5" | "h-2") => <div data-slot="skeleton-bar" className={cn(skeletonBarClass, h)} style={{ width: w }} />;
  return (
    <div
      data-slot="skeleton"
      role="group"
      aria-busy
      aria-label={name}
      // Invisible for its first moments: nothing is said, and nothing is there to find.
      aria-hidden={!visible || undefined}
      {...props}
      className={cn(classes.skeleton, className)}
      style={style}
    >
      {shape !== "row" ? (
        <div aria-hidden data-slot="skeleton-shape" className={skeletonShapeClass} style={{ width, height }} />
      ) : (
        rows.map((spec, i) => (
          <div key={i} aria-hidden data-slot="skeleton-row" className={skeletonRowClass}>
            {lead !== "none" && <div data-slot="skeleton-lead" className={cn(skeletonLeadClass, leadSize)} style={lead === "tile" ? { borderRadius: lines === 1 ? 6 : 10 } : undefined} />}
            <div className="flex flex-col box-border min-w-0 relative flex-1 gap-px">
              <div data-slot="skeleton-title" className={skeletonTitleClass}>
                {bar(spec.title, "h-2.5")}
              </div>
              {lines >= 2 && (
                <div data-slot="skeleton-subtitle" className={skeletonSubtitleClass}>
                  {bar(spec.subtitle, "h-2")}
                </div>
              )}
              {lines === 3 && (
                <div data-slot="skeleton-subtitle" className={skeletonSubtitleClass}>
                  {bar(168, "h-2")}
                </div>
              )}
            </div>
            {trailing && (
              <div data-slot="skeleton-subtitle" className={skeletonSubtitleClass}>
                {bar(32, "h-2")}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
