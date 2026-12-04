import type { VariantSpec } from "../../variants";
import { richTextSpec } from "./rich-text";

/** A row (`row` in 1.2's `lib/style`): a flex row, centred across, that may shrink. */
const ROW = "flex flex-row items-center box-border min-w-0 relative";
/** A line of words (1.2's `text`): a block that wraps anywhere. */
const TEXT = "block box-border m-0 min-w-0 wrap-anywhere";

/**
 * Composer (a pattern): where a message is written. A card of its own drawn from the 2.0 parts (Button for every tool and Send, Badge on a tool,
 * Icon, AttachmentCard) around a borderless rich-text field (web and desktop; a TextInput on the phone). It keeps its own box, as SearchField
 * does: an InputGroup is 44px on a card fill with an inset ring and a Textarea draws its own edge, so every class of them would be overridden by
 * this card's hairline, its 9px corner and its growing field.
 *
 * - `composer`: the root. A column with the room around the card and the notices (gap 6) in the sans face, capped at a fluid reading column
 *   (`max-w-fluid-reading`, 1.2's clamp; a product's `max-w-none` lifts it). The phone's is full width with a tighter inset.
 * - `composer-edit-banner`, `-edit-icon`, `-edit-label`, `-edit-hint`: the line over the card while `mode="editing"` (the pencil, "Editing message"
 *   and, on the web, the save hint). The phone's carries a Cancel button instead of the hint: `-cancel` and `-cancel-text`, phone only.
 * - `composer-offline` (`-offline-icon`, `-offline-text`): the line while `mode="offline"`. `composer-locked` (`-locked-icon`, `-locked-body`,
 *   `-locked-title`, `-locked-detail`): the notice that stands in for the card when the channel is read-only or archived.
 * - `composer-card`: the box. A hairline rim and the hairline shadow on the card fill; `mode="editing"` is the brand edge, `offline` the recessed
 *   fill, and `focused` (real focus, or the prop) the selected edge, which outranks editing's. `hero` is the card radius and more room.
 * - `composer-toolbar`, `-toolbar-button`, `-toolbar-rule`: the web's formatting row over the text (a toolbar of icon Buttons at the tag corner,
 *   with a hairline between groups). `composer-staged`: the staged files, a wrapping row of compact attachment cards over the text.
 * - `composer-input`: the field (a TextInput on the phone), no chrome of its own: its room, its type and its cap. It grows with the text from one
 *   line to its cap, then scrolls inside (the phone's growth is the kit's, scaled by Dynamic Type).
 * - Web and desktop, inside the field: `composer-editable`, the editable element (a `contenteditable` textbox), whose words wrap anywhere and
 *   keep their spaces; `composer-placeholder`, the placeholder while it is empty, laid over the first line in the placeholder ink; and the
 *   formatting as it is typed, one part per node and mark, in RichText's look so a message reads as it was written: `composer-paragraph` (a
 *   line), `composer-strong`, `-emphasis`, `-underline`, `-strike`, `-code` and `-link` (RichText's classes), `composer-code-block` and
 *   `composer-quote` (RichText's, without the space between the lines a field types), `composer-list` and `composer-list-item` (RichText's
 *   markers, the items close as typed lines), and the pills: `composer-mention` (`@Name` on the brand's soft fill, as RichText's mention) and
 *   `composer-channel` (`#name` in the link's ink).
 * - `composer-actions`: the row under the text: the built-in tools and the product's (`composer-action`), a spacer, the length counter
 *   (`composer-counter`, red and semibold when `tooLong`) and Send or Stop (`composer-send`). `inline` draws them around the text in one row
 *   instead (`composer-field`), and `composer-footer` is the product's own slot at the bottom of the card (the suggestion chips of a hero ask box).
 * - `composer-tool-group`: the tools after Attach (emoji, mention, commands, the product's; the phone's Formatting button too), wrapped so a
 *   product can draw them as one pill through `classNames`. Attach stays outside it. It draws nothing of its own: a row with the actions row's
 *   gap, no fill, edge or padding, so the tools sit where they sat before it existed. Drawn only when it holds a tool.
 * - `composer-key-hint`: the key hint in the action row, before the counter and Send (`keyHintPlacement="actions"`, web and desktop), in the
 *   below line's muted small type; under the card the hint is `composer-hint`.
 * - `composer-below`: the line under the card: "Also send to" (`composer-also-send`, its box `-also-box`, filled with the brand while `alsoSend`,
 *   and its tick `-also-tick`), the upload wait and the key hint (`composer-hint`).
 *
 * - `composer-suggestions`: the list typing `@` or `/` at the start of a word opens (people, or commands), or `:` and two characters (emoji), a
 *   listbox on the popover surface laid over what is above the card on web and desktop (it never moves the conversation), above the bar in the
 *   flow on the phone. Each row is `composer-suggestion` (the highlighted one, `data-highlighted`, on the hover wash): its mark
 *   (`-suggestion-icon`, the person's face, `-suggestion-avatar`, an extra-small Avatar in a box that holds it, or an emoji row's glyph,
 *   `-suggestion-emoji`, decorative, in the strong ink at the lead size in a 20px column), its name (`-suggestion-label`), a command's arguments in the mono face
 *   (`-suggestion-args`), its line (`-suggestion-detail`) and a note at its end (`-suggestion-tag`, "Not in channel"). With `suggestionHeading`
 *   the list opens with `composer-suggestions-heading` ("People" or "Commands"), in a menu label's small bold type; it is drawn only.
 *
 * `mobile:` is the phone's gap, inset and type (its sheet is `composerSheet` for the parts whose web classes a view cannot lose).
 */
