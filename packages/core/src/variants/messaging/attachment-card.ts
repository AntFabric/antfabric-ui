import type { VariantSpec } from "../../variants";

/** A native `<button>` or `<a>` with the browser's look taken off (1.2's `pressable`), as Chip's buttons write it. */
const RESET =
  "flex box-border min-w-0 relative appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] text-[length:inherit] [font-weight:inherit] [font-style:inherit] " +
  "text-inherit leading-[inherit] [text-align:inherit] no-underline cursor-pointer";

/** A line of text: the browser's span as 1.2's `text` drew it. */
const TEXT = "block box-border m-0 min-w-0 wrap-anywhere";

/**
 * AttachmentCard (2.0, a pattern): what a message carries besides words, in five cards (`file`, `image`, `link`, `voice`, and the `compact` chip in
 * the composer tray). It composes Button (download, cancel, retry, remove, play: classes on a Button are the kit's `className`, never a slot) and Icon; its other parts are its own `data-slot`s.
 *
 * - `attachment-card`: the root, which only holds the card at its own width.
 * - File: `attachment-card-file-card` (`w-80`, the phone's 300), its press `-file-open` (`disabled:cursor-default` until it is ready), the
 *   `-badge` (`fileType` is its family: a fill and an ink; the phone's tile is recessed with the glyph, `-badge-icon`, tinted in the family's ink;
 *   `compact` is the chip's smaller one) with its letters `-badge-text` on the web, or the family's icon in `-badge-icon` with `badgeIcon` (`attachmentGlyph`), the `-file-name` (its head, `-file-name-head`, truncates and its
 *   tail, `-file-name-tail`, survives: the phone's Text ellipsizes in the middle), `-text` (the column the name and the line below it sit in),
 *   `-meta` (type and size), `-paused`, `-failed`, and the upload's `-track-wrap` / `-track` with its `-fill` (`status` paused turns it warning).
 * - Image: `-image-card` (the card's width and the picture's height are the `-image` slot's: a product sizes the picture with a class on it, 1.2 fixed it
 *   at 360 by 225), `-image-open` the press over it, `-scrim` and `-image-track` while it uploads, `-failed-overlay` with its `-failed-icon` and
 *   `-failed-title` when it did not. The card names the group (`group/image`) its Download Button reads the pointer from: with `downloadable` and a ready picture the
 *   Button (`secondary`, `icon-sm`, on the corner, `absolute top-2 end-2`) keeps its own `data-slot="button"` and takes `classNames["attachment-card-image-download"]`;
 *   on a mouse it fades in with the card's hover or its own focus, on a touch screen it is always there.
 * - Thumbnail (a ready file with `thumbnail`): the image card's frame, press and picture (`-image-card`, `-image-open`, `-image`, so the same classes
 *   size it), the picture in `-thumbnail` with the file's `-badge` on its top corner (`-thumbnail-badge`), and the name and meta under it in
 *   `-thumbnail-caption`. A video's poster (`fileType` video) adds `-poster-scrim` over the picture with the round `-poster-play` and its
 *   `-poster-play-icon` in the middle, and `-poster-duration` on the bottom corner.
 * - Link: `-link-card` (a quote edge on the leading side: logical sides, so it flips in right-to-left), `-link-open` (the `<a>`), `-link-body`, `-link-site`,
 *   `-link-icon`, `-link-domain`, `-link-title`, `-link-desc`, and `-link-thumb`; its remove Button is laid on the card's corner (`absolute top-0 -end-1.5`).
 * - Voice: `-voice-card`, a play Button (`bg-muted text-foreground`), `-wave` holding the `-bar`s (`played` bars are the brand's) and the `-duration`.
 * - Chip: `-chip`, `-chip-open`, `-chip-thumb`.
 *
 * `mobile:` is the phone's width and type (one step larger, regular weight: deliberate platform idioms); `attachmentCardPhone` is what only the phone
 * says differently. Its layout has no hover; a press dims (`mobile:active:opacity-70`).
 */
