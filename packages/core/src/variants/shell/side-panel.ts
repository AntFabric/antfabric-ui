import type { VariantSpec } from "../../variants";

/**
 * SidePanel: a panel beside a pane's main column (replies to a comment, a record's details, an inspector) with its own header and a body that
 * scrolls. On web and desktop it docks in the layout beside the content, as `PaneAside` does, while its host is wide enough, and opens as the
 * kit's Sheet from the right when it is not; the phone always draws the Sheet, full height.
 *
 * - `side-panel`: the panel. `mode` picks the look of the two drawings: `docked` is a pane-aside column in the flow with a hairline on its inner
 *   edge (the page fill, like the pane it sits in); `overlay` is the Sheet's panel (its fill, shadow and slide), held to the same pane-aside
 *   width so the panel does not change size when it moves. `auto` adds nothing: the kit always passes the mode it resolved.
 * - `side-panel-header`: the title strip, parted from the body by a hairline: the ‹ back button, the title over its description, and the ✕.
 *   The two buttons are the kit's ghost icon Buttons, which keep their own look and their own `data-slot="button"` (a Button's
 *   `[font-size:inherit]` is its own, which a part's `className` could not replace); a product styles them through `classNames` as
 *   `side-panel-back` and `side-panel-close`, merged onto the Button, as Composer's buttons are. On the phone the Sheet pads the panel, so the
 *   strip drops its own inline padding there.
 * - `side-panel-title`, `side-panel-description`: one line each, truncated, in PaneHeader's type so a docked panel's strip reads as the main
 *   column's.
 * - `side-panel-body`: the part that scrolls (a ScrollArea on web and desktop, a ScrollView on the phone), taking the height the strip and the
 *   footer leave.
 * - `side-panel-footer`: what the app pins under the body (a reply box), parted from it by a hairline as the strip is from the body above; it
 *   never scrolls away. On the phone it sits above the home inset and rises with the keyboard (the Sheet's lift), and drops its inline padding.
 */
export const sidePanelSpec = {
  slots: {
    "side-panel": "flex flex-col box-border min-w-0 min-h-0",
    "side-panel-header": "flex flex-row items-center box-border min-w-0 shrink-0 gap-2 px-gutter-pane py-3 border-b border-border mobile:px-0 mobile:pt-0",
    "side-panel-title": "block m-0 min-w-0 truncate font-sans text-title font-semibold text-foreground-strong",
    "side-panel-description": "block m-0 min-w-0 truncate font-sans text-caption text-muted-foreground",
    "side-panel-body": "flex-1 min-h-0",
    "side-panel-footer": "flex flex-col box-border min-w-0 shrink-0 gap-2 px-gutter-pane py-3 border-t border-border mobile:px-0 mobile:pb-0",
  },
  variants: {
    mode: {
      auto: {},
      docked: { "side-panel": "shrink-0 w-pane-aside max-w-full border-s border-border bg-background text-foreground font-sans [outline:none]" },
      overlay: { "side-panel": "w-pane-aside" },
    },
  },
  defaultVariants: { mode: "auto" },
} as const satisfies VariantSpec;

/**
 * What both kits draw inside the parts and no `data-slot` names: the column that holds the title over its description, and the box inside the
 * body that pads what the app passes (the phone's Sheet pads the panel's sides already).
 */
export const sidePanelSheet = {
  slots: {
    heading: "flex flex-col flex-1 min-w-0",
    content: "flex flex-col box-border min-w-0 gap-3 p-gutter-pane mobile:px-0 mobile:pt-3",
  },
} as const satisfies VariantSpec;
