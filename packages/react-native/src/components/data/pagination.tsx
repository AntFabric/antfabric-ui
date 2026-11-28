import { useMemo, useState } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { recipes, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { clampPage, pageCountOf, pageRange, pageSlots } from "@antfabric/ui-core/chart";
import { createStyles } from "../../theme";
import { useAnnounce } from "../../lib/a11y";
import { useRecipe, type PartStyles } from "../../lib/recipe";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { Button } from "../actions/button";
import { Label } from "../inputs/label";
import { Select, SelectContent, SelectEmpty, SelectItem, SelectSearch, SelectTrigger, SelectValue } from "../inputs/select";
import { Icon } from "../../lib/icon";

export interface PaginationProps extends RootProps<View> {
  /** The page on show, counted from 1. */
  page?: number;
  /** How many rows there are in all. Gives the summary ("Showing 6–10 of 12") and, with `pageSize`, the page count. */
  total?: number;
  /** How many pages there are, for a list whose total is not known. Left out, it is worked out from `total` and `pageSize`. */
  pageCount?: number;
  /** Rows a page. */
  pageSize?: number;
  /** The choices of rows a page ([10, 25, 100]): a labelled Select above the pager. Left out, the page size is not the reader's to change. */
  pageSizes?: number[];
  /** A Select of every page, to go straight to one. Meant for up to a few hundred pages; a longer list is searchable. */
  jump?: boolean;
  /** Previous, next and the summary alone: no page buttons. For a narrow place, and the phone's table. */
  compact?: boolean;
  /** Called with the page (from 1) a press goes to. */
  onPageChange?: (page: number) => void;
  /** A choice was made in the page-size Select. Called with the rows a page. The pager goes back to page 1 with it. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Per-part styles over the theme: `{ root: {…}, summary: {…}, pages: {…}, gap: {…} }`. */
  styles?: PartStyles<"pagination">;
  /** The built-in text, by key: the summary, the buttons' names and the gap between the page buttons. */
  strings?: Partial<KitStrings["pagination"]>;
  style?: ViewStyle;
}

/** More pages than this and the jump Select's sheet has a filter. */
const SEARCHABLE_AFTER = 12;

/** A labelled Select of numbers (the page size, the page to go to); with `searchable`, its sheet filters them as typed. */
function NumberSelect({ label, value, values, searchable = false, onValueChange }: { label: string; value: string; values: string[]; searchable?: boolean; onValueChange: (value: string) => void }) {
  const [query, setQuery] = useState("");
  const shown = query ? values.filter((v) => v.includes(query.trim())) : values;
  return (
    <Select value={value} onValueChange={onValueChange} onOpenChange={() => setQuery("")}>
      <Label>{label}</Label>
      <SelectTrigger aria-label={label}>
        <SelectValue>{value}</SelectValue>
      </SelectTrigger>
      <SelectContent title={label}>
        {searchable ? <SelectSearch value={query} onValueChange={setQuery} /> : null}
        {shown.length ? null : <SelectEmpty filter={query} />}
        {shown.map((v) => (
          <SelectItem key={v} value={v}>
            {v}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Layout no token decides; the type and the gaps are the recipe's. */
const useStyles = createStyles((t) => ({
  outer: { alignSelf: "stretch", gap: t.space.sm },
  // The summary keeps its own line length (a basis of content, never shrunk to a sliver beside a wide pager): when the pager does not fit beside it,
  // the pager wraps under it and stays at the end. A text that shrank wrapped over five lines on a phone.
  root: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", rowGap: t.space.xs },
  summary: { fontVariant: ["tabular-nums"], flexShrink: 0 },
  pages: { flexDirection: "row", alignItems: "center", marginStart: "auto" },
  choices: { flexDirection: "row", alignItems: "flex-end", gap: t.space.sm },
  choice: { flex: 1 },
}));

export function Pagination({ page, total, pageCount, pageSize, pageSizes, jump = false, compact = false, onPageChange, onPageSizeChange, styles, strings, style, testID, ...rest }: PaginationProps) {
  const s = useStyles();
  const r = useRecipe(recipes.pagination, { styles });
  const str = useStrings("pagination", strings);
  const id = (part: string) => partId(testID, "pagination", part);
  const [current, setCurrent] = useControllable(page, onPageChange);
  const [size = 10, setSize] = useControllable(pageSize, onPageSizeChange);
  const count = pageCount ?? pageCountOf(total ?? 0, size);
  const at = clampPage(current ?? 1, count);
  const go = (n: number) => {
    const next = clampPage(n, count);
    if (next !== at) setCurrent(next);
  };
  const { from, to } = pageRange(at, size, total ?? 0);
  const range = { from, to, total: total ?? 0 };
  const summary = total === undefined ? str("pageOf", { page: at, count }) : compact ? str("rangeOf", range) : str("showing", range);
  // The summary is said when it changes (iOS has no live regions), not on first draw.
  useAnnounce(summary);
  const sizes = pageSizes && pageSizes.length > 0 ? (pageSizes.includes(size) ? pageSizes : [size, ...pageSizes].sort((a, b) => a - b)) : null;
  // One item a page, built again only when the count changes.
  const pages = useMemo(() => (jump ? Array.from({ length: count }, (_, i) => String(i + 1)) : []), [jump, count]);
  // With the choices above it, the pager sits in a wrapper, which is then the root the pass-through names.
  const alone = !sizes && !(jump && count > 1);
  const pager = (
    <View testID={id("root")} {...(alone ? rootProps(rest) : null)} style={[s.root, r.root.view, style]}>
      <Text testID={id("summary")} style={[r.summary.view, s.summary, r.summary.text]}>{summary}</Text>
      <View testID={id("pages")} style={[s.pages, r.pages.view]}>
        <Button
          size="icon-sm"
          variant="secondary"
          className="rounded-control"
          accessibilityLabel={str("previous")}
          onPress={() => go(at - 1)}
          disabled={at <= 1}
        >
          <Icon name="chevron-left" />
        </Button>
        {compact
          ? null
          : pageSlots(at, count).map((slot, i) =>
              slot === "gap" ? (
                <View key={`gap-${i}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Text testID={id("gap")} style={[r.gap.text, r.gap.view]}>{str("gap")}</Text>
                </View>
              ) : (
                // The page's name and whether it is the current one go on the button itself.
                <Button key={slot} size="sm" variant={slot === at ? "soft" : "ghost"} onPress={() => go(slot)} {...({ accessibilityLabel: str("page", { page: slot }), accessibilityState: { selected: slot === at } } as object)}>{String(slot)}</Button>
              ),
            )}
        <Button
          size="icon-sm"
          variant="secondary"
          className="rounded-control"
          accessibilityLabel={str("next")}
          onPress={() => go(at + 1)}
          disabled={at >= count}
        >
          <Icon name="chevron-right" />
        </Button>
      </View>
    </View>
  );
  if (alone) return pager;
  return (
    <View {...rootProps(rest)} style={s.outer}>
      <View style={s.choices}>
        {sizes ? (
          <View style={s.choice}>
            <NumberSelect
              label={str("rowsPerPage")}
              value={String(size)}
              values={sizes.map(String)}
              onValueChange={(key) => {
                setSize(Number(key));
                if (at !== 1) setCurrent(1);
              }}
            />
          </View>
        ) : null}
        {jump && count > 1 ? (
          <View style={s.choice}>
            <NumberSelect label={str("goToPage")} value={String(at)} values={pages} searchable={count > SEARCHABLE_AFTER} onValueChange={(key) => go(Number(key))} />
          </View>
        ) : null}
      </View>
      {pager}
    </View>
  );
}