export const attachmentCardSpec = {
  slots: {
    "attachment-card": "flex flex-col box-border min-w-0 relative self-start max-w-full font-sans",
    "attachment-card-file-card":
      "flex flex-row items-center box-border min-w-0 relative w-80 mobile:w-75 max-w-full gap-3 p-2 mobile:pr-3 mobile:min-h-target-min rounded-card border border-solid border-border bg-card text-foreground",
    "attachment-card-file-open": `${RESET} flex-row items-center flex-1 mobile:min-w-0 gap-2.5 mobile:gap-3 rounded-control focus-visible:shadow-focus disabled:cursor-default mobile:active:opacity-70`,
    "attachment-card-badge":
      "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-10 font-black leading-none rounded-control mobile:rounded-input",
    "attachment-card-badge-text": `${TEXT} text-micro`,
    "attachment-card-badge-icon": "size-icon-default",
    "attachment-card-text": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5",
    "attachment-card-file-name": "flex flex-row items-center box-border min-w-0 relative whitespace-nowrap text-body-sm mobile:text-body font-semibold text-foreground-strong",
    "attachment-card-file-name-head": `${TEXT} truncate shrink whitespace-pre`,
    "attachment-card-file-name-tail": `${TEXT} shrink-0 whitespace-pre`,
    "attachment-card-meta": `${TEXT} truncate tabular-nums text-caption mobile:text-body-sm mobile:font-normal text-muted-foreground`,
    "attachment-card-paused": `${TEXT} text-caption mobile:text-body-sm mobile:font-normal text-warning`,
    "attachment-card-failed": `${TEXT} line-clamp-2 text-caption mobile:text-body-sm mobile:font-normal text-destructive-text`,
    "attachment-card-track-wrap": "block mt-1",
    "attachment-card-track": "flex flex-col box-border min-w-0 relative h-0.75 shrink-0 overflow-hidden rounded-pill bg-muted mobile:mt-1",
    "attachment-card-fill": "block h-full rounded-pill bg-primary transition-meter",
    "attachment-card-image-card": "group/image flex flex-col box-border min-w-0 relative w-90 mobile:w-55 max-w-full overflow-hidden rounded-card border border-solid border-border bg-recessed",
    "attachment-card-image-open": `${RESET} flex-col w-full hover:opacity-94 focus-visible:inset-ring-3 focus-visible:inset-ring-ring disabled:cursor-default mobile:active:opacity-85`,
    "attachment-card-image": "block w-full h-56.25 mobile:h-41.25 shrink-0 object-cover",
    "attachment-card-scrim": "flex flex-col box-border min-w-0 relative absolute inset-0 justify-end pointer-events-none p-2 bg-scrim-soft",
    "attachment-card-image-track": "flex flex-col box-border min-w-0 relative h-1 shrink-0 overflow-hidden rounded-pill bg-overlay",
    "attachment-card-failed-overlay": "flex flex-col box-border min-w-0 relative absolute inset-0 items-center justify-center gap-1.5 p-3 text-center bg-overlay",
    "attachment-card-failed-icon": "block shrink-0 size-icon-lg text-destructive-text",
    "attachment-card-failed-title": `${TEXT} line-clamp-2 text-caption mobile:text-body-sm font-semibold text-foreground-strong`,
    "attachment-card-thumbnail": "flex flex-col box-border min-w-0 relative w-full shrink-0",
    "attachment-card-thumbnail-badge": "flex flex-col box-border min-w-0 absolute top-2 start-2",
    "attachment-card-thumbnail-caption": "flex flex-col box-border min-w-0 relative gap-0.5 px-3 py-2 text-start bg-card border-t border-solid border-border",
    "attachment-card-poster-scrim": "flex flex-col box-border min-w-0 absolute inset-0 items-center justify-center pointer-events-none bg-scrim-soft",
    "attachment-card-poster-play": "flex flex-col box-border min-w-0 relative items-center justify-center size-12 rounded-pill bg-overlay text-foreground-strong",
    "attachment-card-poster-play-icon": "block shrink-0 size-icon-lg",
    "attachment-card-poster-duration": `${TEXT} absolute bottom-2 end-2 px-1.5 py-0.5 overflow-hidden rounded-tag tabular-nums text-caption font-semibold bg-inverse text-inverse-foreground`,
    "attachment-card-link-card":
      "flex flex-row box-border min-w-0 relative w-120 mobile:w-75 max-w-full py-1 ps-3 pe-5 border-s-3 border-solid border-s-border-muted",
    "attachment-card-link-open": `${RESET} flex-row items-start flex-1 mobile:min-w-0 gap-3 rounded-tag focus-visible:shadow-focus mobile:active:opacity-70`,
    "attachment-card-link-body": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5",
    "attachment-card-link-site": "flex flex-row items-center box-border min-w-0 relative gap-1 text-foreground-faint",
    "attachment-card-link-icon": "block shrink-0 size-icon-sm",
    "attachment-card-link-domain": `${TEXT} truncate text-caption font-semibold mobile:text-foreground-faint mobile:shrink`,
    "attachment-card-link-title": `${TEXT} line-clamp-2 text-body-sm mobile:text-body font-semibold text-link`,
    "attachment-card-link-desc": `${TEXT} line-clamp-2 text-body-sm text-muted-foreground mobile:font-normal`,
    "attachment-card-link-thumb": "block size-18 shrink-0 object-cover box-border rounded-control border border-solid border-border",
    "attachment-card-voice-card": "flex flex-row items-center box-border min-w-0 relative w-75 mobile:w-70 max-w-full py-1.5 ps-1.5 pe-3.5 gap-2.5 rounded-pill bg-muted",
    "attachment-card-wave": "flex flex-row items-center box-border min-w-0 relative gap-0.5 flex-1 h-7 overflow-hidden",
    "attachment-card-bar": "w-0.75 shrink-0 rounded-pill bg-placeholder data-[played=true]:bg-primary",
    "attachment-card-duration": `${TEXT} shrink-0 tabular-nums text-caption mobile:text-size-body-sm font-semibold text-muted-foreground`,
    "attachment-card-chip": "flex flex-row items-center box-border min-w-0 relative w-65 mobile:w-55 max-w-full py-1.5 ps-1.5 pe-1 gap-2 border border-solid border-border rounded-tile bg-card",
    "attachment-card-chip-open": `${RESET} flex-row items-center flex-1 mobile:min-w-0 gap-2 rounded-tag focus-visible:shadow-focus mobile:active:opacity-70`,
    "attachment-card-chip-thumb": "block size-9 shrink-0 object-cover box-border border border-solid border-border",
  },
  variants: {
    fileType: {
      pdf: { "attachment-card-badge": "bg-destructive-soft text-destructive-text" },
      doc: { "attachment-card-badge": "bg-info-soft text-info" },
      sheet: { "attachment-card-badge": "bg-success-soft text-success" },
      deck: { "attachment-card-badge": "bg-warning-soft text-warning" },
      image: { "attachment-card-badge": "bg-tag-info text-tag-info-foreground" },
      video: { "attachment-card-badge": "bg-tag-brand text-tag-brand-foreground" },
      audio: { "attachment-card-badge": "bg-primary-soft text-primary-soft-foreground" },
      archive: { "attachment-card-badge": "bg-tag-neutral text-tag-neutral-foreground" },
      code: { "attachment-card-badge": "bg-inverse text-inverse-foreground mobile:text-foreground-strong" },
      other: { "attachment-card-badge": "bg-muted text-muted-foreground" },
    },
    status: {
      ready: {},
      uploading: {},
      paused: { "attachment-card-fill": "bg-warning" },
      failed: {},
    },
    compact: {
      true: { "attachment-card-badge": "size-9" },
      false: {},
    },
  },
  defaultVariants: { fileType: "other", status: "ready", compact: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: the file badge's recessed tile whatever the family (the family tints its glyph through `attachmentCardSpec`'s `text-*` ink; this is
 * the fill), and a bar that has played (the phone has no `data-[played=true]:`).
 */
export const attachmentCardPhone = {
  slots: { "attachment-card-badge": "bg-recessed", "attachment-card-bar": "" },
  variants: {
    played: {
      true: { "attachment-card-bar": "bg-primary" },
      false: {},
    },
  },
  defaultVariants: { played: false },
} as const satisfies VariantSpec;
