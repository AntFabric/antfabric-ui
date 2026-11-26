import { Platform, type TextStyle } from "react-native";
import { cssVarName, resolveTokens, tokens, type NativeTokens } from "@antfabric/ui-core";

/**
 * What a component asks `font()` for. `regular` is 400 and `book` is 450; the token behind `regular` is
 * `font.weight.normal` because the product's `font.weight.regular` is the 450.
 */
export type Weight = "regular" | "book" | "medium" | "semibold" | "bold" | "black";
const weights = (f: NativeTokens["font"]): Record<Weight, number> => ({
  regular: f.weight.normal,
  book: f.weight.regular,
  medium: f.weight.medium,
  semibold: f.weight.semibold,
  bold: f.weight.bold,
  black: f.weight.black,
});
export type Face = "sans" | "display" | "mono";

/**
 * React Native picks a weight by font FILE, not by `fontWeight`: the app loads one family per weight
 * (`Figtree-SemiBold`) with expo-font, and Android would fake a bold from the regular file. So a
 * component asks for `font("semibold")` instead of setting `fontWeight`.
 *
 * Body text is Figtree, headlines Satoshi. Satoshi ships no SemiBold, so semibold maps to Medium. The file names are tokens of the
 * mobile profile (`font.file.sans.semibold`), described and mapped to the phone's own `bodyFamily` / `displayFamily` like any other.
 * `book` (450) and `regular` (400) share the Regular file, and `black` is the heaviest file the app ships (ExtraBold for Figtree).
 *
 * Pass the theme's `t` and a theme's or brand's `fonts` take over from Figtree and Satoshi; without it the kit's own are used.
 * A file name of `""` is the system font: no `fontFamily`, and `fontWeight` is the number the weight's name stands for.
 */
// The kit's own fonts for the phone: the shared families and weights with the mobile profile's files. In a browser the families keep their CSS stacks.
const KIT_FONTS: NativeTokens["font"] = resolveTokens("mobile", "light", { web: Platform.OS === "web" }).font;

const files = (f: NativeTokens["font"], face: "sans" | "display"): Record<Weight, string> => {
  const of = f.file[face];
  const file = { regular: of.regular, medium: of.medium, semibold: of.semibold, bold: of.bold, black: of.extrabold };
  return { ...file, book: file.regular };
};

const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: tokens.shared.font.family.mono });

export function font(weight: Weight = "regular", face: Face = "sans", t?: Pick<NativeTokens, "font">): TextStyle {
  const f = t?.font ?? KIT_FONTS;
  // In a browser (the catalogue, through React Native Web) the CSS font stack and weight are exact.
  if (Platform.OS === "web") return { fontFamily: f.family[face], fontWeight: String(weights(f)[weight]) as TextStyle["fontWeight"] };
  if (face === "mono") return { fontFamily: MONO };
  const file = files(f, face)[weight];
  // A theme that keeps the system font names no file: the platform picks the face, so the weight is asked for by number.
  if (file === "") return { fontWeight: weights(f)[weight] as TextStyle["fontWeight"] };
  return { fontFamily: file };
}

/** A weight by its number (a role such as `action` is one of the named weights in every theme). */
const weightNamed = (f: NativeTokens["font"], n: number): Weight => (Object.entries(weights(f)) as [Weight, number][]).find(([, v]) => v === n)?.[0] ?? (n >= 800 ? "black" : n >= 700 ? "bold" : n >= 600 ? "semibold" : n >= 500 ? "medium" : "regular");
/** The 2.0 weight roles (`font-semibold`, `font-action`) by their name, and the 1.2 face each 2.0 face is. */
const FACES = { sans: "sans", heading: "display", mono: "mono", accent: "accent" } as const;

/**
 * The variables `@antfabric/ui-core/native.css` reads to draw a weight as its font file, for one theme's tokens: `--font-file-<face>-<weight>`
 * for every face and weight role (`--font-file-sans-semibold: "Figtree-SemiBold"`), and `--font-file-<weight>` for a text that names a weight
 * and no face (the sans files). It is `font()` as a table, so a class-styled `Text` (`font-sans font-semibold`) draws exactly what
 * `font("semibold")` drew: in a browser (React Native Web) every file is the face's CSS stack and the weight stays a number; on a device the
 * file carries the weight, so `--af-font-weight-*` is left out (Android would fake a bold over a file that already is one) unless the theme
 * keeps the system font (a file of `""`), where the weight is asked for by number. `t` must be resolved for this platform (`web` on React
 * Native Web), as `useTheme().t` is.
 */
export function fontVars(t: Pick<NativeTokens, "font">, roles: readonly { name: string; source: string }[]): Record<string, string | number | undefined> {
  const f = t.font;
  const web = Platform.OS === "web";
  const out: Record<string, string | number | undefined> = {};
  const weightOf = (source: string) => weightNamed(f, (source.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], { font: f }) as number) ?? f.weight.normal);
  for (const [face, of] of Object.entries(FACES) as [keyof typeof FACES, (typeof FACES)[keyof typeof FACES]][]) {
    for (const role of roles) {
      const w = weightOf(role.source);
      const file = web ? f.family[of] : of === "sans" || of === "display" ? files(f, of)[w] || undefined : of === "mono" ? MONO : f.family[of];
      out[`--font-file-${face}-${role.name}`] = file;
      if (face === "sans") out[`--font-file-${role.name}`] = file;
    }
  }
  if (!web) {
    // A face without a weight class is its regular file, as `font("regular", face)` was.
    out["--af-font-family-sans"] = files(f, "sans").regular || f.family.sans;
    out["--af-font-family-display"] = files(f, "display").regular || f.family.display;
    out["--af-font-family-mono"] = MONO;
    for (const role of roles) if (files(f, "sans")[weightOf(role.source)] !== "") out[cssVarName(role.source)] = undefined;
  }
  return out;
}

/**
 * How far each kind of text grows with Dynamic Type and Android's font scale (`maxFontSizeMultiplier` on the `Text`). Reading text and a
 * label inside a control grow as far as the person asked, up to 2× (WCAG 1.4.4's 200%): a control takes `minHeight` instead of `height`,
 * so the grown label fits. Chrome that must stay one line in a fixed shape (a tab bar label, a badge count, an axis tick) grows least,
 * since at 2× it would be cut off. Such a part is for iOS's large content viewer (`accessibilityShowsLargeContentViewer` with
 * `accessibilityLargeContentTitle`), which shows it full size on a long press; the components that draw chrome do not turn it on yet.
 *
 *   <Text maxFontSizeMultiplier={fontScale.control} style={…}>
 */
export const fontScale = {
  /** Message text, list rows, descriptions, sheet bodies. */
  content: 2,
  /** A button's, chip's, field's or segment's label. */
  control: 2,
  /** Tab bar labels, badge and count pills, chart ticks and centre values, a header's title. */
  chrome: 1.3,
} as const;
