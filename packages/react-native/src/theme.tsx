// Uniwind's `className` on React Native's components, for every program that reads the kit (an app with Uniwind has it already).
/// <reference types="uniwind/types" />
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { ScopedTheme, ScopedVariables } from "uniwind";
import { PortalHost } from "./primitives/portal";
import { fontVars } from "./lib/type";
import { hasGlass, resolveTokens, semanticEntries, semanticVars, StringsProvider, themes, type Direction, type NativeTokens, type Scheme, type StringsOverrides, type Theme } from "@antfabric/ui-core";

const WEB = Platform.OS === "web";

/** The tokens for one scheme, OS and theme; `resolveTokens` memoises, so every component in the tree reads the same object. */
const tokensFor = (scheme: Scheme, os: "ios" | "android", theme: Theme) => resolveTokens("mobile", scheme, { web: WEB, os, theme });

export interface ThemeInfo {
  scheme: Scheme;
  os: "ios" | "android";
  osVersion?: number;
  /** iOS 26+: the tab bar, sheets, banners and floating buttons draw Liquid Glass. */
  glass: boolean;
  /** The theme the tokens were resolved with: `neutral` unless a provider above passed another. */
  theme: Theme;
  /** The tokens for the phone profile, this scheme and this OS: `t.size.control.md` is 44, `t.color.background.brand.default` a hex, `t.switch.trackWidth` 51 on iOS and 36 on Android. */
  t: NativeTokens;
}

const deviceOS: "ios" | "android" = Platform.OS === "android" ? "android" : "ios";
const deviceVersion = Platform.OS === "ios" ? parseInt(String(Platform.Version), 10) : undefined;

const ThemeContext = createContext<ThemeInfo>({
  scheme: "light",
  os: deviceOS,
  osVersion: deviceVersion,
  glass: hasGlass(deviceOS, deviceVersion),
  theme: themes.neutral,
  t: tokensFor("light", deviceOS, themes.neutral),
});

/** The 2.0 weight roles (`font-semibold`, `font-action`), whose files `native.css` draws. */
const WEIGHT_ROLES = semanticEntries().filter((e) => e.kind === "fontWeight");
const variablesCache = new WeakMap<NativeTokens, Record<string, string | number>>();

/**
 * What the kit's class-styled parts read through Uniwind for one theme's tokens: the 2.0 names as plain values (`semanticVars`: `--primary`,
 * `--control-md`, `--af-radius-action`) and the font files (`fontVars`). Built once per token object, so every provider of one theme shares it.
 */
function uniwindVariables(scheme: Scheme, os: "ios" | "android", theme: Theme, t: NativeTokens): Record<string, string | number> {
  let vars = variablesCache.get(t);
  if (!vars) {
    // An entry `fontVars` leaves undefined is one a device must not set (a weight a font file already carries): Uniwind reads it as unset.
    // Tailwind's `border` restates the style (`--tw-border-style`, solid), which is a view's own: unset here, a class that names one (`border-dashed`) still sets it.
    vars = { ...semanticVars("mobile", scheme, { os, theme, web: WEB }), ...fontVars(t, WEIGHT_ROLES), "--tw-border-style": undefined } as unknown as Record<string, string | number>;
    variablesCache.set(t, vars);
  }
  return vars;
}

export function useTheme(): ThemeInfo {
  return useContext(ThemeContext);
}

/** Whether a provider above mounted the overlay host (`portalHost`): overlay content goes there, else it is drawn in place (a picture, the check). */
export const PortalHostContext = createContext(false);

export interface ThemeProviderProps {
  /** Light or dark (default: the parent provider's, else light). */
  scheme?: Scheme;
  /** Defaults to the parent provider's, else the device. The catalogue sets it to draw iOS and Android side by side. */
  os?: "ios" | "android";
  osVersion?: number;
  /** The theme to draw with. Without one a nested provider takes its parent's, and the outermost one `neutral`. */
  theme?: Theme;
  /**
   * Built-in text over the English defaults: per component id, any of its keys, each a template (`{ "field": { required: "Obligatoire" } }`).
   * A provider inside another merges its own over its parent's, key by key. One instance overrides its own through the component's `strings` prop.
   */
  strings?: StringsOverrides;
  /** The locale plural forms in `strings` are chosen in, and numbers, dates and sorting are formatted in (default: the parent provider's, else `"en"`, formatted as `en-US`). Hermes has no `Intl.PluralRules`: there a plural template chooses between `one` and `other` as English does. */
  locale?: string;
  /**
   * Which way the text runs (default: the parent provider's, else `"ltr"`). React Native mirrors `start` and `end` styles from the app's
   * `I18nManager`; this tells the components that draw a direction themselves (a swipe tray, a slide, an arrow) which way is forward.
   */
  dir?: Direction;
  /**
   * Mounts the host the vendored overlay primitives (dialog, popover, menu, select, tooltip) draw into, over this provider's whole area
   * (default `false`: nothing is added). Set it on the app's outermost provider, inside a parent that fills the screen.
   */
  portalHost?: boolean;
  children: ReactNode;
}

