import type { VariantSpec } from "../../variants";

/**
 * SearchField (replaces 1.2's, a pattern): the app's one search box, drawn from the 2.0 parts (Icon, Spinner, Button, Kbd) inside a box of its own.
 * The box is not an InputGroup's: it is 36px (the phone's 44pt), the hover wash is its fill and a hover lifts it to the raised surface, and its
 * focus is a 2px edge made of the border and an outline drawn inside it, over the hairline shadow it keeps so it never lifts. An InputGroup is
 * 44px on a card fill with an inset ring, so every class of it would be overridden.
 *
 * - `search-field`: the box. `accent` marks the edge while it holds text (`border-border-selected`: 1px, one step under focus's 2px); `focused` draws
 *   the 2px edge (the kit says it for a real focus too: a forced focus on the box would light the buttons inside it); a hover lifts the fill, never
 *   on a focused field; `disabled` fades it.
 * - `search-field-icon`: the glass, in the subtle ink. `search-field-spinner`: the spinner that takes its place while `loading`.
 * - `search-field-input`: the borderless input that fills the box.
 * - `search-field-clear`: the ✕ (an icon `Button`).
 * - `search-field-shortcut`: the key hint, which holds its box and fades in.
 * - `search-field-launcher-label` and `search-field-launcher`: the web's `launcher`, a field that is a button: its words, and the transparent
 *   button laid over the box.
 *
 * `mobile:` is the phone's gap, 44pt floor, tighter right edge and larger type (owner decision, 2026-11-03); the phone has no `focus-within:`, so
 * its kit draws the focus ring through `data-af-force`.
 */
export const searchFieldSpec = {
  slots: {
    "search-field":
      "flex flex-row items-center box-border min-w-0 relative w-full gap-2 h-field-md pl-3 pr-2 rounded-control bg-accent border border-solid border-input shadow-hairline font-sans cursor-text transition-edge-fill " +
      "hover:bg-raised mobile:gap-3 mobile:h-control-md mobile:min-h-control-md mobile:pr-1 mobile:rounded-input",
    "search-field-icon": "block shrink-0 size-icon-default text-foreground-subtle",
    "search-field-spinner": "inline-flex shrink-0 size-icon-default text-primary",
    "search-field-input":
      "self-stretch grow mobile:shrink appearance-none bg-transparent border-0 border-transparent border-solid box-border m-0 p-0 mobile:p-0 min-w-0 resize-none " +
      "[font-family:inherit] text-size-body-sm font-medium text-foreground [font-style:inherit] leading-[inherit] mobile:text-size-body",
    "search-field-clear": "shrink-0",
    "search-field-shortcut": "shrink-0 transition-fade",
    "search-field-launcher-label": "block box-border m-0 min-w-0 wrap-anywhere truncate grow text-size-body-sm font-medium text-foreground-faint",
    "search-field-launcher": "flex flex-col box-border min-w-0 relative appearance-none border-solid border-0 border-transparent bg-transparent m-0 p-0 [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] [color:inherit] [text-align:inherit] leading-[inherit] no-underline absolute inset-0 rounded-[inherit] z-1 cursor-pointer disabled:cursor-not-allowed",
  },
  variants: {
    accent: {
      true: { "search-field": "border-border-selected" },
      false: {},
    },
    focused: {
      true: { "search-field": "border-border-selected hover:bg-accent outline outline-1 outline-border-selected -outline-offset-2" },
      false: {},
    },
    launcher: {
      true: { "search-field": "cursor-pointer" },
      false: {},
    },
    disabled: {
      true: { "search-field": "opacity-disabled cursor-not-allowed" },
      false: {},
    },
  },
  defaultVariants: { accent: false, focused: false, launcher: false, disabled: false },
} as const satisfies VariantSpec;
