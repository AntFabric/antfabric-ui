import type { VariantSpec } from "../../variants";

/**
 * PermissionPrompt (2.0, a pattern): the soft-ask before the OS's own permission dialog, and what to say after it. Its parts are its own
 * `data-slot`s; the buttons are the kit's Button, which keeps its own `data-slot="button"`.
 *
 * - `permission-prompt`: the card (400 wide, the panel radius, a raised fill and a hairline edge, popping in). `permission` tints its bell tile
 *   (`permission-prompt-tile`, `permission-prompt-tile-icon`): the brand while it has not been asked, the success pair once on, the warning pair
 *   once blocked, grey when there is nothing to ask. The kit passes `granted` for a Windows or Linux desktop that is already on.
 * - `permission-prompt-head` (the tile and the title on one line), `permission-prompt-title` (a heading that takes focus when the answer changes),
 *   `permission-prompt-body`, `permission-prompt-actions` (the buttons, which wrap) and `permission-prompt-foot`.
 * - Web only: `permission-prompt-hint`, a drawing of where the switch is in a blocked Chromium tab (the browser's own chrome, read from the shell's
 *   private `--af-os-*` variables): `-address-chip` with its `-lock` (ringed in the brand, with its `-lock-icon`) and `-chip-url`, an `-arrow-icon`, and the `-tab-chip`
 *   with its `-chip-icon`, `-chip-label` and `-chip-allow`. These three slots are the one picture of someone else's UI (Chromium's address bar), the reason the spec may read `--af-os-browser-*`.
 *
 * `permissionPromptSheet` is the phone's: the same parts as a bottom sheet or a card (`presentation`), with the larger type the phone idiom has.
 * Chosen from existing tokens, nothing new.
 */
export const permissionPromptSpec = {
  slots: {
    "permission-prompt": "flex flex-col box-border min-w-0 relative animate-pop w-100 gap-3 p-5 rounded-panel bg-raised border border-solid border-border shadow-card font-sans",
    "permission-prompt-head": "flex flex-row items-center box-border min-w-0 relative gap-3",
    "permission-prompt-tile": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-10 rounded-input",
    "permission-prompt-tile-icon": "block shrink-0 size-icon-lg",
    "permission-prompt-title": "block box-border m-0 min-w-0 wrap-anywhere flex-1 [outline:none] text-title font-semibold text-foreground-strong",
    "permission-prompt-body": "block box-border m-0 min-w-0 wrap-anywhere text-body-sm text-muted-foreground",
    "permission-prompt-actions": "flex flex-row items-center box-border min-w-0 relative flex-wrap gap-1.5 mt-1",
    "permission-prompt-foot": "block box-border m-0 min-w-0 wrap-anywhere text-caption text-foreground-faint",
    "permission-prompt-hint": "flex flex-row items-center box-border min-w-0 relative gap-2 p-2 rounded-card bg-(--af-os-browser-chrome)",
    "permission-prompt-address-chip": "flex flex-row items-center box-border min-w-0 relative flex-1 h-7.5 gap-1.5 px-1 rounded-pill bg-(--af-os-browser-tab)",
    "permission-prompt-lock": "flex flex-col box-border min-w-0 relative shrink-0 items-center justify-center size-6 rounded-circle bg-muted text-foreground-strong ring-2 ring-primary",
    "permission-prompt-lock-icon": "block shrink-0 size-3.25",
    "permission-prompt-chip-url": "block box-border m-0 min-w-0 wrap-anywhere truncate text-size-caption text-muted-foreground",
    "permission-prompt-arrow-icon": "block shrink-0 size-3.5 text-foreground-faint",
    "permission-prompt-tab-chip": "flex flex-row items-center box-border min-w-0 relative h-7.5 gap-1 px-2 rounded-control bg-(--af-os-browser-tab) text-foreground-strong",
    "permission-prompt-chip-icon": "block shrink-0 size-3.25",
    "permission-prompt-chip-label": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption",
    "permission-prompt-chip-allow": "block box-border m-0 min-w-0 wrap-anywhere ml-1 text-size-caption font-semibold text-success",
  },
  variants: {
    permission: {
      default: { "permission-prompt-tile": "bg-primary-soft text-primary" },
      granted: { "permission-prompt-tile": "bg-success-soft text-success" },
      denied: { "permission-prompt-tile": "bg-warning-soft text-warning" },
      unsupported: { "permission-prompt-tile": "bg-muted text-muted-foreground" },
    },
  },
  defaultVariants: { permission: "default" },
} as const satisfies VariantSpec;

/** The phone's prompt: a card of its own width (`card`) or the bottom sheet (`presentation: "sheet"`: full width, top corners rounded, a grab handle). */
export const permissionPromptSheet = {
  slots: {
    "permission-prompt": "gap-3 p-5 rounded-sheet bg-raised border border-border font-sans",
    "permission-prompt-card": "w-90.25",
    "permission-prompt-head": "flex-row items-center gap-3",
    "permission-prompt-actions": "gap-2 mt-1",
    "permission-prompt-handle": "self-center w-9 h-1.25 mb-1 rounded-pill bg-border-muted",
    "permission-prompt-tile": "items-center justify-center size-11 rounded-input",
    "permission-prompt-tile-icon": "size-icon-lg",
    "permission-prompt-title": "flex-1 text-lead font-semibold text-foreground-strong",
    "permission-prompt-body": "text-body font-normal text-muted-foreground",
    "permission-prompt-foot": "text-caption font-normal text-foreground-faint",
  },
  variants: {
    permission: {
      default: { "permission-prompt-tile": "bg-primary-soft text-primary" },
      granted: { "permission-prompt-tile": "bg-success-soft text-success" },
      denied: { "permission-prompt-tile": "bg-warning-soft text-warning" },
      unsupported: { "permission-prompt-tile": "bg-muted text-muted-foreground" },
    },
    presentation: {
      card: {},
      sheet: { "permission-prompt": "bg-card border-x-0 border-b-0 border-t rounded-none rounded-t-sheet pt-3" },
    },
  },
  defaultVariants: { permission: "default", presentation: "card" },
} as const satisfies VariantSpec;
