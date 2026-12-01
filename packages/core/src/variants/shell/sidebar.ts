import type { VariantSpec } from "../../variants";

/**
 * Sidebar (replaces 1.2's SidebarItem and SidebarSection): the sidebar's parts in the standard vocabulary. 1.2 drew a row from props and a
 * section from an `items` list; here each is a part or a child the product composes, and the data-driven `SidebarSection` / `SidebarItem` stay
 * as patterns built from them. One spec for both kits (`defineVariants(sidebarSpec, { merge: cn })` on the web, `{ merge: nativeClasses }` on
 * the phone); a size or a gap the phone draws differently is a `mobile:` class.
 *
 * - `sidebar`: the column that holds the groups.
 * - `sidebar-group`: a collapsible section (`role="group"`), 1.2's section root. `divided` is the hairline above it (and, on the web, the space
 *   above that), parting it from the section before; off for the first.
 * - `sidebar-group-header`: the row of the label and its actions. `sidebar-group-label`: the disclosure toggle (chevron, mark, words, and the
 *   unread count while collapsed), subtle until hovered; the phone's is a target tall and the words carry the ink (`sidebar-group-text`).
 *   `sidebar-group-chevron` turns a quarter when the group is closed (`expanded`); `sidebar-group-icon` is the group's mark (a star for
 *   Starred). `sidebar-group-action`: the group's trailing buttons (+, ⋯), transparent until the header is hovered or holds focus
 *   (`showOnHover`: opacity, so revealing never reflows). `sidebar-group-content`: the room the rows sit in. `sidebar-group-empty`: what a group with no rows
 *   says.
 * - `sidebar-menu`: the list of rows, a hairline apart. `sidebar-menu-item`: one row's box, which holds the button and its action.
 * - `sidebar-menu-button`: the row's press: a 30 tall (32 on the web) rounded row with a grey wash on hover, a deeper one while pressed or open
 *   (`isActive`: the open conversation, medium weight, never coral) and the focus ring. `hasAction` keeps the room of a trailing ⋮. On the phone
 *   it is a 44pt full-width line (`size="lg"`, 56, when it holds a face; `twoLines`, 64, while someone types), with no hover. `unread` is bold,
 *   `muted` dims the mark and the name.
 *   Inside it: `-glyph` (the # that marks a channel), `-icon` (a lock, a group: a kind of conversation), `-meta` (a small faint glyph after the
 *   name: shared, draft, muted), `-typing` (the web's dots) and `-preview` (the phone's second line); `sidebar-menu-label` is the name,
 *   one line and an ellipsis.
 *   The phone's row lays the name over a second line: `sidebar-menu-body` is the column, `sidebar-menu-line` a line of it (the name, the marks, a
 *   spacer that pushes the draft, the bell and the count to the end), and `sidebar-menu-button-preview` the second line.
 * - `sidebar-menu-action`: the row's ⋮, laid over its end (web and desktop); `showOnHover` makes it transparent until the row is hovered or holds
 *   focus. `sidebar-menu-badge`: the count (a Badge drawn into this slot).
 * - `sidebar-menu-sub`: the nested list under a row (a project's channels), 24 in. On the web and the desktop its rows hang off a guide line
 *   (`sidebar-tree-line`, from under the parent's mark to the last row) with a rounded elbow into each (`sidebar-tree-elbow`), drawn from the
 *   hairline token; a `SidebarMenu` with `tree` draws its rows the same way. The phone indents and draws neither. `sidebar-menu-sub-item` and
 *   `sidebar-menu-sub-button`: a nested row, the same height and washes as a top-level one.
 *   The open row's branch is darker: the elbow of every row that holds the open one (`aria-current`, the row itself or a row nested in it) is
 *   drawn in the selected edge (the elbow comes before the row's button and its nested list, so `:has(~ …)` finds them), and `sidebar-tree-branch` lays the selected edge over the guide line
 *   from its top down to that elbow (the kit measures how far, after the page is up). `framed` draws a card round a row and what is nested
 *   under it: the project that holds the open conversation (web and desktop).
 * - `sidebar-header` and `sidebar-footer`: the rows above and below the groups (a SearchField and a New message row; Add channels).
 *
 * Chosen from existing tokens, nothing new: a row at rest is `text-foreground-subtle` with the `bg-muted` wash on hover and the strong ink
 * when open or unread; the group's label is the small muted heading with the chevron at its end; the guide line and the elbows are
 * `border-border`, the line 15 in, under the parent's mark.
 */
