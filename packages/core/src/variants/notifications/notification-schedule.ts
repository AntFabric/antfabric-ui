import type { VariantSpec } from "../../variants";

/** A native `<button>` with the browser's look taken off (1.2's `pressable`), as Chip's and AttachmentCard's buttons write it. */
const RESET =
  "flex box-border min-w-0 relative appearance-none border-0 border-solid border-transparent m-0 p-0 [font-family:inherit] text-[length:inherit] font-[weight:inherit] [font-style:inherit] " +
  "text-inherit leading-[inherit] [text-align:inherit] no-underline cursor-pointer";

/** A native `<input>` with no chrome of its own (1.2's `input`): the component draws the field. */
const INPUT_RESET =
  "box-border min-w-0 appearance-none border-0 border-solid border-transparent bg-transparent [font-family:inherit] text-[length:inherit] [font-weight:inherit] [font-style:inherit] text-inherit leading-[inherit] m-0 p-0 resize-none";

/** A line of text: the browser's span as 1.2's `text` drew it. */
const TEXT = "block box-border m-0 min-w-0 wrap-anywhere";

/**
 * NotificationSchedule (2.0, a pattern): Do not disturb, AntFabric's own. `surface` is the Pause notifications menu or the pill that says
 * notifications are paused. Its parts are its own `data-slot`s; Pause in the Custom picker is the kit's Button.
 *
 * - `notification-schedule`: the root; the menu pops in and the pill fades in (`surface`).
 * - `notification-schedule-menu`: the menu (264 wide, the card radius, a raised fill and edge, the menu shadow), its caps `-heading`, the
 *   paused line `-active` with its moon `-active-icon`, `-active-text` and a bordered Resume, `-divider`s, one `-option` per choice (`-option-label`,
 *   and `-option-detail`, the trailing time), the Custom picker's `-field`s and the `-note-icon` and `-note-text` under the choices.
 * - `notification-schedule-pill`: the line shown while paused (`paused: false` is its quiet grey), its `-pill-icon` and `-pill-text`, and `-resume`.
 *   Resume's radius is `rounded-action` (a pill in AntFabric's look, a rounded rectangle in neutral's).
 *
 * `notificationScheduleSheet` is the phone's: the menu is a bottom sheet (`-grabber`, a large heading, bigger rows and type, a Resume with its own
 * `-resume-text`). Chosen from existing tokens, nothing new.
 */
export const notificationScheduleSpec = {
  slots: {
    "notification-schedule": "flex flex-col box-border min-w-0 relative self-start font-sans",
    "notification-schedule-menu": "flex flex-col box-border min-w-0 relative gap-px w-66 p-1 rounded-card bg-raised border border-solid border-border shadow-menu",
    "notification-schedule-heading": `${TEXT} uppercase pt-1.5 pb-1 pl-2 pr-2 text-size-micro font-bold tracking-caps text-foreground-faint`,
    "notification-schedule-active": "flex flex-row items-center box-border min-w-0 relative m-1 pt-1.5 pb-1.5 pl-2 pr-2 enter-fade gap-1.5 rounded-row bg-highlight-soft text-foreground-strong",
    "notification-schedule-active-icon": "block shrink-0 size-icon-md text-info",
    "notification-schedule-active-text": `${TEXT} truncate flex-1 text-size-body-sm font-medium`,
    "notification-schedule-divider": "mt-1 mb-1 ml-2 mr-2 h-px bg-border",
    "notification-schedule-option": `${RESET} [background:none] flex-row items-center justify-between h-row-default px-2 rounded-row text-size-body-sm text-foreground hover:bg-accent! hover:text-foreground-strong focus-visible:bg-accent! active:bg-accent-active!`,
    "notification-schedule-option-label": `${TEXT} truncate`,
    "notification-schedule-option-detail": `${TEXT} shrink-0 tabular-nums text-size-caption text-foreground-faint`,
    "notification-schedule-picker": "flex flex-row items-center box-border min-w-0 relative gap-1.5 pt-1.5 pb-1.5 pl-2 pr-2 enter-fade",
    "notification-schedule-field": `${INPUT_RESET} flex-1 h-control-xs px-2 rounded-control border border-border-muted bg-card text-size-body-sm text-foreground-strong focus-visible:border-border-strong focus-visible:shadow-focus`,
    "notification-schedule-note": "flex flex-row items-start box-border min-w-0 relative gap-1.5 pt-1.5 pb-1.5 pl-2 pr-2",
    "notification-schedule-note-icon": "block shrink-0 mt-0.5 size-icon-sm text-foreground-faint",
    "notification-schedule-note-text": `${TEXT} flex-1 text-caption text-foreground-faint`,
    "notification-schedule-pill": "flex flex-row items-center box-border min-w-0 relative gap-1.5 h-control-xs max-w-90 pl-3 pr-1 rounded-pill bg-highlight-soft text-foreground-strong",
    "notification-schedule-pill-icon": "block shrink-0 size-icon-md text-info",
    "notification-schedule-pill-text": `${TEXT} truncate text-size-caption font-semibold`,
    "notification-schedule-resume": `${RESET} flex-col shrink-0 whitespace-nowrap justify-center h-control-xxs px-2 rounded-action bg-raised text-size-caption font-semibold hover:bg-accent focus-visible:shadow-focus`,
    "notification-schedule-resume-bordered": `${RESET} flex-col shrink-0 whitespace-nowrap justify-center h-control-xxs px-2 rounded-action bg-raised text-size-caption font-semibold border border-border-muted text-foreground-strong hover:bg-accent focus-visible:shadow-focus`,
  },
  variants: {
    surface: {
      menu: { "notification-schedule": "animate-pop" },
      pill: { "notification-schedule": "enter-fade" },
    },
    paused: {
      true: {},
      false: { "notification-schedule-pill": "bg-muted text-muted-foreground pr-3" },
    },
  },
  defaultVariants: { surface: "menu", paused: false },
} as const satisfies VariantSpec;