export const composerSpec = {
  slots: {
    composer: "flex flex-col box-border min-w-0 relative w-full max-w-fluid-reading pl-4.5 pr-4.5 pt-0 pb-4 gap-1.5 font-sans mobile:max-w-full mobile:pl-2 mobile:pr-2 mobile:pt-1.5 mobile:pb-2",
    "composer-edit-banner": `${ROW} gap-1.5 px-1 text-primary animate-af-rise mobile:gap-2 mobile:px-2`,
    "composer-edit-icon": "block shrink-0 size-icon-md",
    "composer-edit-label": `${TEXT} text-caption font-semibold text-link mobile:text-body-sm mobile:font-sans mobile:flex-1`,
    "composer-edit-hint": `${TEXT} text-caption text-foreground-faint`,
    "composer-cancel": "flex-col justify-center min-h-target-min px-1.5 active:opacity-muted",
    "composer-cancel-text": "text-body-sm font-sans font-normal text-muted-foreground",
    "composer-offline": `block flex-row items-center box-border m-0 min-w-0 relative wrap-anywhere gap-2 p-1 text-caption text-foreground-faint animate-af-rise mobile:pl-3 mobile:pr-3 mobile:pt-1.5 mobile:pb-1.5 mobile:rounded-control mobile:bg-muted mobile:text-body-sm mobile:font-sans mobile:font-normal`,
    "composer-offline-icon": "block shrink-0 size-icon-md text-primary-soft-foreground",
    "composer-offline-text": `${TEXT} flex-1 mobile:min-w-0`,
    "composer-locked": `${ROW} gap-2.5 pt-3.25 pb-3.25 pl-3.75 pr-3.75 rounded-control border border-solid border-border-emphasis bg-recessed mobile:rounded-sheet mobile:pl-4 mobile:pr-4 mobile:pt-3 mobile:pb-3`,
    "composer-locked-icon": "block shrink-0 size-icon-default text-muted-foreground",
    "composer-locked-body": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5 mobile:min-w-0",
    "composer-locked-title": `${TEXT} text-body-sm font-bold text-foreground-strong mobile:text-body mobile:font-sans`,
    "composer-locked-detail": `${TEXT} text-caption text-muted-foreground mobile:text-body-sm mobile:font-sans mobile:font-normal`,
    "composer-card": "flex flex-col box-border min-w-0 relative rounded-control border border-solid border-border bg-card shadow-hairline transition-edge mobile:rounded-sheet",
    "composer-toolbar": `${ROW} gap-0.5 pt-1.5 pl-2 pr-2 pb-0 text-muted-foreground`,
    "composer-toolbar-button": "rounded-tag",
    "composer-toolbar-rule": "shrink-0 h-3.5 w-px mx-1 bg-border",
    "composer-staged": `${ROW} flex-wrap gap-1.5 pt-2 pl-2 pr-2 pb-0`,
    "composer-field": `${ROW} items-end`,
    "composer-input": "block box-border m-0 min-w-0 w-full min-h-5.5 max-h-55 pt-2 pl-3.5 pr-3.5 pb-1 overflow-auto cursor-text text-body text-foreground",
    "composer-editable": "block box-border min-w-0 whitespace-pre-wrap wrap-anywhere",
    "composer-placeholder": "absolute start-0 end-0 top-0 truncate pointer-events-none select-none text-placeholder",
    "composer-paragraph": "relative block box-border m-0 min-w-0",
    "composer-strong": richTextSpec.slots["rich-text-strong"],
    "composer-emphasis": richTextSpec.slots["rich-text-emphasis"],
    "composer-underline": richTextSpec.slots["rich-text-underline"],
    "composer-strike": richTextSpec.slots["rich-text-strike"],
    "composer-code": richTextSpec.slots["rich-text-code"],
    "composer-code-block":
      "block box-border m-0 min-w-0 max-w-full px-3 py-2 rounded-control border border-solid border-border bg-muted font-mono text-size-body-sm leading-5 text-foreground-strong whitespace-pre-wrap",
    "composer-quote": "block box-border min-w-0 m-0 ps-3 border-0 border-s-2 border-solid border-border-strong text-muted-foreground",
    "composer-list": "block box-border min-w-0 m-0 ps-6 list-disc data-[ordered=true]:list-decimal marker:text-muted-foreground",
    "composer-list-item": "box-border min-w-0 ps-0.5",
    "composer-link": richTextSpec.slots["rich-text-link"],
    "composer-mention": "px-0.5 rounded-tag bg-primary-soft text-primary-soft-foreground font-medium box-decoration-clone",
    "composer-channel": "font-medium text-link",
    "composer-actions": `${ROW} gap-px pt-1.25 pl-2 pr-2 pb-1.75`,
    "composer-action": "",
    "composer-tool-group": "flex flex-row items-center box-border gap-px",
    "composer-spacer": "flex-1 min-w-0",
    "composer-counter": `${TEXT} pe-1.5 tabular-nums whitespace-nowrap text-size-micro text-foreground-faint`,
    "composer-send": "ms-1",
    "composer-footer": "flex flex-col box-border min-w-0 relative",
    "composer-below": `${ROW} gap-3 min-h-5 px-1`,
    "composer-also-send":
      "block flex-row items-center box-border min-w-0 relative wrap-anywhere appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 " +
      "[font-family:inherit] [font-weight:inherit] [font-style:inherit] [text-align:inherit] no-underline cursor-pointer gap-1.5 rounded-tag text-caption text-muted-foreground " +
      "hover:text-foreground-strong focus-visible:shadow-focus",
    "composer-also-box": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-3.75 rounded-checkbox border border-solid border-border-emphasis bg-card text-primary-foreground",
    "composer-also-label": `${TEXT} whitespace-nowrap`,
    "composer-also-tick": "block shrink-0 size-icon-sm animate-pop",
    "composer-hint": `${TEXT} whitespace-nowrap text-size-micro leading-4 text-foreground-faint`,
    "composer-key-hint": `${TEXT} truncate pe-1.5 text-size-micro leading-4 text-foreground-faint`,
    "composer-suggestions":
      "flex flex-col box-border min-w-0 absolute bottom-full start-0 end-0 mb-1.5 z-popover max-h-70 overflow-y-auto p-1.5 gap-px rounded-control border border-solid border-border bg-popover text-popover-foreground shadow-menu animate-af-fade",
    "composer-suggestion": `${ROW} gap-2 px-2 py-1.5 rounded-row text-body text-foreground cursor-pointer data-[highlighted=true]:bg-accent`,
    "composer-suggestions-heading": `${TEXT} px-2 pt-1.5 pb-1 text-size-micro font-bold text-foreground-faint`,
    "composer-suggestion-icon": "block shrink-0 size-icon-md text-muted-foreground",
    "composer-suggestion-avatar": "flex shrink-0",
    "composer-suggestion-emoji": `${TEXT} shrink-0 w-5 text-center text-size-lead leading-none font-normal text-foreground-strong`,
    "composer-suggestion-label": `${TEXT} shrink-0 max-w-1/2 truncate font-medium text-foreground-strong`,
    "composer-suggestion-args": `${TEXT} shrink-0 truncate font-mono text-size-caption text-muted-foreground`,
    "composer-suggestion-detail": `${TEXT} flex-1 truncate text-size-body-sm text-muted-foreground`,
    "composer-suggestion-tag": `${TEXT} shrink-0 ms-auto px-1.5 rounded-tag bg-muted text-size-micro leading-4 font-medium text-muted-foreground whitespace-nowrap`,
  },
  variants: {
    mode: {
      default: {},
      editing: { "composer-card": "border-primary-border" },
      thread: {},
      offline: { "composer-card": "bg-recessed" },
      readonly: {},
      archived: {},
    },
    size: {
      default: {},
      // The big ask box of a home screen: the card corner, a taller field and more room around it.
      hero: {
        "composer-card": "rounded-card",
        "composer-input": "min-h-16 max-h-80 pt-4 pl-5 pr-5 pb-2 text-title",
        "composer-actions": "pt-2 pl-3 pr-3 pb-3",
        "composer-footer": "pl-3 pr-3 pb-3",
      },
    },
    inline: {
      true: { "composer-field": "gap-px pt-1.25 pl-2 pr-2 pb-1.75" },
      false: {},
    },
    focused: {
      true: { "composer-card": "border-border-selected" },
      false: {},
    },
    tooLong: {
      true: { "composer-counter": "text-destructive-text font-semibold" },
      false: {},
    },
    alsoSend: {
      true: { "composer-also-box": "border-primary bg-primary" },
      false: {},
    },
  },
  defaultVariants: { mode: "default", size: "default", inline: false, focused: false, tooLong: false, alsoSend: false },
} as const satisfies VariantSpec;

