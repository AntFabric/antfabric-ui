import type { VariantSpec } from "../../variants";

/**
 * AppBadge (2.0, a pattern, shipped from the `./shell` entry): the unread count as each OS draws it outside the app. The OS decides the look, so the
 * picture is a variant of the documented `os` prop (`mac`, `windows`, `linux`, `browser`, `ios`, `android`: the platform's OS unless given): each
 * OS's values sit under its own variant, with no OS in front of a class, so a product's `className` for a part still wins over the kit's by the
 * merge. The picture is the kit's drawing, not an OS surface: the parts are its own `data-slot`s.
 *
 * - `app-badge`: the root, `role="img"`, named by what it says (the count, the activity, "none").
 * - `app-badge-container`: the Dock (mac, linux; the blur is the kit's), the taskbar (windows, its top edge alone), the tab strip (browser, 460 wide)
 *   or the home screen's tile (phone; the wallpaper gradient is the kit's). `app-badge-app-icon` is the app's icon (56, 24 and 48 on the desktop;
 *   60 on iOS and a 56 circle on Android), `app-badge-mark` its vector mark or first letter (the brand's colour, `currentColor` to a vector, so a product recolours it with a text colour on the slot; the letter's size, line and weight are `app-badge-initial`'s, merged onto it, since a vector has no type), `app-badge-favicon` the tab's.
 * - `app-badge-icon-stack` (the icon and its badge, one over the other) and `app-badge-favicon-stack` (the favicon and its dot) carry the badge's corner.
 * - `app-badge-badge`: the count's pill (mac's and iOS's red, the coral one on Windows and Linux, grey while `mutedAll`), the favicon's dot in the
 *   browser and Android's dot. It arrives with `animate-pop`. `app-badge-digits` is the number: tabular, one line high.
 * - Desktop only: `app-badge-run-dot` (the running dot under the Dock icon), `app-badge-glyph-button`, `app-badge-task-button` and `app-badge-task-bar`
 *   (the taskbar's neighbouring buttons, with their `app-badge-glyph-icon`, and the open-window bar under the app's own).
 * - Browser only: `app-badge-active-tab`, `app-badge-tab`, `app-badge-tab-icon` and `app-badge-tab-title`. `app-badge-badge-dot` is the Windows badge with no count (a dot).
 * - Phone only: `app-badge-label`, the name under the home-screen icon.
 *
 * Chosen from existing tokens, nothing new. A value only a picture has (the Dock's 18 radius, Windows' 9 label, a button's 4 radius) is the shell's
 * private `--af-os-badge-*` variable, which the variants check lets a shell picture read (the phone's Uniwind has no such variable: its kit writes
 * the OS colours as styles, and its classes are scale steps). `rounded-circle` (a round dot, half of its box, as 1.2 drew it) is shared with OsNotification, and `border-choice` (an edge of one and a half pixels) with the radio.
 */
