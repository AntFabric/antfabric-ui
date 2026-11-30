import { useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { defineVariants, paginationSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { clampPage, pageCountOf, pageRange, pageSlots } from "@antfabric/ui-core/chart";
import { useAnnounce } from "../../lib/announce";
import { rootProps, setRef, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "../inputs/combobox";
import { Label } from "../inputs/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../inputs/select";
import { Icon } from "../../lib/icon";

export interface PaginationProps extends RootProps<HTMLElement> {
  /** The page on show, counted from 1. */
  page?: number;
  /** How many rows there are in all. Gives the summary ("Showing 6–10 of 12") and, with `pageSize`, the page count. */
  total?: number;
  /** How many pages there are, for a list whose total is not known. Left out, it is worked out from `total` and `pageSize`. */
  pageCount?: number;
  /** Rows a page. */
  pageSize?: number;
  /** The choices of rows a page ([10, 25, 100]): a labelled Select beside the summary. Left out, the page size is not the reader's to change. */
  pageSizes?: number[];
  /** A Select of every page, to go straight to one; past twelve pages it is a Combobox, so a page number can be typed. */
  jump?: boolean;
  /** Previous, next and the summary alone: no page buttons. For a narrow place, and the phone's table. */
  compact?: boolean;
  /** Called with the page (from 1) a press goes to. */
  onPageChange?: (page: number) => void;
  /** A choice was made in the page-size Select. Called with the rows a page. The pager goes back to page 1 with it. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Classes per part (`pagination-summary`, `pagination-pages`, …), merged over each part's own. */
  classNames?: Partial<Record<PaginationSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The built-in text, by key: the summary, the buttons' names and the gap between the page buttons. */
  strings?: Partial<KitStrings["pagination"]>;
  style?: CSSProperties;
}

const pagination = defineVariants(paginationSpec, { merge: cn });

/** The part names a `classNames` entry is keyed by. */
export type PaginationSlot = keyof typeof paginationSpec.slots;

/** Past this many pages the page to go to is searched, not scrolled: a Combobox in place of the Select. */
const SEARCHABLE_PAGES = 12;

/** The page to go to, as a labelled small Combobox: type a page number to narrow the list, the label above, the trigger as wide as its value. */
function PageJump({ label, value, values, onValueChange, className }: { label: string; value: string; values: string[]; onValueChange: (value: string) => void; className?: string }): ReactNode {
  const id = useId();
  return (
    <div data-slot="pagination-choice" className={className}>
      <Label htmlFor={id}>{label}</Label>
      <Combobox value={value} onValueChange={onValueChange}>
        <ComboboxTrigger id={id} size="sm">
          <ComboboxValue>{value}</ComboboxValue>
        </ComboboxTrigger>
        <ComboboxContent label={label}>
          <ComboboxInput placeholder={label} />
          <ComboboxList>
            <ComboboxEmpty />
            {values.map((v) => (
              <ComboboxItem key={v} value={v}>
                {v}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

/** A labelled small Select of numbers (the page size, the page to go to): the label above, the trigger as wide as its value. */
function NumberSelect({ label, value, values, onValueChange, className }: { label: string; value: string; values: string[]; onValueChange: (value: string) => void; className?: string }): ReactNode {
  const id = useId();
  return (
    <div data-slot="pagination-choice" className={className}>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} size="sm">
          <SelectValue>{value}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {values.map((v) => (
            <SelectItem key={v} value={v}>
              {v}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function Pagination({ page, total, pageCount, pageSize, pageSizes, jump = false, compact = false, onPageChange, onPageSizeChange, classNames, strings, style, ...rest }: PaginationProps) {
  const s = useStrings("pagination", strings);
  const [current, setCurrent] = useControllable(page, onPageChange);
  const [size = 10, setSize] = useControllable(pageSize, onPageSizeChange);
  const nav = useRef<HTMLElement>(null);
  const count = pageCount ?? pageCountOf(total ?? 0, size);
  const at = clampPage(current ?? 1, count);
  // Whether keyboard focus was in the pager when it turned the page: only then may the pager move it (a page set by the app, or turned while nothing was focused, leaves focus alone).
  const ours = useRef(false);
  const go = (n: number) => {
    const next = clampPage(n, count);
    if (next === at) return;
    ours.current = !!nav.current?.contains(document.activeElement);
    setCurrent(next);
  };
  // Previous and next are disabled on the first and the last page. A keyboard user who pressed the one that just became disabled would
  // lose their place, so focus moves to the page button that is current (or to the other arrow in a compact pager).
  const was = useRef(at);
  useEffect(() => {
    if (was.current === at) return;
    was.current = at;
    if (!ours.current) return;
    ours.current = false;
    const el = document.activeElement as HTMLButtonElement | null;
    if (el && el !== document.body && !el.disabled) return;
    const box = nav.current;
    (box?.querySelector<HTMLElement>("li[data-current] button") ?? box?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus({ preventScroll: true });
  }, [at]);
  const { from, to } = pageRange(at, size, total ?? 0);
  const range = { from, to, total: total ?? 0 };
  const summary = total === undefined ? s("pageOf", { page: at, count }) : compact ? s("rangeOf", range) : s("showing", range);
  // The summary is said when it changes (a page turned, the size changed), not as a live region that holds it from the start.
  useAnnounce(summary);
  const sizes = pageSizes && pageSizes.length > 0 ? (pageSizes.includes(size) ? pageSizes : [size, ...pageSizes].sort((a, b) => a - b)) : null;
  // One item a page, built again only when the count changes.
  const base = pagination();
  const c = Object.fromEntries(Object.entries(base).map(([slot, value]) => [slot, cn(value, classNames?.[slot as PaginationSlot])])) as typeof base;
  const pages = useMemo(() => (jump ? Array.from({ length: count }, (_, i) => String(i + 1)) : []), [jump, count]);
  return (
    <nav
      data-slot="pagination"
      aria-label={s("pages")}
      {...rootProps(rest)}
      ref={(el) => {
        nav.current = el;
        setRef(rest.ref, el);
      }}
      className={cn(c.pagination, (sizes || jump) && "flex-wrap", rest.className)}
      style={style}
    >
      <span data-slot="pagination-summary" className={c["pagination-summary"]}>{summary}</span>
      {sizes ? (
        <NumberSelect
          className={c["pagination-choice"]}
          label={s("rowsPerPage")}
          value={String(size)}
          values={sizes.map(String)}
          onValueChange={(key) => {
            setSize(Number(key));
            if (at !== 1) setCurrent(1);
          }}
        />
      ) : null}
      {jump && count > 1 ? (
        count > SEARCHABLE_PAGES ? (
          <PageJump className={c["pagination-choice"]} label={s("goToPage")} value={String(at)} values={pages} onValueChange={(key) => go(Number(key))} />
        ) : (
          <NumberSelect className={c["pagination-choice"]} label={s("goToPage")} value={String(at)} values={pages} onValueChange={(key) => go(Number(key))} />
        )
      ) : null}
      <ul data-slot="pagination-pages" className={c["pagination-pages"]}>
        <li data-slot="pagination-item" className={c["pagination-item"]}>
          <Button
            size="icon-sm"
            variant="secondary"
            className="rounded-control"
            aria-label={s("previous")}
            onClick={() => go(at - 1)}
            disabled={at <= 1}
          >
            <Icon name="chevron-left" />
          </Button>
        </li>
        {compact
          ? null
          : pageSlots(at, count).map((slot, i) =>
              slot === "gap" ? (
                <li key={`gap-${i}`} aria-hidden data-slot="pagination-item" className={c["pagination-item"]}>
                  <span data-slot="pagination-gap" className={c["pagination-gap"]}>{s("gap")}</span>
                </li>
              ) : (
                // The current page is on the button itself, so a screen reader on it says "Page 3, current page".
                <li key={slot} data-slot="pagination-item" data-current={slot === at ? "" : undefined} className={c["pagination-item"]}>
                  <Button size="sm" variant={slot === at ? "soft" : "ghost"} onClick={() => go(slot)} {...({ "aria-label": s("page", { page: slot }), "aria-current": slot === at ? "page" : undefined } as object)}>{String(slot)}</Button>
                </li>
              ),
            )}
        <li data-slot="pagination-item" className={c["pagination-item"]}>
          <Button
            size="icon-sm"
            variant="secondary"
            className="rounded-control"
            aria-label={s("next")}
            onClick={() => go(at + 1)}
            disabled={at >= count}
          >
            <Icon name="chevron-right" />
          </Button>
        </li>
      </ul>
    </nav>
  );
}