/** A theme from `defineTheme` (or a preset): an object with an id, a name and token sets. A string (`"dark"`) is a scheme, passed to the wrong prop. */
function assertTheme(theme: unknown): void {
  if (theme === undefined || theme === null) return;
  const t = theme as Partial<Theme>;
  if (typeof theme !== "object" || typeof t.id !== "string" || typeof t.name !== "string" || typeof t.sets !== "object" || t.sets === null)
    throw new Error(`ThemeProvider: theme takes a theme from defineTheme; light or dark is \`scheme\` (got ${typeof theme === "string" ? JSON.stringify(theme) : typeof theme})`);
}

declare const process: { env: { NODE_ENV?: string } };

/** Theme ids already warned about carrying `vars`, which the phone does not read yet (development builds only, as the icon registry's warning). */
const varsWarned = new Set<string>();
const development = (() => {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
})();

export function ThemeProvider({ scheme: givenScheme, os: givenOs, osVersion, theme: given, strings, locale, dir, portalHost, children }: ThemeProviderProps) {
  assertTheme(given);
  if (given?.vars && !varsWarned.has(given.id)) {
    varsWarned.add(given.id);
    if (development) console.warn(`ThemeProvider: theme "${given.name}" carries vars, which the phone does not read yet (web and desktop only); a class over one draws nothing here.`);
  }
  // What is not given is the parent's: a provider nested to scope `strings` keeps the scheme, OS and theme. The outermost one's parent is
  // the context default: light, the device's OS and version, `neutral`.
  const parent = useContext(ThemeContext);
  const hosted = useContext(PortalHostContext) || !!portalHost;
  const theme = given ?? parent.theme;
  const scheme = givenScheme ?? parent.scheme;
  const os = givenOs ?? parent.os;
  const version = osVersion ?? (os === parent.os ? parent.osVersion : os === deviceOS ? deviceVersion : undefined);
  // The theme is keyed by its id: one built inline on every render does not re-theme the tree.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `theme.id` is `theme`'s content
  const value = useMemo<ThemeInfo>(() => ({ scheme, os, osVersion: version, glass: hasGlass(os, version), theme, t: tokensFor(scheme, os, theme) }), [scheme, os, version, theme.id]);
  // The 2.0 parts are styled with Uniwind classes over the 2.0 names: this subtree gets them for its scheme, OS and theme (`ScopedVariables`),
  // and `dark:` follows the scheme (`ScopedTheme`). Neither draws an element on a phone.
  return (
    <ThemeContext.Provider value={value}>
      <ScopedTheme theme={scheme}>
        <ScopedVariables variables={uniwindVariables(scheme, os, theme, value.t)}>
          <StringsProvider strings={strings} locale={locale} dir={dir}>
            <PortalHostContext.Provider value={hosted}>
            {portalHost ? (
              <>
                {children}
                {/* Over the whole provider, not a sibling in its layout: a hosted sheet's scrim covers the screen and the page keeps its height. Empty, it lets every touch through. */}
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                  <PortalHost />
                </View>
              </>
            ) : (
              children
            )}
            </PortalHostContext.Provider>
          </StringsProvider>
        </ScopedVariables>
      </ScopedTheme>
    </ThemeContext.Provider>
  );
}

/**
 * A component's StyleSheet, built from the tokens once per scheme:
 *
 *   const useStyles = createStyles((t) => ({ root: { height: t.size.control.md } }));
 *   const s = useStyles();
 *
 * Anything that depends on a prop or on press state is added inline over these. The sheets are held weakly by the token object they
 * were built from, so a theme `resolveTokens` has let go of (a live theme picker) takes its sheets with it.
 */
export function createStyles<S extends StyleSheet.NamedStyles<S>>(make: (t: NativeTokens) => S): () => S {
  const cache = new WeakMap<NativeTokens, S>();
  return function useStyles() {
    const { t } = useTheme();
    let s = cache.get(t);
    if (!s) {
      s = StyleSheet.create(make(t));
      cache.set(t, s);
    }
    return s;
  };
}
