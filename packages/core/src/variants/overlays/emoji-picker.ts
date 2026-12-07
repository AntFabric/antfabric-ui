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
 * - `emoji-picker-emoji`: one emoji, a button 1/8 of the row wide, washed by the pointer and ringed by focus. It is the box its tone mark is placed
 *   in, and takes no text selection (a long press on it opens its tones, not a selection).
 * - `emoji-picker-tone-mark`: the small triangle in the bottom end corner of an emoji that comes in skin tones (as phone keyboards mark one), drawn
 *   with borders in the faint ink: decorative, hidden from screen readers, which hear it in the emoji's name.
 * - `emoji-picker-tones`: the strip a long press, a right-click or Shift+F10 opens on such an emoji: a small card (the menu's fill, edge, corner and
 *   shadow) holding the emoji in each of the six tones; `-tones-option` one of them, the grid's emoji at the strip's size, the current tone lit
 *   (`data-active`) as the tone chooser's is.
 * - `emoji-picker-emoji-image`: a custom emoji's picture (`EmojiItem.image`), drawn in the glyph's place in the grid and the preview, the glyph's
 *   size (the h1 type role: 26 on the web, 28 on the phone), its picture contained.
 * - `emoji-picker-empty`: what the list says when nothing matches the search; `-loading` what it says while a lazy set (`emojis` as a loader) loads.
 * - `emoji-picker-skin-tone`, `-skin-tone-option`: the tone chooser, a row of six buttons each drawing a raised hand in its tone; the chosen one is
 *   `data-active` (the phone: the sheet's `categoryOn`), as the category bar's lit button is.
 * - `emoji-picker-preview`: the footer naming the active emoji (hovered or focused): `-preview-emoji` its glyph, `-preview-text` the column of its
 *   `-preview-name` and first `-preview-shortcode`, over a hairline in the panel's edge colour.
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
      "flex items-center justify-center relative box-border appearance-none m-0 p-0 w-1/8 h-8 rounded-control border border-solid border-transparent bg-transparent " +
      "cursor-pointer select-none transition-control hover:bg-accent active:bg-accent-active focus-visible:shadow-focus " +
      "text-size-h1 leading-none font-normal text-foreground-strong mobile:h-11",
    "emoji-picker-emoji-image": "block shrink-0 size-6.5 object-contain mobile:size-7",
    "emoji-picker-tone-mark":
      "absolute bottom-0.5 end-0.5 block size-0 box-border border-0 border-solid border-b-5 border-s-5 border-s-transparent border-b-foreground-faint pointer-events-none " +
      "mobile:bottom-1 mobile:end-1 mobile:border-b-6 mobile:border-s-6",
    "emoji-picker-tones": "flex flex-row box-border items-center gap-0.5 p-1 bg-card border border-solid border-border rounded-rail shadow-menu",
    "emoji-picker-tones-option":
      "flex items-center justify-center shrink-0 box-border appearance-none m-0 p-0 size-9 rounded-control border border-solid border-transparent bg-transparent " +
      "cursor-pointer select-none transition-control hover:bg-accent active:bg-accent-active focus-visible:shadow-focus data-[active]:bg-primary-soft " +
      "text-size-h1 leading-none font-normal text-foreground-strong mobile:size-11",
    "emoji-picker-empty": "block m-0 px-3 py-6 text-center text-body-sm text-muted-foreground mobile:font-sans",
    "emoji-picker-loading": "block m-0 px-3 py-6 text-center text-body-sm text-muted-foreground mobile:font-sans",
    "emoji-picker-skin-tone": "flex flex-row box-border shrink-0 items-center gap-0.5",
    "emoji-picker-skin-tone-option":
      "flex items-center justify-center shrink-0 box-border appearance-none m-0 p-0 size-control-icon-sm rounded-control border border-solid border-transparent bg-transparent " +
      "cursor-pointer transition-control hover:bg-accent active:bg-accent-active focus-visible:shadow-focus data-[active]:bg-primary-soft " +
      "text-size-lead leading-none font-normal text-foreground-strong mobile:size-control-md",
    "emoji-picker-preview": "flex flex-row box-border shrink-0 items-center gap-2 min-w-0 pt-2 px-1 border-0 border-t border-solid border-border",
    "emoji-picker-preview-emoji": "block shrink-0 text-size-h1 leading-none font-normal text-foreground-strong",
    "emoji-picker-preview-text": "flex flex-col box-border min-w-0 shrink grow",
    "emoji-picker-preview-name": "block truncate font-sans text-body-sm font-medium text-foreground",
    "emoji-picker-preview-shortcode": "block truncate font-sans text-caption text-muted-foreground",
  },
} as const satisfies VariantSpec;

/**
 * The phone's sheet round the panel (1.2's context-menu sheet, which the panel sat in): a scrim, the card with its grabber, a title row with the
 * close button, the panel, the home inset.
 *
 * - `sheet`: the card, with the sheet's top corners; `handle` the grabber; `header` and `title` the title row; `home` the inset under the panel.
 * - `categoryOn`: a category button whose section is on show (and the chosen skin tone's button).
 * - `categoriesScroll`, `categoriesFill`: the bar scrolls sideways on the phone (the full set's ten buttons are wider than a phone's panel): the
 *   scroller takes no height from the list, and the row inside it (the `emoji-picker-categories` part) fills it, so a short bar still spreads.
 * - `headingCell`, `sectionEnd`: the phone's list is a virtualised list of rows, a heading then rows of eight, not groups: it keeps the web's
 *   spacing as padding, the small step under each heading and the medium step under a section's last row (the groups' gap), so every heading is
 *   one height and the list can place each row without measuring it.
 * - `tonesLayer`, `tonesBackdrop`, `tonesFloat`, `tonesMeasuring`: an emoji's tones on the phone open in a layer over the panel: a backdrop a tap
 *   on closes them, and the strip (`emoji-picker-tones`) placed over the emoji from its measured box, hidden for the one frame it is measured in.
 */
export const emojiPickerSheet = {
  sheet: "bg-card px-gutter-pane pt-3 gap-1 rounded-t-sheet",
  handle: "self-center w-9 h-1.25 mb-2 rounded-pill bg-border-muted",
  header: "flex-row items-center justify-between gap-2",
  title: "shrink font-sans text-lead leading-6 font-semibold text-foreground-strong",
  home: "h-home-indicator",
  categoryOn: "bg-primary-soft",
  categoryOnInk: "text-primary-text",
  categoriesScroll: "grow-0 shrink-0",
  categoriesFill: "grow",
  headingCell: "pb-1",
  sectionEnd: "pb-2",
  tonesLayer: "absolute inset-0",
  tonesBackdrop: "absolute inset-0",
  tonesFloat: "absolute",
  tonesMeasuring: "opacity-0",
} as const;
