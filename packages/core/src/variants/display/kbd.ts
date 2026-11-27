import type { VariantSpec } from "../../variants";

/**
 * Kbd: one key cap, drawn as 1.2's shortcut cap was, and `KbdGroup`, the row that lays several caps out.
 *
 * - `kbd`: a cap. `<Kbd keys="Mod+K">` is one cap holding the whole shortcut in the OS's glyphs (⌘K, Ctrl+K); `<Kbd>⌘</Kbd>` is a cap for
 *   one key. A Mac spaces its glyphs (`mac:tracking-caps`). The default and inverse caps have a thicker bottom edge; the bare one drops the
 *   cap (no edge, no padding, no fill) for a quiet hint in a row.
 * - `kbd-group`: the row of caps. `<KbdGroup keys="Mod+Shift+K" />` draws one cap per key (MISSING_COMPONENTS, section 6), or it holds `<Kbd>`
 *   children of its own.
 *
 * The glyphs and the visually hidden words are plain spans inside the cap (they name no part). The phone draws no Kbd (it has no keyboard hint).
 */
export const kbdSpec = {
  slots: {
    kbd:
      "flex flex-row items-center self-start shrink-0 box-border h-5 m-0 px-1.5 rounded-tag border border-solid border-border-muted bg-card text-muted-foreground " +
      "font-sans text-size-micro font-semibold mac:tracking-caps",
    "kbd-group": "inline-flex flex-row items-center self-start shrink-0 box-border gap-1",
  },
  variants: {
    variant: {
      default: { kbd: "border-b-2" },
      inverse: { kbd: "bg-inverse-soft border-inverse-border border-b-2 text-inverse-foreground" },
      bare: { kbd: "bg-transparent text-foreground-faint border-0 px-0" },
    },
  },
  defaultVariants: { variant: "default" },
} as const satisfies VariantSpec;
