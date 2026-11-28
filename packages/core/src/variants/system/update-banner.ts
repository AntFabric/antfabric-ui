import type { VariantSpec } from "../../variants";

/**
 * UpdateBanner (2.0, a pattern): what the app says about a new release, three different things on three platforms. Its parts are its own `data-slot`s,
 * composed with the kit's Button; drawn from 1.2's recipe, class for class. `updateBannerPhone` is the phone's own: a card with the version row and a
 * "Restart to apply?" sheet.
 *
 * - `update-banner`: the root, `max-w-full`, 12 between its children, 520 wide on the web (`w-130`) and the phone card's 361 on the phone; the desktop's 224 is the kit's
 *   (`w-56`, merged over the web's), so a product's own width class beats either.
 * - Web: `update-banner-banner`, an inverse pill (`rounded-banner`: a pill in AntFabric's look, the card's corners in neutral) with a glyph (`update-banner-banner-icon`),
 *   a sentence (`update-banner-banner-text`) and a Reload Button, fading in.
 * - Desktop: `update-banner-card`, the window glyph with an arrow badge (drawn from core's `ART_UPDATE`, which is geometry the classes do not say), a title and
 *   a detail (`update-banner-card-text`, `-card-title`, `-card-detail`: the failure's reason in the danger ink) and the action's glyph (`update-banner-card-icon`). While the
 *   updater works it is a plain card; otherwise a bare button (`update-banner-card-holder` is the column it sits in), rising in, with the hover wash and the focus ring.
 *   Collapsed to the rail it is `update-banner-rail-icon` (a 40 circle) with its glyph (`update-banner-rail-glyph`) and, while something waits, a `update-banner-rail-dot`
 *   (a cut-out ring of the chrome colour, danger when it failed).
 */
const reset =
  "appearance-none border-solid m-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit no-underline cursor-pointer";
const text = "block box-border m-0 min-w-0 wrap-anywhere";

export const updateBannerSpec = {
  slots: {
    "update-banner": "flex flex-col box-border min-w-0 relative max-w-full gap-3 font-sans w-130 mobile:w-90.25",
    "update-banner-banner": "flex flex-row items-center box-border min-w-0 relative py-1.5 ps-3 pe-1.5 animate-af-fade gap-2 rounded-banner bg-inverse text-inverse-foreground shadow-pill",
    "update-banner-banner-icon": "block shrink-0 size-icon-md",
    "update-banner-banner-text": `${text} flex-1 text-size-body-sm font-medium`,
    "update-banner-card-holder": "flex flex-col box-border min-w-0 relative w-full",
    "update-banner-card":
      "flex flex-row items-center box-border min-w-0 relative w-full px-2.75 text-left rtl:text-right transition-wash-base gap-2.5 py-2.25 rounded-card bg-raised shadow-card border border-solid border-border " +
      "hover:bg-accent focus-visible:shadow-focus",
    "update-banner-card-text": "flex flex-col box-border min-w-0 relative flex-1 gap-px",
    "update-banner-card-title": `${text} truncate leading-readable text-size-body-sm font-semibold tracking-tight text-foreground-strong`,
    "update-banner-card-detail": `${text} truncate leading-readable text-size-micro text-foreground-faint`,
    "update-banner-card-icon": "block shrink-0 size-icon-md text-foreground-subtle",
    "update-banner-rail-icon": `flex flex-col box-border min-w-0 relative ${reset} border-0 border-transparent [background:none] p-0 [text-align:inherit] items-center justify-center size-10 rounded-circle text-foreground aria-disabled:cursor-default hover:bg-accent focus-visible:shadow-focus`,
    "update-banner-rail-glyph": "block shrink-0 size-icon-default",
    "update-banner-rail-dot": "absolute top-1.75 right-1.75 size-dot-default rounded-circle bg-primary ring-2 ring-chrome animate-pop",
  },
  variants: {
    stage: {
      available: { "update-banner-card": `${reset} animate-af-rise` },
      downloading: { "update-banner-card": "animate-af-fade" },
      installing: { "update-banner-card": "animate-af-fade" },
      ready: { "update-banner-card": `${reset} animate-af-rise` },
      failed: { "update-banner-card": `${reset} animate-af-rise`, "update-banner-card-detail": "text-destructive-text", "update-banner-rail-dot": "bg-destructive-text" },
      checking: {},
      latest: {},
      "store-required": {},
    },
  },
  defaultVariants: { stage: "available" },
} as const satisfies VariantSpec;

/**
 * The phone's own: a card holding the version row, the failure or the note and the buttons, and the "Restart to apply?" sheet with its grabber. A view is a
 * column that is already `flex` and `border-box`, and every text carries its own type.
 */
export const updateBannerPhone = {
  slots: {
    "update-banner": "max-w-full gap-3 w-90.25",
    "update-banner-card": "gap-3 px-3 py-4 rounded-card bg-raised border border-border",
    "update-banner-version-row": "flex-row items-center gap-3",
    "update-banner-version-tile": "items-center justify-center size-8 rounded-control bg-muted",
    "update-banner-version-icon": "size-icon-default text-muted-foreground",
    "update-banner-version-text": "flex-1 text-body font-normal text-foreground-strong",
    "update-banner-error": "text-body-sm font-normal text-destructive-text",
    "update-banner-note": "text-body-sm font-normal text-muted-foreground",
    "update-banner-sheet": "pt-1.5 pb-6 gap-2 px-5 rounded-sheet bg-raised",
    "update-banner-grabber": "self-center mb-2 w-9 h-1.25 rounded-pill bg-border-muted",
    "update-banner-sheet-title": "text-h3 font-semibold text-foreground-strong",
    "update-banner-sheet-body": "mb-3 text-body-sm font-normal text-muted-foreground",
  },
} as const satisfies VariantSpec;
