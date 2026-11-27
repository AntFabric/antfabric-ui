import type { VariantSpec } from "../../variants";

/**
 * Toast (replaces 1.2's `Toast`, with `tone` now `variant` and `error` now `danger`: audit S3-17, one status set): a short sentence about
 * something that just happened, on an ink pill that leaves by itself. Built in-house on `announce()`: Radix's Toast draws its own live
 * region, which the kit's live-region rule forbids (a status is spoken with `announce()`, never read from a region that arrives holding its text).
 *
 * - `toast`: the root, the pill. A row with a 12 by 11 inset, the card radius (1.2's 13px; the kit has no 13, and the banners beside it
 *   are the card's: audit's "different radii for the same job across Toast, the banners and the notification rows"), the ink fill and its text, the
 *   pill shadow, centred in its stack and capped at 520px (`max-w-130`: MISSING_COMPONENTS section 7; an app lifts it with `className`). It rises in
 *   (`animate-af-rise`) and, `dismissed`, fades and drops back (`opacity-clear translate-y-2`, `transition-leave`), inert. The phone's pill is
 *   tighter (`mobile:`), is not capped, and keeps 1.2's 8pt corner (a style: the kit has no 8), its entrance and exit being `Enter` and `Animated`.
 * - `toast-mark`, `toast-mark-icon`, `toast-mark-bang`: the web's 20px disc holding the tick or the info glyph (3px stroke), or a `!` for a danger.
 *   `variant` sets its fill: the brand, or the success ink in neutral (`bg-inverse-success`), the danger fill, or a 12% wash of the ink
 *   (`bg-inverse-soft`; 1.2 mixed the ink itself, a `color-mix` no class can say).
 * - `toast-icon`: the phone's bare glyph in the pill's ink, a danger's the danger fill (the pale ink falls to 2.3:1 on the light pill in dark themes).
 * - `toast-title`, `toast-description`: the message (body-small medium, two lines clamped; 1.2's only text) and a second line under it (caption,
 *   the pill's ink at the hint opacity). The phone's `Text` inherits nothing, so each says its ink.
 * - `toast-action`: one verb on a chip (caption semibold, the ink's 12% wash, a 16% one under the pointer; 1.2's was 20%: one step the kit has).
 *   The focus ring is the pill's ink, 2px. 1.2 drew the label in a span of its own (`actionText`): it is the button's own type now.
 * - `toast-close`, `toast-close-icon`: the × beside an action, a 24px target (`size-control-icon-sm`; the phone's tap is the whole toast), at 80%
 *   until the pointer is on it.
 */
export const toastSpec = {
  slots: {
    toast:
      "flex flex-row items-center box-border min-w-0 relative self-center max-w-130 gap-3 px-4 py-2.75 rounded-card bg-inverse text-inverse-foreground shadow-pill font-sans transition-leave " +
      "mobile:self-stretch mobile:max-w-full mobile:gap-2 mobile:px-3 mobile:py-2",
    "toast-mark": "flex flex-col items-center justify-center box-border min-w-0 relative shrink-0 size-5 rounded-circle",
    "toast-mark-icon": "block shrink-0 size-icon-sm",
    "toast-mark-bang": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption font-bold leading-none",
    "toast-icon": "block shrink-0 size-icon-default",
    "toast-body": "flex flex-col box-border min-w-0 relative flex-1 gap-0.5",
    "toast-title": "block box-border m-0 min-w-0 wrap-anywhere shrink text-body-sm font-medium mobile:flex-1 mobile:min-w-0 mobile:font-sans mobile:text-inverse-foreground",
    "toast-description": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption leading-4.5 opacity-hint mobile:text-body-sm mobile:font-sans mobile:font-normal mobile:text-inverse-foreground",
    "toast-action":
      "flex flex-col box-border min-w-0 relative appearance-none border-0 border-transparent border-solid m-0 shrink-0 py-1.25 px-2.5 rounded-control bg-inverse-soft text-inverse-foreground " +
      "text-size-caption font-semibold whitespace-nowrap [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
      "hover:bg-inverse-hover active:bg-inverse-hover focus-visible:ring-2 focus-visible:ring-inverse-foreground mobile:active:bg-inverse-hover",
    "toast-close":
      "flex flex-col box-border min-w-0 relative appearance-none border-0 border-transparent border-solid m-0 p-0 shrink-0 items-center justify-center size-control-icon-sm rounded-circle text-inverse-foreground opacity-80 " +
      "[font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer hover:bg-inverse-soft hover:opacity-100 active:bg-inverse-soft active:opacity-100 focus-visible:ring-2 focus-visible:ring-inverse-foreground",
    "toast-close-icon": "block shrink-0 size-icon-md",
  },
  variants: {
    variant: {
      success: { "toast-mark": "bg-inverse-success text-primary-foreground", "toast-icon": "text-inverse-foreground" },
      danger: { "toast-mark": "bg-destructive text-destructive-foreground", "toast-icon": "text-destructive" },
      info: { "toast-mark": "bg-inverse-soft text-inverse-foreground", "toast-icon": "text-inverse-foreground" },
    },
    dismissed: {
      true: { toast: "opacity-clear translate-y-2 pointer-events-none" },
      false: { toast: "animate-af-rise" },
    },
  },
  defaultVariants: { variant: "success", dismissed: false },
} as const satisfies VariantSpec;

/**
 * Toaster (replaces `ToastRegion`): where the app's toasts appear, a stack at one edge of the window, the newest nearest it, above dialogs and
 * sheets, letting presses through between the toasts.
 *
 * - `toaster`: the region. A column with an 8px gap and a 16px inset, never in the way (the web kit adds `pointer-events-none`, and each toast's box takes presses back; the phone's is the `box-none` prop). `side`
 *   and `align` are variants (the stack's direction and its place along the edge). Floating, the kit adds `flex-1 self-stretch` over it; drawn in
 *   place (the catalogue's pictures) it is a 560 by 240 window the toasts stack in (a demo stage size).
 */
export const toasterSpec = {
  slots: {
    toaster: "flex box-border min-w-0 relative gap-2 p-4 mobile:self-stretch",
  },
  variants: {
    side: {
      bottom: { toaster: "flex-col justify-end" },
      top: { toaster: "flex-col-reverse justify-start" },
    },
    align: {
      start: { toaster: "items-start" },
      center: { toaster: "items-center" },
      end: { toaster: "items-end" },
    },
  },
  defaultVariants: { side: "bottom", align: "center" },
} as const satisfies VariantSpec;
