import type { VariantSpec } from "../../variants";

/**
 * Pagination: the summary of the rows on show ("Showing 6–10 of 12") at the start, and the pager at the end. Previous, next and the page numbers are the
 * 2.0 Button (the current page `soft`), a choice of rows a page or of a page to go to is a labelled Select or Combobox, so their sizes and fills are theirs.
 * This is the row's own type, gaps and the gap that stands for the pages left out. Part for part what 1.2's recipe drew (`reports/look-1.2.json`).
 *
 * - `pagination`: the `<nav>`, a row with the summary and the pager at its two ends and `space.md` between them; the kit adds `flex-wrap` when a page-size or jump
 *   choice sits in it. On the phone the row always wraps, so a wide pager drops under the summary at the end.
 * - `pagination-summary`: the muted caption, tabular figures. It keeps its own line length, and wraps on a long (translated) text: it shrinks, and on a
 *   phone, where the row wraps, only when it is alone on a line.
 * - `pagination-choice`: a labelled Select or Combobox of numbers: the label above its trigger.
 * - `pagination-pages`: the `<ul>` of previous, the pages and next. `pagination-item`: one `<li>`. `pagination-gap`: the ellipsis for the pages left out, faint.
 */
export const paginationSpec = {
  slots: {
    pagination: "flex flex-row box-border min-w-0 relative items-center justify-between gap-3 font-sans",
    "pagination-summary": "block box-border m-0 min-w-0 wrap-anywhere tabular-nums text-size-caption font-regular text-muted-foreground",
    "pagination-choice": "flex flex-col box-border min-w-0 relative gap-1.5",
    "pagination-pages": "flex flex-row box-border min-w-0 relative items-center [list-style:none] m-0 p-0 gap-1",
    "pagination-item": "flex flex-row box-border min-w-0 relative items-center",
    "pagination-gap": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption font-regular text-foreground-faint px-1.5",
  },
} as const satisfies VariantSpec;

/**
 * Pagination on the phone (1.2's views and texts): the row wraps (the pager keeps to the end, `ms-auto`), the summary may shrink (`shrink`: a text that
 * shrank with no wrapping collapsed over five lines beside a wide pager, but in a wrapping row it only shrinks alone on a line), the gap and the pager.
 */
export const paginationPhone = {
  slots: {
    pagination: "flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1.5",
    "pagination-summary": "shrink font-sans text-size-caption font-regular text-muted-foreground",
    "pagination-pages": "flex-row items-center ms-auto gap-1",
    "pagination-gap": "font-sans text-size-caption font-regular text-foreground-faint px-1.5",
  },
} as const;
