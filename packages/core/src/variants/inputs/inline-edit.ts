import type { VariantSpec } from "../../variants";

/**
 * InlineEdit: words that become a field when pressed (a channel's topic, a name in a details panel). Enter or leaving the field saves, Escape
 * puts the words back; with nothing in it, the placeholder is drawn in its place ("Add a topic").
 *
 * - `inline-edit`: the box, as wide as its parent gives it.
 * - `inline-edit-display`: the words at rest, a `<button>` that reads as text: no fill until the pointer is over it (the hover wash), the
 *   kit's focus ring, and the field's own corner so the wash and the field sit in one place. Every default an app's preflight resets on a
 *   `<button>` is set here (its fill, edge, margin, alignment and font).
 * - `inline-edit-text`: the words, in the body type, kept as written (a line break in a multi-line value stays) and wrapped anywhere so a
 *   long address cannot push the box wider. `data-empty` draws the placeholder's ink; `data-disabled` the faint ink.
 * - `inline-edit-field`: the field while editing, the kit's Input (md, the toolbar and header field) or Textarea (`multiline`), across the
 *   box.
 *
 * The phone reads `inlineEditPhone` over the same slots: a Pressable around a `Text`, then the kit's Input or Textarea.
 */
export const inlineEditSpec = {
  slots: {
    "inline-edit": "flex flex-col box-border min-w-0 max-w-full",
    "inline-edit-display":
      "flex flex-row items-start box-border w-full min-w-0 m-0 px-1.5 py-1 appearance-none border-0 border-solid border-transparent bg-transparent rounded-control " +
      "text-start [font-family:inherit] cursor-text transition-control hover:bg-accent [outline:none] focus-visible:shadow-focus disabled:cursor-not-allowed disabled:hover:bg-transparent",
    "inline-edit-text":
      "block flex-1 box-border min-w-0 font-sans text-body font-normal text-foreground whitespace-pre-wrap wrap-anywhere data-[empty=true]:text-placeholder data-[disabled=true]:text-foreground-faint",
    "inline-edit-field": "w-full",
  },
} as const satisfies VariantSpec;

/** What the phone draws (`defineVariants(inlineEditPhone, { merge: nativeClasses })`): the same parts, the type on the `Text`. */
export const inlineEditPhone = {
  slots: {
    "inline-edit": "mobile:min-w-0 max-w-full",
    "inline-edit-display": "flex-row items-start w-full mobile:min-w-0 px-1.5 py-1.5 rounded-control active:bg-accent",
    "inline-edit-text": "flex-1 mobile:min-w-0 font-sans font-normal text-body text-foreground data-[empty=true]:text-placeholder data-[disabled=true]:text-foreground-faint",
    "inline-edit-field": "w-full",
  },
} as const satisfies VariantSpec;