/**
 * The phone's parts whose web classes a view cannot lose (a `min-w-0` or an `items-center` the web draws and the phone's 1.2 style did not), and
 * the ones whose type and box are the phone's own: its field, its tool row, its counter, its checkbox. Read by the phone kit beside
 * `composerSpec`; a slot here replaces the web's.
 */
export const composerSheet = {
  slots: {
    "composer-staged": "flex-row flex-wrap gap-1.5 pt-2 px-2",
    "composer-field": "flex-row items-end",
    "composer-input": "w-full min-h-8.5 max-h-28 py-1.75 px-3 text-size-body leading-5 text-foreground font-sans font-normal align-top",
    "composer-actions": "flex-row items-center pb-1 px-1",
    "composer-action": "size-9 pointer-coarse:size-9",
    "composer-tool-group": "flex-row items-center",
    "composer-spacer": "flex-1 mobile:min-w-0",
    "composer-counter": "self-end pr-1.5 pb-2 tabular-nums text-body-sm font-sans font-normal text-foreground-faint",
    "composer-send": "size-9 pointer-coarse:size-9",
    "composer-below": "flex-row items-center gap-3 min-h-5 px-2",
    "composer-also-send": "flex-row items-center gap-2 mobile:min-h-target-min rounded-tag text-body-sm font-sans font-normal text-muted-foreground",
    "composer-also-box": "items-center justify-center size-5 rounded-checkbox border border-border-emphasis bg-card text-primary-foreground",
    "composer-also-tick": "size-icon-sm",
    "composer-hint": "text-caption font-sans font-normal text-foreground-faint",
    "composer-suggestions": "mobile:min-w-0 max-h-60 p-1.5 rounded-sheet border border-border bg-popover",
    "composer-suggestion": "flex-row items-center gap-2 px-2 py-2 mobile:min-h-target-min rounded-row active:bg-accent",
    "composer-suggestions-heading": "px-2 pt-1.5 pb-1 font-sans font-bold text-caption text-foreground-faint",
    "composer-suggestion-icon": "size-icon-md text-muted-foreground",
    "composer-suggestion-avatar": "shrink-0",
    "composer-suggestion-emoji": "shrink-0 w-5 text-center font-normal text-size-lead leading-6 text-foreground-strong",
    "composer-suggestion-label": "shrink-0 max-w-1/2 font-sans font-medium text-body text-foreground-strong",
    "composer-suggestion-args": "shrink-0 font-mono text-size-caption text-muted-foreground",
    "composer-suggestion-detail": "flex-1 mobile:min-w-0 font-sans font-normal text-body-sm text-muted-foreground",
    "composer-suggestion-tag": "shrink-0 px-1.5 rounded-tag bg-muted font-sans font-medium text-micro text-muted-foreground",
  },
  variants: {
    size: {
      default: {},
      hero: { "composer-input": "min-h-24 max-h-52 pt-4 px-4 pb-2 text-size-title leading-6", "composer-actions": "px-2 pb-2" },
    },
    inline: {
      true: { "composer-field": "pt-0 pb-1 px-1" },
      false: {},
    },
    tooLong: {
      true: { "composer-counter": "text-destructive-text font-semibold" },
      false: {},
    },
    alsoSend: {
      true: { "composer-also-box": "border-primary bg-primary" },
      false: {},
    },
  },
  defaultVariants: { size: "default", inline: false, tooLong: false, alsoSend: false },
} as const satisfies VariantSpec;
