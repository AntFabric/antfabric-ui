import { Children, useState, type ReactNode } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { defineVariants, gridSheet, semantic } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";
import { useTheme } from "../../theme";
import type { StackGap } from "./stack";

export type GridColumns = "1" | "2" | "3" | "4" | "5" | "6" | "12";
/** A width role of the semantic layout widths (`w-sidebar`, `max-w-content-prose`). */
export type GridMinColumn = "sidebar" | "rail" | "pane-list" | "pane-aside" | "content-reading" | "content-prose" | "dialog-sm" | "dialog-md" | "dialog-auth";

/** A phone has no CSS grid: the layout is a column of rows of equal cells (`gridSheet`), the web's spec as rows. */
const grid = defineVariants(gridSheet, { merge: nativeClasses });

/** The 4px scale step in points: the spacing the classes use. */
const STEP = 4;

export interface GridProps extends RootProps {
  /** The cells. */
  children?: ReactNode;
  /** A fixed number of equal columns. */
  columns?: GridColumns;
  /** As many columns as fit, each at least this wide. Wins over `columns`. Measured from the grid's own width; one column until it is. */
  minColumn?: GridMinColumn;
  /** The space between cells: a step of the 4px scale, or of the named space scale (`"sm"`). */
  gap?: StackGap;
  /** Lays out its one child (a `View`) instead of a view of its own. Its children are the cells. */
  asChild?: boolean;
  /** Classes over the grid, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The width a role means on this profile, from the resolved tokens. */
const roleWidth = (t: unknown, role: GridMinColumn): number => {
  const path = semantic.width[role];
  const v = path.split(".").reduce<unknown>((node, k) => (typeof node === "object" && node !== null ? (node as Record<string, unknown>)[k] : undefined), t);
  return typeof v === "number" ? v : 0;
};

/** A grid of equal columns: a fixed `columns`, or `minColumn` to fill the width with as many as fit. */
export function Grid({ columns, minColumn, gap = "0", asChild = false, className, style, testID, children, ...rest }: GridProps) {
  const { t } = useTheme();
  const [width, setWidth] = useState<number | undefined>(undefined);
  const { grid: gridClass, "grid-row": rowClass, "grid-cell": cellClass } = grid({ gap });
  // A grid step is points on the 4px scale; a named step is the theme's `space.<step>` (what `gap-sm` draws; `sm-md` is `space.smMd`).
  const named = (t.space as unknown as Record<string, unknown>)[gap.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())];
  const space = /^\d+$/.test(gap) ? Number(gap) * STEP : typeof named === "number" ? named : 0;
  const count = minColumn
    ? Math.max(1, width === undefined ? 1 : Math.floor((width + space) / (roleWidth(t, minColumn) + space)))
    : Math.max(1, Number(columns ?? 1));
  const cells = Children.toArray(children);
  const rows: ReactNode[][] = [];
  for (let i = 0; i < cells.length; i += count) rows.push(cells.slice(i, i + count));
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root
      testID={partId(testID, "grid", "root")}
      {...slotProps("grid")}
      {...rootProps(rest)}
      className={nativeClasses(gridClass, className)}
      style={style}
      onLayout={minColumn ? (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width) : undefined}
    >
      {rows.map((row, r) => (
        <View key={r} testID={partId(testID, "grid", "row")} {...slotProps("grid-row")} className={rowClass}>
          {Array.from({ length: count }, (_, c) => (
            <View key={c} testID={partId(testID, "grid", "cell")} {...slotProps("grid-cell")} className={cellClass}>
              {row[c]}
            </View>
          ))}
        </View>
      ))}
    </Root>
  );
}
