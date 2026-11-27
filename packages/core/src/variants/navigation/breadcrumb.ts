import type { VariantSpec } from "../../variants";

/** What a crumb that goes somewhere (a link, the … that unfolds the trail) draws: 1.2's `crumb` part, over the button reset its `pressable` wrote. */
const CRUMB =
  "flex flex-row box-border min-w-0 relative appearance-none border-0 border-transparent bg-transparent m-0 py-0.75 px-1.5 -mx-1.5 [font-family:inherit] [font-style:inherit] [text-align:inherit] cursor-pointer no-underline items-center " +
  "rounded-control text-body-sm font-normal text-muted-foreground transition-surface hover:bg-accent hover:text-foreground focus-visible:shadow-focus";

/**
 * Breadcrumb (1.2's Breadcrumbs, web and desktop only: the phone's header carries the screen's own title and the stack is its trail). A `Breadcrumb`
 * (the `<nav>`) holds a `BreadcrumbList` of `BreadcrumbItem`s: a `BreadcrumbLink` for a step that goes somewhere (a plain span when it has no `href`:
 * a step with no page of its own), the `BreadcrumbPage` where you are, a `BreadcrumbSeparator` between them and a `BreadcrumbEllipsis` standing in
 * for the crumbs a folded trail hides. 1.2's traffic lights and recording pill were AntFabric's own chrome: an app composes them beside the list
 * (a TitleBar holds the lights now; the pill is its own Button).
 *
 * - `breadcrumb`: the bar, 1.2's `root`: one 44px line across the content, the chrome fill with a hairline under it.
 * - `breadcrumb-list`: the `<ol>`; `breadcrumb-item`: a `<li>` (only the last one gives way to the room: its page truncates).
 * - `breadcrumb-separator`: the backslash between crumbs, 1.2's `separator` (the owner's call, ADR-0197), hidden from assistive technology.
 * - `breadcrumb-link`: a crumb that goes somewhere; `breadcrumb-step`: one that does not; `breadcrumb-page`: where you are (semibold, ink).
 * - `breadcrumb-label`: the crumb's words, one line (a line height of 1.2, the kit's), never wider than 200px (the `crumbMaxWidth` 1.2 read, `max-w-50`); `breadcrumb-icon`: an `<Icon>` before them.
 * - `breadcrumb-ellipsis`: the … button that unfolds a folded trail, drawn as a link.
 */
export const breadcrumbSpec = {
  slots: {
    breadcrumb: "flex flex-row items-center box-border min-w-0 relative w-full shrink-0 select-none gap-3 h-breadcrumbs px-4 bg-chrome border-b border-b-border font-sans",
    "breadcrumb-list": "flex flex-row items-center box-border min-w-0 relative shrink gap-1 list-none m-0 p-0",
    "breadcrumb-item": "flex flex-row items-center box-border min-w-0 relative gap-1 shrink-0 last:shrink",
    "breadcrumb-separator": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-size-body-sm text-foreground-faint",
    "breadcrumb-link": CRUMB,
    "breadcrumb-step": "flex flex-row items-center box-border min-w-0 relative text-body-sm font-normal text-muted-foreground",
    "breadcrumb-page": "flex flex-row items-center box-border min-w-0 relative shrink text-body-sm font-semibold text-foreground-strong",
    "breadcrumb-label": "block box-border m-0 min-w-0 max-w-50 wrap-anywhere truncate",
    "breadcrumb-icon": "block shrink-0 size-icon-sm me-1.5 opacity-muted",
    "breadcrumb-ellipsis": `${CRUMB} shrink-0 justify-center`,
  },
} as const satisfies VariantSpec;
