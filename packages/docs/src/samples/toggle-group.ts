import type { Scene } from "../types";

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });

/** What 1.2's `items` said about one segment, as the words a 2.0 composition draws: the samples and examples of ToggleGroup are written in it. */
export interface SegmentWords {
  key: string;
  label: string;
  /** How many are in the segment (a ToggleGroupCount after the words); 0 or missing draws none. */
  count?: number;
  /** The count is a floor: drawn `100+`. */
  countMore?: boolean;
  disabled?: boolean;
  /** A pictogram before the words. */
  icon?: string;
}

/** A `ToggleGroupItem` per segment, with its icon, words and count: what 1.2 drew from `items`. The root's `children`. */
export function toggleGroupScene(segments: SegmentWords[]): Scene[] {
  return segments.map((segment) =>
    part("toggle-group.item", {
      value: segment.key,
      ...(segment.disabled ? { disabled: true } : {}),
      children: [...(segment.icon ? [{ el: "icon", icon: segment.icon } as Scene] : []), segment.label, ...(segment.count ? [part("toggle-group.count", { count: segment.count, ...(segment.countMore ? { more: true } : {}) })] : [])],
    }),
  );
}

/** The notification rail's filter: what a segmented strip over a list of notifications says (ToggleGroup's sample). */
export const NOTIFICATION_FILTER: SegmentWords[] = [
  { key: "all", label: "All" },
  { key: "dms", label: "DMs", count: 2 },
  { key: "mentions", label: "Mentions", count: 3 },
  { key: "recordings", label: "Recordings" },
];
