/**
 * What the phone leaves out of the web's classes for a checkbox, a switch and a radio. The web's spec states its looks in Radix's `data-state`
 * and with `hover:` (a phone has neither) and in a few utilities only a browser draws: a grid, an entrance, a transform by state, and
 * shadows, which Uniwind 1.14 writes with `px` inside `rgba()` so a device draws none (the kit passes the token's shadow as a style). The
 * phone's chosen look is the small table beside each spec (`checkboxPhone`, `switchPhone`, `radioGroupPhone`).
 */
const WEB_UTILITY = /^(?:peer$|group\/|grid$|grid-cols-|animate-|translate-|-translate-|scale-0$|opacity-0$|shadow-|inset-ring|whitespace-)/;
const WEB_VARIANT = /(?:^|:)(?:hover|enabled|rtl|aria-[^:]+|in-[^:]+|not-[^:]+|data-[^:]+|peer-[^:]+|group-[^:]+|has-[^:]+):/;

/** A web class list as the phone applies it, before `nativeClasses`. */
export function phoneClasses(classes: string): string {
  return classes
    .split(" ")
    .filter((c) => c && !WEB_UTILITY.test(c.slice(c.lastIndexOf(":") + 1)) && !WEB_VARIANT.test(c))
    .join(" ");
}
