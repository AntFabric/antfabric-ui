import type { VariantSpec } from "../../variants";

/**
 * InAppBanner (2.0, a pattern): the foreground notification. Its parts are its own `data-slot`s; the dismiss button, the reply and action
 * buttons are the kit's Button and the sender's face is the kit's Avatar, each keeping its own `data-slot`.
 *
 * - `in-app-banner`: the 380 wide group the card sits in. `in-app-banner-card`: the card (a raised fill, a hairline edge, the float shadow),
 *   sliding in from the trailing edge (`animate-af-slide-left`, mirrored in a right-to-left tree).
 * - `in-app-banner-hit`: the button that opens the conversation, holding the leading tile or face and the text column; its right padding keeps
 *   the text clear of the dismiss button. `-tile` and `-tile-icon`: the glyph on a tile, for an event that has no sender.
 * - `-title` (one line) with its `-context` after it, `-time`, `-body` (two lines) with its `-lead`, and `-more` (how many wait behind this one).
 * - `-content` (the text column beside the face) with its `-head` (title and time on one baseline).
 * - Web and desktop: `-dismiss` (the × floating over the card's trailing corner: the kit's Button, positioned by this slot), `-actions` (the Reply and action buttons, under
 *   the text), `-reply` (the inline reply's row), `-field` (its box) and `-error` (why it did not send).
 *
 * `inAppBannerPhone` is the phone's: its card is Liquid Glass where the system has it, with the pill shadow, tighter padding at the bottom and a
 * `-grabber` in place of the reply; its text parts carry the type weight a phone `Text` needs to name a font file.
 * Chosen from existing tokens, nothing new.
 */
export const inAppBannerSpec = {
  slots: {
    "in-app-banner": "flex flex-col box-border min-w-0 relative w-95",
    "in-app-banner-card":
      "flex flex-col box-border min-w-0 relative gap-2 p-3 rounded-card bg-raised border border-solid border-border shadow-float font-sans animate-af-slide-left rtl:animate-af-slide-right",
    "in-app-banner-hit":
      "flex flex-row items-start box-border min-w-0 relative appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left rtl:text-right no-underline cursor-pointer gap-3 pe-7 rounded-row focus-visible:shadow-focus",
    "in-app-banner-tile": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-avatar-md rounded-control bg-primary-soft text-primary",
    "in-app-banner-tile-icon": "block shrink-0 size-icon-default",
    "in-app-banner-content": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5",
    "in-app-banner-head": "flex flex-row box-border min-w-0 relative items-baseline gap-2",
    "in-app-banner-title": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 text-body-sm font-semibold text-foreground-strong",
    "in-app-banner-context": "font-normal text-muted-foreground",
    "in-app-banner-time": "block box-border m-0 min-w-0 wrap-anywhere shrink-0 text-size-caption text-foreground-faint",
    "in-app-banner-body": "box-border m-0 min-w-0 wrap-anywhere line-clamp-2 text-body-sm text-foreground",
    "in-app-banner-lead": "text-muted-foreground",
    "in-app-banner-more": "block box-border m-0 min-w-0 wrap-anywhere mt-0.5 text-size-caption text-foreground-faint",
    "in-app-banner-dismiss": "absolute top-2 end-2",
    "in-app-banner-actions": "flex flex-row items-center box-border min-w-0 relative flex-wrap gap-1 ps-avatar-md -mt-0.5 animate-af-fade",
    "in-app-banner-reply": "flex flex-row items-center box-border min-w-0 relative gap-1.5 ps-avatar-text-0 animate-af-fade",
    "in-app-banner-field":
      "appearance-none bg-transparent [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] m-0 p-0 min-w-0 box-border resize-none flex-1 h-control-xs px-3 rounded-action bg-card border border-solid border-border-entry text-size-body-sm text-foreground-strong focus-visible:border-border-strong focus-visible:shadow-focus",
    "in-app-banner-error": "block box-border m-0 min-w-0 wrap-anywhere ps-avatar-text-0 text-size-caption text-destructive-text",
  },
} as const satisfies VariantSpec;

/** The phone's banner: the group at the phone card's width, the glass card, the pill shadow (a style, `shadowStyle`), the grabber. */
export const inAppBannerPhone = {
  slots: {
    "in-app-banner": "w-90.25",
    "in-app-banner-card": "gap-1.5 pt-3 px-3 pb-1.5 rounded-card bg-raised border border-border font-sans",
    "in-app-banner-hit": "flex-row items-start gap-3 rounded-row active:opacity-70",
    "in-app-banner-tile": "items-center justify-center size-avatar-md rounded-control bg-primary-soft text-primary",
    "in-app-banner-tile-icon": "size-icon-default",
    "in-app-banner-content": "flex-1 mobile:min-w-0 gap-0.5",
    "in-app-banner-head": "flex-row items-baseline gap-2",
    "in-app-banner-title": "flex-1 text-body-sm font-semibold text-foreground-strong",
    "in-app-banner-context": "text-size-body-sm font-normal text-muted-foreground",
    "in-app-banner-time": "shrink-0 text-size-caption font-normal text-foreground-faint",
    "in-app-banner-body": "text-body-sm font-normal text-foreground",
    "in-app-banner-lead": "text-body-sm font-normal text-muted-foreground",
    "in-app-banner-more": "mt-0.5 text-size-caption font-normal text-foreground-faint",
    "in-app-banner-grabber": "self-center mt-1 w-9 h-1.25 rounded-pill bg-border-muted",
  },
} as const satisfies VariantSpec;