/** The phone's menu: a bottom sheet with a grabber, a large heading and bigger rows. */
export const notificationScheduleSheet = {
  slots: {
    "notification-schedule": "self-start font-sans",
    "notification-schedule-menu": "w-90.25 gap-px pt-1 px-2 pb-4 rounded-sheet bg-raised border border-border",
    "notification-schedule-grabber": "self-center mt-1 mb-2 w-9 h-1.25 rounded-pill bg-border-muted",
    "notification-schedule-heading": "px-2 pt-1.5 pb-2 text-lead font-semibold text-foreground-strong",
    "notification-schedule-active": "flex-row items-center m-1 px-2 py-3 gap-1.5 rounded-row bg-highlight-soft text-foreground-strong",
    "notification-schedule-active-icon": "size-icon-md text-info",
    "notification-schedule-active-text": "flex-1 text-size-body-sm font-medium text-foreground-strong",
    "notification-schedule-divider": "my-1 mx-2 h-px bg-border",
    "notification-schedule-option": "flex-row items-center justify-between h-row-default px-3 rounded-row focus-visible:bg-accent active:bg-accent-active",
    "notification-schedule-option-label": "shrink text-size-body font-normal text-foreground",
    "notification-schedule-option-detail": "tabular-nums text-size-body-sm font-normal text-foreground-faint",
    "notification-schedule-picker": "flex-row items-center gap-1.5 px-2 py-1.5",
    "notification-schedule-note": "flex-row items-start gap-1.5 px-2 py-1.5",
    "notification-schedule-field": "flex-1 mobile:min-w-0 h-control-xs px-2 rounded-control border border-border-muted bg-card text-size-body-sm font-normal text-foreground-strong",
    "notification-schedule-note-icon": "size-icon-sm text-foreground-faint",
    "notification-schedule-note-text": "flex-1 text-caption font-normal text-foreground-faint",
    "notification-schedule-pill": "flex-row items-center gap-1.5 h-control-xs max-w-90 pl-3 pr-1 rounded-pill bg-highlight-soft text-foreground-strong",
    "notification-schedule-pill-icon": "size-icon-md text-info",
    "notification-schedule-pill-text": "shrink text-size-body-sm font-semibold text-foreground-strong",
    "notification-schedule-resume": "shrink-0 justify-center h-control-xxs px-2 rounded-action bg-raised active:bg-accent",
    "notification-schedule-resume-bordered": "shrink-0 justify-center h-control-xxs px-2 rounded-action bg-raised border border-border-muted active:bg-accent",
    "notification-schedule-resume-text": "text-size-caption font-semibold text-foreground-strong",
  },
  variants: {
    paused: {
      true: {},
      false: { "notification-schedule-pill": "bg-muted pr-3", "notification-schedule-pill-text": "text-muted-foreground" },
    },
  },
  defaultVariants: { paused: false },
} as const satisfies VariantSpec;