const reset = "appearance-none border-0 border-solid border-transparent m-0 [font-style:inherit] leading-[inherit] text-start no-underline";

export const sidebarSpec = {
  slots: {
    sidebar: "flex flex-col box-border min-w-0 relative w-full font-sans",
    "sidebar-header": "flex flex-col box-border min-w-0 relative shrink-0 gap-1 px-2 pt-3 pb-2",
    "sidebar-footer": "flex flex-col box-border min-w-0 relative shrink-0 gap-1 px-2 pt-2 pb-3",
    "sidebar-group": "flex flex-col box-border min-w-0 relative w-full font-sans",
    "sidebar-group-header": "flex flex-row items-center box-border min-w-0 relative gap-1 pt-4 pb-px ps-2 pe-2 mobile:pt-4 mobile:pb-1 mobile:pe-1.5 mobile:min-h-target-min mobile:ps-gutter-pane",
    "sidebar-group-label": `${reset} bg-transparent p-0 font-sans flex flex-row items-center box-border min-w-0 relative flex-1 gap-1.5 min-h-8 ps-2 pe-2 rounded-row text-size-body-sm font-medium text-muted-foreground cursor-pointer transition-surface hover:bg-muted hover:text-foreground-strong focus-visible:shadow-focus mobile:ps-0 mobile:pe-0 mobile:gap-1.25 mobile:min-w-0 mobile:min-h-target-min mobile:rounded-tag mobile:text-size-body mobile:font-semibold mobile:text-foreground-subtle mobile:hover:bg-transparent`,
    "sidebar-group-text": "block box-border m-0 min-w-0 wrap-anywhere flex-1 shrink truncate mobile:flex-initial mobile:min-w-0 mobile:text-size-body-sm mobile:font-semibold mobile:text-foreground-subtle",
    "sidebar-group-chevron": "block shrink-0 size-icon-default text-foreground-faint transition-control ease-standard mobile:size-icon-md mobile:text-foreground-subtle",
    "sidebar-group-icon": "block shrink-0 size-icon-md text-foreground-faint",
    "sidebar-group-action": "flex flex-row items-center box-border min-w-0 relative gap-0.5 transition-reveal",
    "sidebar-group-content": "flex flex-col box-border min-w-0 relative px-2 mobile:px-0",
    "sidebar-group-empty": "block box-border m-0 min-w-0 wrap-anywhere px-2.5 py-1.5 text-size-body-sm text-foreground-faint mobile:text-body-sm mobile:font-normal mobile:px-3",
    "sidebar-menu": "flex flex-col box-border min-w-0 relative gap-px mobile:gap-0",
    "sidebar-menu-item": "flex flex-col box-border min-w-0 relative w-full",
    "sidebar-menu-button":
      `${reset} bg-transparent font-sans flex flex-row items-center box-border min-w-0 relative w-full gap-2 px-2 py-1.5 min-h-row-default rounded-row text-size-body text-foreground-subtle cursor-pointer transition-wash hover:bg-muted hover:text-foreground-strong active:bg-accent-active focus-visible:shadow-focus ` +
      "mobile:gap-3 mobile:px-3 mobile:py-2 mobile:min-h-11 mobile:text-foreground-strong mobile:hover:bg-transparent",
    "sidebar-menu-button-glyph": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 w-4 text-center font-normal text-size-title leading-snug mobile:text-size-lead mobile:leading-6 mobile:shrink mobile:text-foreground-faint",
    "sidebar-menu-button-icon": "block shrink-0 size-icon-sm mx-0.5 mobile:size-icon-md mobile:text-foreground-faint",
    "sidebar-menu-button-meta": "block shrink-0 size-icon-sm text-foreground-faint mobile:size-icon-md",
    "sidebar-menu-button-typing": "block shrink-0 size-icon-md text-muted-foreground",
    "sidebar-menu-button-preview": "block box-border m-0 min-w-0 wrap-anywhere flex-1 truncate italic text-body-sm font-normal text-muted-foreground mobile:min-w-0",
    "sidebar-menu-body": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5 mobile:min-w-0",
    "sidebar-menu-line": "flex flex-row items-center box-border min-w-0 relative gap-1.5 mobile:min-w-0",
    "sidebar-menu-spacer": "flex-1",
    "sidebar-menu-label": "block box-border m-0 min-w-0 wrap-anywhere flex-1 truncate text-body font-normal mobile:flex-initial mobile:min-w-0 mobile:font-medium mobile:text-foreground-strong",
    "sidebar-menu-action": "absolute end-1 top-1/2 -translate-y-1/2 flex flex-row items-center box-border",
    "sidebar-menu-badge": "self-center",
    "sidebar-menu-sub": "flex flex-col box-border min-w-0 relative gap-px ps-6 pt-px mobile:ms-8 mobile:ps-0 mobile:py-0.5 mobile:border-s-0 mobile:border-border",
    "sidebar-menu-sub-item": "flex flex-col box-border min-w-0 relative w-full",
    "sidebar-tree-line": "absolute -top-2 bottom-8 start-3.75 w-0 border-0 border-s border-solid border-border-muted pointer-events-none",
    "sidebar-tree-branch": "absolute -top-2 start-3.75 w-0 border-0 border-s border-solid border-border-selected pointer-events-none",
    "sidebar-tree-elbow":
      "absolute -top-px -start-2.25 h-4.25 w-1.75 rounded-es-row border-0 border-s border-b border-solid border-border-muted pointer-events-none " +
      "has-[~[aria-current=page]]:border-border-selected has-[~_*_[aria-current=page]]:border-border-selected",
    "sidebar-menu-sub-button":
      `${reset} bg-transparent font-sans flex flex-row items-center box-border min-w-0 relative w-full gap-2 px-2 py-1.5 min-h-row-default rounded-row text-size-body text-foreground-subtle cursor-pointer transition-wash hover:bg-muted hover:text-foreground-strong active:bg-accent-active focus-visible:shadow-focus ` +
      "mobile:gap-3 mobile:px-3 mobile:py-1 mobile:min-h-11 mobile:text-size-body mobile:hover:bg-transparent",
  },
  variants: {
    divided: {
      true: { "sidebar-group": "border-t border-solid border-border mt-3 mobile:mt-0" },
      false: {},
    },
    isActive: {
      true: { "sidebar-menu-button": "bg-accent-active hover:bg-accent-active text-foreground-strong", "sidebar-menu-label": "font-medium", "sidebar-menu-sub-button": "bg-accent-active hover:bg-accent-active text-foreground-strong font-medium" },
      false: {},
    },
    unread: {
      true: { "sidebar-menu-label": "font-semibold text-foreground-strong mobile:font-bold", "sidebar-menu-button-glyph": "mobile:text-foreground-strong" },
      false: {},
    },
    // The mark is dimmed on the web and the desktop (more when muted), and not on the phone.
    muted: {
      true: { "sidebar-menu-label": "text-foreground-faint mobile:text-foreground-faint", "sidebar-menu-button-glyph": "opacity-35 mobile:opacity-100", "sidebar-menu-button-icon": "opacity-35 mobile:opacity-100" },
      false: { "sidebar-menu-button-glyph": "opacity-55 mobile:opacity-100", "sidebar-menu-button-icon": "opacity-55 mobile:opacity-100" },
    },
    size: {
      default: {},
      lg: { "sidebar-menu-button": "mobile:min-h-14" },
    },
    twoLines: {
      true: { "sidebar-menu-button": "mobile:min-h-16" },
      false: {},
    },
    hasAction: {
      true: { "sidebar-menu-button": "pe-8.5" },
      false: {},
    },
    showOnHover: {
      true: { "sidebar-group-action": "opacity-clear", "sidebar-menu-action": "opacity-clear pointer-events-none" },
      false: {},
    },
    expanded: {
      true: {},
      false: { "sidebar-group-chevron": "-rotate-90 rtl:rotate-90" },
    },
    // Web and desktop: the rows hang off a guide line with a rounded elbow into each, as the nested list's do.
    tree: {
      true: { "sidebar-menu": "ps-6" },
      false: {},
    },
    // Web and desktop: a card round the row and its nested rows.
    framed: {
      true: { "sidebar-menu-item": "rounded-card bg-card shadow-card" },
      false: {},
    },
  },
  defaultVariants: { divided: false, isActive: false, unread: false, muted: false, size: "default", twoLines: false, hasAction: false, showOnHover: false, expanded: true, tree: false, framed: false },
} as const satisfies VariantSpec;
