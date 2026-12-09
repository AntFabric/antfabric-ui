import type { VariantSpec } from "../../variants";

/**
 * MobileHeader (2.0, a phone pattern): the top of a phone screen. The OS status bar's picture (`mobile-header-status-bar`: the clock, the
 * iPhone's island or Android's punch hole, three system icons), then the header row (`mobile-header-header`): a large title with the actions
 * and your photo (main), or a back button, a title with an optional subtitle and the actions (pushed); then a one-line connection status.
 *
 * The OS's own colours (the island, the status bar's ink) are `os.*` tokens no utility spells, so the kit reads them as styles from the theme
 * (`t.os`), as the chart reads `chart.*`. The geometry the 1.2 component tokens held (`osHeader.island*`, `mobileHeader.*`) is the 4px scale
 * here: the island is `w-30 h-8.5` at `top-2.75`, a row is `min-h-13`, a centred title clears the actions by `left-24 right-24`.
 *
 * - `variant` is `main` (the large title) or `pushed` (back + title): a pushed row starts its content `pl-1` from the edge, where the back control's own padding
 *   sits, and packs it to the start (`justify-start`).
 * - `mobile-header-status-bar`: 47 tall (32 on Android) with 32 of side padding (16 on Android). `-island`, `-punch-hole`: the cut-out, centred by half its size
 *   (`-ml-15`, `-ml-1.75`). `-clock`, `-sys-icons`: the status bar's words and the row of its three icons (`-sys-icon`, drawn by the glyph's own size and ink).
 * - `mobile-header-header`: the row, at least 52 tall under a 12 inset. `-title-centre`: a pushed title laid over the row between the back control and the
 *   actions (96 clear on both sides); `-title-block` is the start-aligned title's column. `-title-line`: the glyph and the title. `-title-glyph`, `-title`, `-subtitle`.
 * - `mobile-header-leading`: a main header's leading action (a menu button) and its large title, 4 apart; the button's own padding sits in the row's
 *   gutter (`-ml-3`), as a pushed row's back control does. Drawn only with a `leadingAction`.
 * - `mobile-header-large-title`: the main header's 28pt title, 40 of line. `-main-actions`: the actions and the photo, 8 apart. `-me`: the photo's
 *   round hairline button, dimmed while pressed. `-spacer`: what pushes a centred title's actions to the end.
 * - `mobile-header-connection`: the status line under the row; `-connection-icon` (a spinner while connecting) and `-connection-text`.
 */
export const mobileHeaderSpec = {
  slots: {
    "mobile-header": "w-full bg-app",
    "mobile-header-status-bar": "flex flex-row items-center justify-between h-status-bar px-8 android:px-4",
    "mobile-header-island": "absolute left-1/2 -ml-15 top-2.75 w-30 h-8.5 rounded-pill",
    "mobile-header-punch-hole": "absolute left-1/2 -ml-1.75 top-2 size-3.5 rounded-circle",
    "mobile-header-clock": "font-sans",
    "mobile-header-sys-icons": "flex flex-row items-center gap-1.5 android:gap-1",
    "mobile-header-sys-icon": "block",
    "mobile-header-header": "flex flex-row items-center justify-between gap-2 pt-3 px-gutter-pane min-h-13",
    "mobile-header-title-centre": "absolute top-3 bottom-0 left-24 right-24 items-center justify-center pointer-events-none",
    "mobile-header-title-block": "flex-1 mobile:min-w-0",
    "mobile-header-title-line": "flex flex-row items-center gap-1 mobile:min-w-0 max-w-full",
    "mobile-header-title-glyph": "size-icon-md text-foreground-strong",
    "mobile-header-title": "shrink mobile:min-w-0 font-sans text-title font-semibold text-foreground-strong",
    "mobile-header-subtitle": "max-w-full font-sans text-caption font-medium text-foreground-faint",
    "mobile-header-large-title": "shrink mobile:min-w-0 font-sans text-size-h1 leading-10 font-semibold text-foreground-strong",
    "mobile-header-leading": "flex flex-row items-center gap-1 shrink mobile:min-w-0 -ml-3",
    "mobile-header-main-actions": "flex flex-row items-center gap-2",
    "mobile-header-me": "rounded-circle border border-solid border-border active:opacity-70",
    "mobile-header-spacer": "flex-1",
    "mobile-header-connection": "flex flex-row items-center gap-1.5 pt-1 px-gutter-pane",
    "mobile-header-connection-icon": "size-icon-sm text-muted-foreground",
    "mobile-header-connection-text": "font-sans text-caption font-normal text-muted-foreground",
  },
  variants: {
    variant: {
      main: {},
      pushed: { "mobile-header-header": "justify-start pl-1" },
    },
  },
  defaultVariants: { variant: "main" },
} as const satisfies VariantSpec;
