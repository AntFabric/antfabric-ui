import { useMemo, type ComponentProps, type ReactNode } from "react";
import { defineVariants, formatShortcut, kbdSpec, useStrings, type KitStrings, type OS } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { visuallyHidden } from "../../lib/style";
import { useChildPart } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type KbdVariant = "default" | "inverse" | "bare";
export type KbdSize = "sm" | "md";

const kbd = defineVariants(kbdSpec, { merge: cn });
const { "kbd-group": GROUP_CLASS, "kbd-glyph": GLYPH } = kbd();

export interface KbdProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** A shortcut written once, `Mod+Shift+K`: one cap, each OS drawing its own glyphs, named in words for a screen reader. Or give `children`. */
  keys?: string;
  /** What the cap holds when it is one key, `<Kbd>⌘</Kbd>`, or the words of a hint. Left out, the cap holds `keys`. */
  children?: ReactNode;
  /** inverse sits on a dark tooltip; bare drops the key cap for a quiet hint in a row. */
  variant?: KbdVariant;
  /** md is the standalone cap; sm is the smaller one inside a tooltip. */
  size?: KbdSize;
  /** Classes over the cap, merged over its own. */
  className?: string;
  /** Overrides the built-in text (the key names a screen reader says) for this instance. */
  strings?: Partial<KitStrings["kbd"]>;
}

export interface KbdGroupProps extends ComponentProps<"kbd"> {
  /** A shortcut written once, `Mod+Shift+K`: the group draws one cap per key. Or give the caps as `children`. */
  keys?: string;
  /** The caps (`<Kbd>`) of a group that is not given `keys`. */
  children?: ReactNode;
  /** The variant of each cap drawn from `keys`. */
  variant?: KbdVariant;
  /** Classes over the group, merged over its own. */
  className?: string;
}

function spoken(keys: string, os: OS, said: Record<string, [mac: string, other: string]>): string {
  return keys
    .split("+")
    .map((k) => k.trim())
    .map((k) => said[k.toLowerCase()]?.[os === "mac" ? 0 : 1] ?? (k.length === 1 ? k.toUpperCase() : k))
    .join(" ");
}

/**
 * A shortcut written once (`Mod+Shift+K`) as `aria-keyshortcuts` for the control it belongs to: `Meta` or `Control` for Mod, the key
 * names ARIA uses. Put it on the control, not on the cap: the cap is for eyes, the attribute is how assistive tech learns the key.
 */
export function ariaShortcut(keys: string, os: OS): string {
  // ARIA's key names are the words with a capital: Control, Meta, Alt, Shift, Enter, Escape.
  const word = (lower: string) =>
    lower === "mod" ? (os === "mac" ? "meta" : "control")
    : lower === "cmd" ? "meta"
    : lower === "ctrl" || lower === "control" ? "control"
    : lower === "alt" || lower === "option" ? "alt"
    : lower === "shift" ? "shift"
    : lower === "enter" || lower === "return" ? "enter"
    : lower === "esc" || lower === "escape" ? "escape"
    : "";
  return keys
    .split("+")
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => {
      const named = word(k.toLowerCase());
      return named ? named.charAt(0).toUpperCase() + named.slice(1) : k.length === 1 ? k.toUpperCase() : k;
    })
    .join("+");
}

const keyList = (keys: string) => keys.split("+").map((k) => k.trim()).filter(Boolean);

/**
 * Several keys as one cap each: `<KbdGroup keys="Mod+Shift+K" />` is ⌘, ⇧, K on a Mac and Ctrl, Shift, K elsewhere, each in a cap of its own.
 * The caps can also be given as children.
 */
export function KbdGroup({ keys, variant = "default", className, children, ...props }: KbdGroupProps) {
  return (
    <kbd data-slot="kbd-group" {...props} className={cn(GROUP_CLASS, className)}>
      {keys ? keyList(keys).map((k, i) => <Kbd key={`${i}-${k}`} keys={k} variant={variant} />) : children}
    </kbd>
  );
}

/**
 * A key cap: `<Kbd keys="Mod+K" />` draws a shortcut written once as ⌘K on a Mac and Ctrl+K elsewhere; `<Kbd>⌘</Kbd>` is a cap for one key.
 * Inside a Button it is the button's own quiet hint (no cap, the button's ink and type).
 */
export function Kbd({ keys, variant = "default", size = "md", className, children, strings, ...props }: KbdProps) {
  const { shortcutOs } = usePlatform();
  const s = useStrings("kbd", strings);
  // How each key is said, on a Mac and elsewhere: the accessible name is words, not glyphs.
  const said = useMemo<Record<string, [mac: string, other: string]>>(
    () => ({
      mod: [s("command"), s("control")],
      cmd: [s("command"), s("control")],
      ctrl: [s("control"), s("control")],
      control: [s("control"), s("control")],
      alt: [s("option"), s("alt")],
      option: [s("option"), s("alt")],
      shift: [s("shift"), s("shift")],
      enter: [s("return"), s("enter")],
      return: [s("return"), s("enter")],
      esc: [s("escape"), s("escape")],
      escape: [s("escape"), s("escape")],
      tab: [s("tab"), s("tab")],
      delete: [s("delete"), s("delete")],
      backspace: [s("delete"), s("backspace")],
      space: [s("space"), s("space")],
      up: [s("up"), s("up")],
      down: [s("down"), s("down")],
      left: [s("left"), s("left")],
      right: [s("right"), s("right")],
    }),
    [s],
  );
  // A shortcut inside a 2.0 control (a Button's `<Kbd>` child) is that control's hint: no key cap, the control's own ink and type, its slot.
  const within = useChildPart("kbd");
  if (within)
    return (
      <span data-slot={within.slot} className={cn(within.className, className)}>
        {keys ? formatShortcut(keys, shortcutOs) : children}
      </span>
    );
  return (
    <kbd data-slot="kbd" {...props} className={cn(kbd({ variant, size }).kbd, className)}>
      {keys ? (
        <>
          {/* The glyphs are for eyes; the words are what a screen reader reads (a <kbd> has no role to carry a name). */}
          <span aria-hidden data-slot="kbd-glyph" className={GLYPH}>{formatShortcut(keys, shortcutOs)}</span>
          <span style={visuallyHidden}>{spoken(keys, shortcutOs, said)}</span>
        </>
      ) : (
        <span data-slot="kbd-glyph" className={GLYPH}>{children}</span>
      )}
    </kbd>
  );
}
