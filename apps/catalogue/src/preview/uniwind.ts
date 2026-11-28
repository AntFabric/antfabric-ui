/**
 * Which OS Uniwind's stylesheet is for, where the phone kit is drawn through React Native Web (the catalogue's phone tab, the check's renders).
 * Uniwind folds `ios:` / `android:` when it is initialised with a platform's stylesheet, as Metro builds one bundle per platform, and its store
 * is one per process; so before a phone render `Stage` asks for its OS here, and the stylesheet is re-applied only when the OS changes.
 *
 * The stylesheets are handed in by whoever compiled them: the catalogue's Vite plugin (`virtual:uniwind-native/<os>`, appended to this module)
 * and the check's runner (`scripts/uniwind/runner.ts`). Before that, nothing is applied and a class-styled part draws unstyled.
 */
import { Platform } from "react-native";

export type UniwindSheet = (uniwind: unknown) => void;
type PhoneOS = "ios" | "android";

let kit: { uniwind: unknown; sheets: Record<PhoneOS, UniwindSheet> } | null = null;
let active: string | null = null;

/** Applies one stylesheet under `key` (`kit/ios`), with `Platform.OS` set to its OS for the call only (React Native Web says "web"). */
export function applyUniwindSheet(key: string, uniwind: unknown, sheet: UniwindSheet, os: PhoneOS): void {
  if (active === key) return;
  const was = Platform.OS;
  (Platform as { OS: string }).OS = os;
  try {
    sheet(uniwind);
  } finally {
    (Platform as { OS: string }).OS = was;
  }
  active = key;
}

/** The phone kit's stylesheets, one per OS, and the Uniwind they initialise. */
export function setUniwindSheets(uniwind: unknown, sheets: Record<PhoneOS, UniwindSheet>): void {
  kit = { uniwind, sheets };
  active = null;
}

/** The stylesheet Uniwind holds now (`kit/ios`, `fixture/android`), or null before any. */
export const activeUniwindSheet = (): string | null => active;

/** Makes the kit's stylesheet the one for `os`; a no-op before the stylesheets are set, or when it already is. */
export function applyUniwindOS(os: PhoneOS): void {
  if (kit) applyUniwindSheet(`kit/${os}`, kit.uniwind, kit.sheets[os], os);
}
