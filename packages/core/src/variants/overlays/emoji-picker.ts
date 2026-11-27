import type { VariantSpec } from "../../variants";

/**
 * EmojiPicker: search, a bar of categories and a grid of emoji to pick one from. A new component (owner decision, 27 November 2026): it replaces
 * the phone-only panel 1.2's ContextMenu drew under its reactions (search, a Frequently-used section, a Smileys section) and which 2.0's ContextMenu
 * dropped. The web puts it in a Popover, the phone in the host's bottom sheet; the panel is the same on both.
 *
 * What the phone keeps of 1.2's panel, read off 1.2's recipe (`recipes/overlays/context-menu.ts` at v1.2.0), class for class: a 260pt panel with a
 * hairline edge in the subtle ink and the input radius (`rounded-input`, `border-border`), padded and spaced by the medium and small steps; a pill
 * search field 32pt tall on the muted fill with the medium magnifier in the muted ink and the small body type in the body ink; headings in the
 * caption size, semibold, in the faint ink; emoji in the strong ink. The glyph is `text-size-h1`, 26 on the web and 28 on the phone: 1.2 drew 26 on
 * the phone and no role is 26 there, and a role is what a spec may say (a glyph two points larger is not worth a component token).
 *
 * - `emoji-picker`: the panel. `w-72 h-80` on the web (36 emoji wide, 8 to a row), the phone's `h-65` (1.2's 260) across the width it is in; on the web
 *   it is a card of its own (the menu's fill, edge, corner and shadow), on the phone the sheet is the card and the panel is transparent.
 * - `emoji-picker-search`: the box round the field and its magnifier; `-search-icon` is the glyph, laid over the field's start; `-search-input` is
 *   the field, drawn as the pill (the focus ring is the field's own, as Input's).
 * - `emoji-picker-categories`, `-category`, `-category-icon`: the bar of buttons that jump to a section, and one button and its glyph. The button
 *   whose section is on show is `data-active` (the phone: the sheet's `categoryOn`).
 * - `emoji-picker-list`: the scrolling area; `-group` is one section, `-heading` its heading and `-grid` its rows of emoji.
 * - `emoji-picker-emoji`: one emoji, a button 1/8 of the row wide, washed by the pointer and ringed by focus.
 * - `emoji-picker-empty`: what the list says when nothing matches the search.
 */
export const emojiPickerSpec = {
  slots: {
    "emoji-picker":
      "flex flex-col box-border min-w-0 overflow-hidden gap-2 p-3 w-72 h-80 font-sans text-foreground bg-card border border-border rounded-rail shadow-menu " +
      "mobile:w-full mobile:h-65 mobile:bg-transparent mobile:rounded-input",
    "emoji-picker-search": "relative flex flex-col box-border shrink-0 justify-center mobile:flex-row mobile:items-center mobile:justify-start mobile:gap-2 mobile:px-3 mobile:h-control-xs mobile:rounded-pill mobile:bg-muted",
    "emoji-picker-search-icon": "absolute start-3 block shrink-0 size-icon-md text-muted-foreground pointer-events-none",
    "emoji-picker-search-input":
      "block box-border appearance-none m-0 w-full min-w-0 h-control-xs ps-10 pe-3 border-0 rounded-pill bg-muted font-sans text-size-body-sm font-normal text-foreground outline-none " +
      "focus-visible:inset-ring-1 focus-visible:inset-ring-border-selected mobile:flex-1 mobile:w-auto mobile:h-auto mobile:p-0 mobile:bg-transparent mobile:rounded-none",
    "emoji-picker-categories": "flex flex-row box-border shrink-0 items-center justify-between gap-0.5",
    "emoji-picker-category":
      "flex items-center justify-center shrink-0 box-border appearance-none m-0 p-0 size-control-icon-sm rounded-control border border-solid border-transparent bg-transparent text-muted-foreground " +
      "cursor-pointer transition-control hover:bg-accent active:bg-accent-active focus-visible:shadow-focus data-[active]:bg-primary-soft data-[active]:text-primary-text mobile:size-control-md",
    "emoji-picker-category-icon": "block shrink-0 size-icon-default",
    "emoji-picker-list": "flex flex-col box-border min-h-0 grow gap-2 overflow-y-auto overscroll-contain",
    "emoji-picker-group": "flex flex-col box-border gap-1",
    "emoji-picker-heading": "block m-0 px-1 text-caption font-semibold text-foreground-faint mobile:font-sans",
    "emoji-picker-grid": "flex flex-row box-border flex-wrap",
    "emoji-picker-emoji":
      "flex items-center justify-center box-border appearance-none m-0 p-0 w-1/8 h-8 rounded-control border border-solid border-transparent bg-transparent " +
      "cursor-pointer transition-control hover:bg-accent active:bg-accent-active focus-visible:shadow-focus " +
      "text-size-h1 leading-none font-normal text-foreground-strong mobile:h-11",
    "emoji-picker-empty": "block m-0 px-3 py-6 text-center text-body-sm text-muted-foreground mobile:font-sans",
  },
} as const satisfies VariantSpec;

/**
 * The phone's sheet round the panel (1.2's context-menu sheet, which the panel sat in): a scrim, the card with its grabber, a title row with the
 * close button, the panel, the home inset.
 *
 * - `sheet`: the card, with the sheet's top corners; `handle` the grabber; `header` and `title` the title row; `home` the inset under the panel.
 * - `categoryOn`: a category button whose section is on show.
 */
export const emojiPickerSheet = {
  sheet: "bg-card px-gutter-pane pt-3 gap-1 rounded-t-sheet",
  handle: "self-center w-9 h-1.25 mb-2 rounded-pill bg-border-muted",
  header: "flex-row items-center justify-between gap-2",
  title: "shrink font-sans text-lead leading-6 font-semibold text-foreground-strong",
  home: "h-home-indicator",
  categoryOn: "bg-primary-soft",
  categoryOnInk: "text-primary-text",
} as const;
