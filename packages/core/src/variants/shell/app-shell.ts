import type { VariantSpec } from "../../variants";

/**
 * AppShell (web and desktop; the phone has the tab bar): the app's frame. The app's navigation (a NavRail) sits on the canvas, and the
 * module the person is in sits beside it in an inset panel, a card with its own edge and corners. AppShell owns whether the navigation is
 * expanded and gives it to what is inside (`useAppShell`): NavRail follows it, and `AppShellTrigger`, in a module's header, flips it.
 *
 * - `app-shell`: the canvas, a row as tall as its parent, over the chrome fill (the colour the NavRail draws on, so the two read as one).
 * - `app-shell-inset`: the module's panel: the page fill, a hairline edge and the sheet's corners, 10 in from the canvas's top, bottom and
 *   end. It is a column that clips, so a module's own sidebar and its scrolling body sit inside its corners.
 * - `app-shell-trigger`: the Button that opens and closes the navigation (panel-left-close while open, panel-left-open while closed).
 *
 * Every colour is a role, so the app's theme decides it: the canvas `bg-chrome`, the panel `bg-background` with `border-border`.
 */
export const appShellSpec = {
  slots: {
    "app-shell": "flex flex-row box-border min-w-0 min-h-0 relative w-full h-full mobile:h-auto bg-chrome font-sans",
    "app-shell-inset": "flex flex-col box-border min-w-0 min-h-0 relative flex-1 my-2.5 me-2.5 overflow-hidden border border-solid border-border rounded-sheet bg-background text-foreground",
    "app-shell-trigger": "shrink-0",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;