export const appBadgeSpec = {
  slots: {
    "app-badge": "flex flex-col box-border min-w-0 relative self-start font-sans",
    "app-badge-container": "flex box-border min-w-0 relative",
    "app-badge-icon-stack": "flex flex-col box-border min-w-0 relative items-center justify-center",
    "app-badge-app-icon": "flex flex-col box-border min-w-0 relative items-center justify-center",
    "app-badge-mark": "block",
    "app-badge-initial": "",
    "app-badge-badge": "absolute",
    "app-badge-digits": "block box-border m-0 min-w-0 wrap-anywhere",
    "app-badge-run-dot": "absolute bottom-px left-1/2 -ml-0.5 size-1 rounded-circle bg-muted-foreground",
    "app-badge-glyph-icon": "block shrink-0 size-5",
    "app-badge-glyph-button": "flex flex-col box-border min-w-0 relative items-center justify-center shrink-0 size-10 rounded-(--af-os-badge-win-button-radius) text-muted-foreground",
    "app-badge-task-button": "flex flex-col box-border min-w-0 relative items-center justify-center shrink-0 size-10 rounded-(--af-os-badge-win-button-radius) bg-accent",
    "app-badge-task-bar": "absolute bottom-px w-1.5 h-0.75 rounded-pill bg-foreground-faint",
    "app-badge-tab": "flex flex-row items-center box-border min-w-0 relative gap-2 w-52.5 h-8.5 px-3 text-muted-foreground",
    "app-badge-active-tab": "flex flex-row items-center box-border min-w-0 relative gap-2 w-52.5 h-8.5 px-3 bg-(--af-os-browser-tab) rounded-t-(--af-os-badge-browser-tab-radius)",
    "app-badge-tab-icon": "block shrink-0 size-4 text-muted-foreground",
    "app-badge-favicon-stack": "flex flex-col box-border min-w-0 relative",
    "app-badge-badge-dot": "min-w-(--af-os-badge-win-dot) h-(--af-os-badge-win-dot) px-0",
    "app-badge-tab-title": "block box-border m-0 min-w-0 wrap-anywhere truncate flex-1 text-size-caption text-foreground-strong",
    "app-badge-favicon": "flex flex-col box-border min-w-0 relative items-center justify-center shrink-0 size-4",
    "app-badge-label": "font-medium",
  },
  variants: {
    os: {
      mac: {
        "app-badge-container": "backdrop-blur-step-7.5 flex-row items-end pt-2 pb-1 gap-2.5 px-2.5 bg-(--af-os-notification-bg) rounded-(--af-os-badge-mac-dock-radius) border border-solid border-border shadow-raise",
        "app-badge-app-icon": "shrink-0 size-14",
        "app-badge-mark": "shrink-0 text-primary",
        "app-badge-initial": "text-size-step-12 leading-none font-bold",
        "app-badge-badge": "flex flex-col box-border items-center justify-center min-w-5.5 h-5.5 -top-1.25 -right-1.75 px-1.5 rounded-pill bg-(--af-os-badge) shadow-hairline animate-pop",
        "app-badge-digits": "leading-none tabular-nums text-size-body-sm font-semibold text-(--af-os-on-fill)",
      },
      windows: {
        "app-badge-container": "flex-row items-center gap-1 h-12 px-2.5 bg-recessed border-t border-t-border",
        "app-badge-app-icon": "shrink-0 size-6",
        "app-badge-mark": "shrink-0 text-primary",
        "app-badge-initial": "text-size-step-5 leading-none font-bold",
        "app-badge-badge": "flex flex-col box-border items-center justify-center min-w-3.5 h-3.5 -right-1.25 -bottom-1 px-0.75 rounded-pill bg-primary border-recessed border-choice border-solid animate-pop",
        "app-badge-digits": "tabular-nums font-bold text-primary-foreground text-(length:--af-os-badge-win-label) leading-none",
      },
      linux: {
        "app-badge-container": "backdrop-blur-step-7.5 flex-row items-end pt-2 pb-1 gap-2.5 px-2 bg-chrome rounded-(--af-os-badge-linux-dock-radius) border border-solid border-border shadow-raise",
        "app-badge-app-icon": "shrink-0 size-12",
        "app-badge-mark": "shrink-0 text-primary",
        "app-badge-initial": "text-size-step-10 leading-none font-bold",
        "app-badge-badge": "flex flex-col box-border items-center justify-center min-w-5 h-4.5 -top-1 -right-2 px-1.25 rounded-pill bg-primary border-chrome border-choice border-solid animate-pop",
        "app-badge-digits": "leading-none tabular-nums text-size-micro font-bold text-primary-foreground",
      },
      browser: {
        "app-badge-mark": "shrink-0 text-primary",
        "app-badge-initial": "text-size-step-3.75 leading-none font-bold",
        "app-badge-container": "flex-row items-end pt-2 gap-0.5 w-115 px-2 bg-(--af-os-browser-chrome) rounded-(--af-os-badge-browser-strip-radius)",
        "app-badge-badge": "box-border -top-0.75 -right-0.75 size-dot-default rounded-circle bg-primary border-(color:--af-os-browser-chrome) border-choice border-solid animate-pop",
      },
      ios: {
        "app-badge-container": "items-center gap-1.5 px-7 py-5.5",
        "app-badge-app-icon": "size-15 bg-primary shadow-card",
        "app-badge-mark": "text-primary-foreground font-bold",
        "app-badge-badge": "items-center justify-center -top-1.75 -right-2.25 min-w-6 h-6 px-1.75 rounded-pill shadow-hairline",
        "app-badge-digits": "font-medium tabular-nums",
      },
      android: {
        "app-badge-container": "items-center gap-1.5 px-7 py-5.5",
        "app-badge-app-icon": "size-14 bg-primary shadow-card",
        "app-badge-mark": "text-primary-foreground font-bold",
        "app-badge-badge": "top-0 right-0.5 size-3 rounded-circle bg-primary border-2",
        "app-badge-digits": "font-medium",
      },
    },
    mutedAll: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    // Paused: the badges the kit draws itself turn grey (mac's and iOS's red is the OS's, and stays).
    { when: { os: "windows", mutedAll: true }, class: { "app-badge-badge": "bg-foreground-faint" } },
    { when: { os: "linux", mutedAll: true }, class: { "app-badge-badge": "bg-foreground-faint" } },
    { when: { os: "browser", mutedAll: true }, class: { "app-badge-badge": "bg-foreground-faint" } },
  ],
  defaultVariants: { os: "mac", mutedAll: false },
} as const satisfies VariantSpec;
