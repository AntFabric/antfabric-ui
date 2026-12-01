import type { VariantSpec } from "../../variants";

/**
 * SidePanel: a panel beside the content (a thread, the pinned messages, the files, the members, the details) that docks when its row has
 * room and lies over the content on a scrim when it has not. Docked it is a PaneAside; over the content it is a Sheet's panel from the end
 * edge, as wide. The spec has no container query: the kit measures the row (`dockMinWidth`) and picks.
 *
 * - `side-panel`: the panel. Docked, over PaneAside's own (a pane-aside wide, a hairline on its inner edge), on the card's fill and the row's
 *   full height; over the content (`data-placement="overlay"`), over the Sheet panel's own, as wide as the docked panel.
 * - `side-panel-anchor`: where the panel sits in the row while it lies over the content, drawn as nothing: the kit measures its parent.
 * - `side-panel-view`: the panel's contents, which fade in when the panel switches (`view`).
 * - `side-panel-header`: the strip the panel starts with, under a hairline: back, the icon, the title and its count, the actions and the ✕.
 * - `side-panel-back` and `side-panel-close`: icon Buttons. `side-panel-icon`: the mark before the title, in the muted ink.
 * - `side-panel-title`: the name, on one line. `side-panel-count`: how many it holds, in tabular figures after it.
 * - `side-panel-actions`: the app's buttons, before the ✕.
 * - `side-panel-body`: the part that scrolls (a ScrollArea), taking the height the header and the footer leave.
 * - `side-panel-footer`: pinned under the body (a composer for a thread reply), over a hairline.
 */
export const sidePanelSpec = {
  slots: {
    "side-panel": "flex flex-col box-border min-w-0 min-h-0 h-full mobile:h-auto bg-card text-foreground font-sans data-[placement=overlay]:w-pane-aside data-[placement=overlay]:max-w-full",
    "side-panel-anchor": "hidden",
    "side-panel-view": "flex flex-col box-border flex-1 min-w-0 min-h-0 enter-fade",
    "side-panel-header": "flex flex-row items-center shrink-0 box-border min-w-0 gap-1.5 ps-3 pe-2 py-2.5 border-0 border-b border-solid border-border",
    "side-panel-back": "shrink-0",
    "side-panel-icon": "block shrink-0 size-icon-default text-muted-foreground",
    "side-panel-title": "block flex-1 m-0 min-w-0 truncate font-sans text-title font-semibold text-foreground-strong",
    "side-panel-count": "block shrink-0 text-size-caption leading-4 font-medium text-muted-foreground tabular-nums",
    "side-panel-actions": "flex flex-row items-center shrink-0 gap-0.5",
    "side-panel-close": "shrink-0",
    "side-panel-body": "flex-1 min-h-0",
    "side-panel-footer": "shrink-0 box-border min-w-0 px-3 py-2.5 border-0 border-t border-solid border-border",
  },
} as const satisfies VariantSpec;
