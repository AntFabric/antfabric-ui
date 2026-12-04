/**
 * AntFabric tokens. Colours are shared by every platform and switch by theme; sizes, type and density
 * switch by platform. Values come from AntFabric's desktop app and mobile app. The web profile has no app to copy from yet; its values were confirmed by
 * design on 24 November 2026. The glass.* colours, shadow.glass and the shared glass.blur and glass.saturate are the Liquid Glass material, used only where a
 * component's `glass` layer applies (iOS 26+ and macOS 26+). glass.tinted / .solid and
 * shadow.glassContrast are what it becomes under the device's Tinted, Reduce Transparency and
 * Increase Contrast settings.
 *
 *   shared    scales every platform uses (radius, space, font, motion…)
 *   themes    colours and shadows, per theme
 *   profiles  sizes, type and density, per platform
 *   os        what one operating system changes inside its platform's profile (today: Android on the phone)
 *
 * Modes are applied in that order, the later one winning: shared, then the platform's profile, then the OS's set, then the theme.
 * An OS set holds only the leaves whose value differs from the profile's, so the profile is what iOS draws and `os.android` is
 * what Android changes (Material's 36×14 switch track against UISwitch's 51×31). A leaf in an OS set must already exist in a profile
 * (the file throws on import when it does not), so a path has one name and one description whatever the OS. React reads it as
 * `[data-af-os="android"]` under the root's `data-af-os` attribute; React Native as `resolveTokens("mobile", "light", { os: "android" })`.
 * The React kit has no OS set because nothing it draws differs between macOS, Windows, Linux and the browser beyond what `usePlatform()` already says.
 *
 * Component tokens (`switch.*`, `button.*`) name a decision that belongs to one component and differs by mode: a switch's track
 * and thumb, a button's label and icon size per size. They sit in the mode set that decides them (profiles for a size, themes for a
 * colour) and point at the product's size steps where one has the value. A token that exists in some profiles only (the phone's
 * font files) is read only by that platform's kit. Since 2.0 the components draw from their specs' classes, so most component tokens
 * have no reader: `deprecated-keys.ts` lists them, and the deprecation comment on the line above each copy of one is written by
 * `pnpm tokens:build` from that list (never by hand; `pnpm check readers` holds it).
 *
 * The React kit reads these as CSS variables (`var(--af-color-background-brand-default)`, defined by
 * `tokensCss()` under `[data-af-platform]` / `[data-af-theme]`), so a theme or density switch is an
 * attribute change. The React Native kit resolves them to numbers and colours (`resolveTokens`).
 *
 * References: a leaf whose value is one of the product's primitives points at it, `"{primitives.color.neutral.900}"`, the product's own
 * DTCG spelling; `primitives.ts` mirrors them (`pnpm primitives`). A leaf has one when it has a product source in `tokens.map.json` and
 * its value equals the primitive that product token names, in each theme or profile it is defined in. A leaf that has drifted, has no
 * product token or is a composite stays a literal, so the literals are the drift list. The mobile profile points at the product's size
 * steps (`raw.44`, `fontSize.raw-16`) wherever the phone's number is one. `tokenSource` is this file's tree; `tokens`, exported below
 * it, is the same tree with each reference replaced by its value, which is what the kits and the catalogue read.
 *
 * The data components' groups (`chart`, `data`, `table`) are ours, not the product's (`unmapped` in `tokens.map.json`, confirmed by design on 24 November 2026). `data.*` is a flat pastel palette of
 * its own so no chart or KPI reads the brand or a status colour; `chart.*` and `table.*` point at the neutrals they share (`color.border.subtle` is
 * `chart.gridColor` in each theme) and hold the plot's geometry per platform.
 *
 * Paths follow one grammar (`naming.ts`): a semantic token is `category.property.role` (`color.text.onBrand`, `size.control.md`),
 * a component token is `componentId.key` (`chip.removeSize`). The product's own name for each (`--fg-on-brand`) is in `tokens.map.json`,
 * and a variable is `--af-` plus the kebab-cased path (see `vars.ts`).
 */

import { ref, resolveAliases, resolveTree, type Resolved } from "./refs";
import { PLATFORM_OS, type OS, type Platform } from "./types";

export const tokenSource = {
  shared: {
    radius: {
      none: 0,
      tag: "{primitives.raw.5}",
      row: "{primitives.raw.7}",
      tile: "{primitives.raw.10}",
      control: "{primitives.raw.9}",
      input: "{primitives.raw.11}",
      card: "{primitives.raw.12}",
      rail: "{primitives.raw.14}",
      panel: "{primitives.raw.16}",
      sheet: "{primitives.raw.20}",
      tray: "{primitives.raw.22}",
      pill: "{primitives.radius.pill}",
      circle: "{primitives.radius.circle}",
      action: ref.number("radius.pill"),
      segment: ref.number("radius.pill"),
      banner: ref.number("radius.pill"),
    },
    border: {
      width: {
        hairline: "{primitives.raw.1}",
        thick: "{primitives.raw.2}",
      },
    },
    space: {
      none: 0,
      "3xs": "{primitives.raw.2}",
      "2xs": "{primitives.raw.4}",
      xs: "{primitives.raw.6}",
      sm: "{primitives.raw.8}",
      smMd: "{primitives.raw.10}",
      md: "{primitives.raw.12}",
      mdLg: "{primitives.raw.14}",
      lg: "{primitives.raw.16}",
      lgXl: "{primitives.raw.18}",
      xl: "{primitives.raw.20}",
      "2xl": "{primitives.raw.24}",
      "3xl": 32,
      "4xl": 40,
      "5xl": 56,
      rowText: "{primitives.raw.1}",
    },
    size: {
      dot: {
        sm: "{primitives.raw.6}",
        default: "{primitives.raw.8}",
      },
      stroke: {
        bold: 2.5,
        thin: 1.25,
      },
      layout: {
        topBarSearchMax: 560,
        phoneCard: 361,
        paneList: 400,
        paneAside: 360,
        contentReading: 680,
        prose: 640,
        dialogAuth: 480,
      },
    },
    sheet: {
      grabberWidth: "{primitives.raw.36}",
      grabberHeight: "{primitives.raw.5}",
      glassRadius: "{primitives.raw.34}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Sheet, Drawer and the phone's sheets draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      contentMinHeight: 120,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Sheet, Drawer and the phone's sheets draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      titleLineHeight: "{primitives.raw.24}",
      width: 480,
    },
    fab: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Fab draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      markSize: "{primitives.raw.32}",
    },
    segmentedControl: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      countSize: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      cardInset: -1,
    },
    choice: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      pillGap: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      ringWidth: 1.5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      ringOffsetY: "{primitives.raw.1}",
    },
    radioGroup: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). RadioGroup draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cardMinWidth: 220,
    },
    chip: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Chip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      maxWidth: 240,
    },
    select: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      paddingLeftSm: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      chipHeight: "{primitives.raw.26}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      chipPaddingLeft: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      triggerGap: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      linkHeight: "{primitives.raw.28}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      linkPaddingX: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      panelMaxHeight: 320,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      panelMinWidth: "{primitives.raw.200}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      panelPadding: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Select draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      dotGap: "{primitives.raw.3}",
    },
    textField: {
      tagPaddingX: "{primitives.raw.7}",
      trailingOffsetX: -6,
    },
    font: {
      family: {
        sans: "\"Geist\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
        display: "\"Geist\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
        accent: "\"Geist\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
        mono: "\"Geist Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace",
      },
      weight: {
        normal: 400,
        regular: "{primitives.fontWeight.book}",
        medium: "{primitives.fontWeight.medium}",
        semibold: "{primitives.fontWeight.semibold}",
        bold: "{primitives.fontWeight.bold}",
        black: "{primitives.fontWeight.black}",
        action: ref.number("font.weight.semibold"),
      },
      letterSpacing: {
        tight: "{primitives.letterSpacing.tight}",
        normal: "{primitives.letterSpacing.normal}",
        caps: "{primitives.letterSpacing.caps}",
        wide: "0.02em",
      },
      lineHeight: {
        snug: "1.35",
        relaxed: "1.55",
      },
    },
    motion: {
      duration: {
        fast: "{primitives.duration.fast}",
        base: "{primitives.duration.snap}",
        quick: "{primitives.duration.quick}",
        slow: "{primitives.duration.settle}",
      },
      easing: {
        standard: "{primitives.easing.standard}",
        out: "{primitives.easing.out}",
        nudge: "{primitives.easing.nudge}",
      },
    },
    zIndex: {
      sticky: 10,
      rail: 20,
      menu: 60,
      popover: 61,
      modal: 70,
      toast: 80,
      tooltip: 90,
    },
    opacity: {
      disabled: 0.45,
      muted: 0.6,
      secondary: 0.7,
      hint: ref.number("opacity.secondary"),
      pending: ref.number("opacity.muted"),
    },
    effect: {
      glass: {
        blur: 16,
        saturate: "180%",
      },
      scrim: {
        blur: 3,
      },
    },
    osBadge: {
      macDockRadius: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macIconSize: "{primitives.raw.56}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macIconRadius: 13,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macRunDot: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macHangY: -5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macHangX: -7,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macSize: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winButtonSize: "{primitives.raw.40}",
      winButtonRadius: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winTaskbarH: "{primitives.raw.48}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winHangY: -4,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winHangX: -5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winSize: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winPadX: "{primitives.raw.3}",
      winDot: "{primitives.raw.10}",
      winLabel: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winBarW: "{primitives.raw.6}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winBarH: "{primitives.raw.3}",
      linuxDockRadius: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxHangY: -4,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxHangX: -8,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxMinW: "{primitives.raw.20}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxH: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxPadX: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxLabel: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserStripW: "{primitives.raw.460}",
      browserStripRadius: "{primitives.raw.10}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserTabW: 210,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserTabH: "{primitives.raw.34}",
      browserTabRadius: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserFavicon: "{primitives.raw.16}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserFaviconRadius: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserFaviconLabel: "{primitives.raw.10}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserHang: -3,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosTilePadX: "{primitives.raw.28}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosTilePadY: "{primitives.raw.22}",
      iosTileRadius: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHangY: -7,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHangX: -9,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosSize: "{primitives.raw.24}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosPadX: "{primitives.raw.7}",
      iosLabel: 15,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidDotInset: "{primitives.raw.2}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidDot: "{primitives.raw.12}",
    },
    inAppBanner: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). InAppBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      dismissInset: "{primitives.raw.28}",
    },
    notificationItem: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      kindBadgeSize: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      kindBadgeRadius: "{primitives.raw.6}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      tileSize: "{primitives.raw.32}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      textGap: "{primitives.raw.3}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationItem draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      metaGap: "{primitives.raw.7}",
    },
    notificationSchedule: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationSchedule draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      noteMaxWidth: "{primitives.raw.360}",
    },
    osNotification: {
      macRadius: "{primitives.raw.16}",
      winRadius: "{primitives.raw.8}",
      linuxRadius: "{primitives.raw.12}",
      browserRadius: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macActionH: "{primitives.raw.28}",
      macActionRadius: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxActionH: "{primitives.raw.34}",
      linuxActionRadius: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      browserActionH: "{primitives.raw.40}",
      controlRadius: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iconSize: "{primitives.raw.16}",
      iconLabel: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      closeHang: -7,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      fieldH: 30,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      sendSize: 30,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winSendSize: "{primitives.raw.32}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      badgeSize: 17,
      badgeRadius: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macIconSize: "{primitives.raw.36}",
      macIconLabel: "{primitives.raw.18}",
      appIconRadius: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      w: 361,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosRadius: "{primitives.raw.24}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidRadius: "{primitives.raw.24}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosIconSize: 38,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidIconSize: "{primitives.raw.20}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosControlH: "{primitives.raw.36}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosFieldRadius: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidFieldH: "{primitives.raw.40}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidFieldRadius: "{primitives.raw.20}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosActionRadius: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosMenuW: 250,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosMenuRadius: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHairline: 0.5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosBody: 15,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosLine: "{primitives.raw.20}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHeader: 17,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosTime: 13,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      sliverH: "{primitives.raw.9}",
      sliverRadius: "{primitives.raw.12}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      sliverFarH: "{primitives.raw.7}",
      sliverFarRadius: "{primitives.raw.10}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      badgeEdge: 1.5,
    },
    permissionPrompt: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      addressHeight: 30,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      lockSize: "{primitives.raw.24}",
    },
    osTray: {
      winRadius: "{primitives.raw.8}",
      macRadius: "{primitives.raw.10}",
      linuxRadius: "{primitives.raw.10}",
      liquidRadius: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winRowH: "{primitives.raw.32}",
      winRowRadius: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macRowH: "{primitives.raw.22}",
      macRowRadius: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxRowH: 30,
      linuxRowRadius: "{primitives.raw.6}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      statusBarH: "{primitives.raw.26}",
      statusBarRadius: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      statusGap: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      statusItemH: "{primitives.raw.22}",
      statusItemRadius: "{primitives.raw.5}",
      statusItemLiquidRadius: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      submenuTop: -5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      sheetW: 210,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winTaskbarH: "{primitives.raw.40}",
      winTaskbarRadius: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxBarH: "{primitives.raw.32}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      glyph: "{primitives.raw.28}",
      glyphRadius: "{primitives.raw.4}",
    },
    breadcrumbs: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Breadcrumb draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      recordingGap: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Breadcrumb draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      recordingDotSize: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Breadcrumb draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      crumbMaxWidth: "{primitives.raw.200}",
    },
    osWindow: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macLight: "{primitives.raw.12}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macLightsInset: "{primitives.raw.68}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macLightsW: 80,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winCaptionW: 46,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxCaption: "{primitives.raw.24}",
    },
    tabs: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tabs draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      indicatorRadius: "{primitives.raw.2}",
    },
    osMenu: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macItemH: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      linuxItemH: "{primitives.raw.34}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macBarH: "{primitives.raw.24}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macTitleH: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macTitlePadX: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macDropTop: 25,
      macDropW: 260,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macDropPad: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macDropRadius: "{primitives.raw.10}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      macGlassRadius: "{primitives.raw.14}",
      winDropW: 220,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winRadius: "{primitives.raw.8}",
      linuxDropW: 270,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winFlyoutTop: -5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      winFlyoutLeft: 214,
      winFlyoutW: 260,
      browserMenuW: "{primitives.raw.300}",
    },
    navRail: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      itemSize: "{primitives.raw.40}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      badgeOffsetY: -7,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      badgeOffsetX: "{primitives.raw.10}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      widthOpen: "{primitives.raw.248}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      logoSize: "{primitives.raw.26}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      logoRadius: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      logoFontSize: 17,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NavRail and WorkspaceSwitcher draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      chipHeight: "{primitives.raw.22}",
    },
    sidebarSection: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SidebarItem and SidebarSection draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      hashWidth: "{primitives.raw.16}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SidebarItem and SidebarSection draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      sectionPaddingTop: 15,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SidebarItem and SidebarSection draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      sectionGap: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SidebarItem and SidebarSection draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      sectionHeaderHeight: "{primitives.raw.22}",
    },
    workspaceSwitcher: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      markerOffsetY: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      markerWidth: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      markerRadius: "{primitives.raw.4}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      badgeOffsetY: -5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      badgeOffsetX: -7,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      tileRadius: "{primitives.raw.12}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      menuWidth: "{primitives.raw.300}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      tileRingWidth: 1.5,
    },
    osHeader: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      islandTop: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      islandW: 120,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      islandH: "{primitives.raw.34}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      punchTop: "{primitives.raw.8}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      punchSize: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidNavH: "{primitives.raw.24}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHomeBarW: 134,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      iosHomeBarH: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidHomeBarW: 108,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A picture of the operating system's own chrome, drawn from its spec's classes: there is nothing to theme; restyle a part with `className` (`classNames` on a pattern). */
      androidHomeBarH: "{primitives.raw.4}",
    },
    mobileHeader: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). MobileHeader draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      rowMinHeight: 52,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). MobileHeader draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      largeTitleLineHeight: "{primitives.raw.40}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). MobileHeader draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      titleInset: 96,
    },
    tabBar: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      itemHeight: "{primitives.raw.48}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      badgeOffsetX: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      labelLineHeight: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      labelMaxWidth: 88,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TabBar draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      itemSizeSqueezed: "{primitives.raw.42}",
    },
    commandPalette: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      optionPaddingX: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      slotSize: 30,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      width: 540,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      fieldPaddingY: 15,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Command draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      listMaxHeight: 340,
    },
    menu: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      widthContext: "{primitives.raw.248}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      width: 256,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      rowHeightCoarse: "{primitives.raw.40}",
    },
    contextMenu: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      emojiFontSize: 17,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      emojiGridFontSize: "{primitives.raw.26}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ContextMenu draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      sceneOffsetX: 168,
    },
    dialog: {
      width: 440,
      widthForm: 540,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Dialog draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      iconSize: "{primitives.raw.42}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). DialogBody scrolls past `max-h-70` (280): give it `className="max-h-140"`, or a theme `vars` value and `max-h-(--ds-dialog-body)` over it. */
      bodyMaxHeight: 280,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). DialogFooter makes each button at least `*:min-w-28` (112): give it `className="*:min-w-32"`, or one Button its own `min-w-*`. */
      actionMinWidth: 112,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Dialog draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      bodyGap: "{primitives.raw.28}",
    },
    hoverCard: {
      width: 260,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      headGap: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      avatarSize: "{primitives.raw.44}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      guestHeight: "{primitives.raw.18}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      guestPaddingX: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). HoverCard draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      presenceDotSize: "{primitives.raw.9}",
    },
    tooltip: {
      maxWidth: 260,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tooltip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      paddingY: "{primitives.raw.5}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tooltip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      paddingX: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tooltip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      kbdHeight: "{primitives.raw.16}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tooltip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      kbdFontSize: "{primitives.raw.10}",
    },
    connectionBanner: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ConnectionBanner's retry is `h-action-inline`: set the role `size.control.actionInline` (it moves every inline action), or give the part a `className`. */
      actionHeight: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ConnectionBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      paddingY: "{primitives.raw.7}",
    },
    sessionState: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      proseMaxWidth: "{primitives.raw.320}",
    },
    updateBanner: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cardPaddingY: "{primitives.raw.9}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cardPaddingX: "{primitives.raw.11}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      buttonSize: "{primitives.raw.40}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      dotInset: "{primitives.raw.7}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      bannerWidth: "{primitives.raw.520}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cardWidth: 224,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). UpdateBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      versionTileSize: "{primitives.raw.32}",
    },
    questionPanel: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel is at most `max-w-170` (680): give it a `className`. */
      maxWidth: 680,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      keySize: "{primitives.raw.20}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      detailsMaxHeight: 180,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      elbowWidth: "{primitives.raw.12}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      elbowHeight: "{primitives.raw.22}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      elbowRadius: "{primitives.raw.6}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      confirmInset: 19,
    },
    thinkingIndicator: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cellSize: "{primitives.raw.6}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      cellRadius: 1.5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator is at most `max-w-120` (480): give it a `className`. */
      maxWidth: 480,
    },
    agentSteps: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). AgentSteps draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      markerSize: "{primitives.raw.14}",
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). AgentSteps draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
      iconSize: "{primitives.raw.16}",
    },
    chart: {
      fontFamily: ref.text("font.family.sans"),
      gridDash: 4,
      gridGap: 4,
      referenceDash: 5,
      referenceGap: 4,
      seriesDash: 6,
      seriesGap: 5,
      axisHeight: 26,
      endLabelWidth: 56,
      activeRingWidth: 3,
      stackGap: 1.5,
      signedRadius: 3,
      edgeInset: 14,
      plotMinWidth: 80,
      barMinWidth: 6,
      labelBandHeight: 46,
      tipWidth: 150,
      tipBaseHeight: 40,
      tipRowHeight: 18,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). DonutChart's size is its `size` prop (`"50"` is `size-50`, 200): pass another step. */
      donutSize: 200,
      sliceGap: 2.5,
      sliceRadius: 5,
      sliceInset: 4,
      gaugeCapRadius: 8,
      tickWidth: 2.5,
      tickOverhang: 4,
      listMinWidth: 200,
      ringGap: 5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      splitHeight: 12,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      splitGap: 2,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      splitMinWidth: 4,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      tabMinWidth: 140,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      ruleHeight: 2,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      sideWidth: 180,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      keyWidth: 14,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The charts draw this from their specs' classes: restyle the part with `classNames`, or pass the chart's `size` where it has one. */
      partMinWidth: 150,
    },
    kpi: {
      sparkBarRadius: 2,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      meterHeight: 6,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      meterCompactWidth: 64,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      meterMinWidth: 160,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      chipSize: 28,
      ringMinWidth: 5,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      cardTrendHeight: 56,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      tileTrendWidth: 92,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      tileBarsWidth: 84,
      loadWidthSm: 90,
      loadWidthMd: 130,
      loadWidthLg: 170,
      loadWidthXl: 200,
      loadLineHeight: 10,
      loadValueHeight: 26,
    },
    table: {
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableHead and TableCell pad `ps-3 pe-3` (12): restyle them with `className`. */
      cellPaddingX: ref.number("space.md"),
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableHead is `h-9` (36): restyle it with `className`. */
      headHeight: 36,
      headRadius: 0,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A `dense` table's TableCell is `h-9` (36): restyle it with `className`. */
      denseRowHeight: 36,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The selection column's TableHead and TableCell are `w-10` (40): restyle them with `className`. */
      checkWidth: 40,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). DataTable and Table draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      sparkWidth: 84,
      /** @deprecated Nothing reads it since 2.0 (removed in 3.0). DataTable and Table draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
      sparkHeight: 26,
      loadWidthSm: 48,
      loadWidthMd: 72,
      loadWidthLg: 96,
      loadHeight: 10,
      loadCardWidthSm: 110,
      loadCardWidthLg: 180,
      cardsBreakpoint: 600,
    },
  },
  themes: {
    light: {
      color: {
        background: {
          page: "{primitives.other.ash-10}",
          card: "{primitives.color.neutral.0}",
          raised: "{primitives.color.neutral.0}",
          chrome: "{primitives.color.neutral.0}",
          sidebar: "{primitives.other.ash-5}",
          recessed: "{primitives.color.neutral.50}",
          muted: "{primitives.other.ash-90}",
          selected: "{primitives.other.ash-90}",
          unread: "{primitives.color.coral-alpha.3}",
          inverse: "{primitives.color.neutral.950}",
          inverseHover: "rgba(255,255,255,.16)",
          inverseBrandHover: ref.text("color.background.brand.default"),
          inverseSuccess: ref.text("color.background.brand.default"),
          inverseWash: "rgba(255,255,255,.12)",
          app: "#ffffff",
          overlay: "rgba(255,255,255,.86)",
          brand: {
            tint: "#fde8e8",
            default: "{primitives.color.coral.500}",
            hover: "{primitives.color.coral.400}",
            pressed: "{primitives.color.coral.300}",
            soft: "{primitives.color.coral.50}",
            softHover: "{primitives.color.coral.100}",
          },
          accent: {
            default: "#9fa6ff",
            soft: "rgba(159,166,255,.14)",
          },
          presence: {
            active: "#16a34a",
            away: "#c98a17",
            offline: "#9ca3af",
            dnd: "#c9184a",
          },
          glass: {
            default: "rgba(246,246,248,.58)",
            clear: "rgba(255,255,255,.2)",
            tinted: "rgba(244,244,247,.86)",
            solid: "#f2f2f5",
          },
          success: {
            soft: "{primitives.color.success.50}",
          },
          warning: {
            soft: "{primitives.color.warning.50}",
          },
          danger: {
            soft: "{primitives.color.error.50}",
            default: "{primitives.color.error.500}",
            hover: "{primitives.color.error.600}",
          },
          info: {
            soft: "{primitives.color.info.50}",
          },
          tag: {
            neutral: "{primitives.other.tag-grey-bg}",
            brand: "{primitives.other.tag-blue-bg}",
            success: "{primitives.other.tag-green-bg}",
            warning: "{primitives.other.tag-amber-bg}",
            danger: "{primitives.other.tag-red-bg}",
            info: "{primitives.other.tag-purple-bg}",
          },
          identity: {
            ink: "{primitives.color.identity.ink}",
            indigo: "{primitives.color.identity.indigo}",
            green: "{primitives.color.identity.green}",
            ochre: "{primitives.color.identity.ochre}",
            red: "{primitives.color.identity.red}",
            agent: "{primitives.color.identity.coral}",
          },
          find: {
            default: ref.text("color.background.warning.soft"),
            selected: ref.text("color.background.tag.warning"),
          },
          hover: "{primitives.other.ash-25}",
          scrim: {
            light: "{primitives.color.scrim.light}",
            default: "{primitives.color.scrim.base}",
            strong: "{primitives.color.scrim.strong}",
          },
          skeleton: {
            fill: "{primitives.other.ash-90}",
            sheen: "{primitives.color.neutral.50}",
          },
          track: "{primitives.other.ash-90}",
          data: {
            accent: "#0177ff",
            accentSoft: "#e6f1ff",
            positive: "#02a860",
            positiveSoft: "#ecfdf3",
            negative: "#f04438",
            negativeSoft: "#fef3f2",
            warning: "#d77c03",
            warningSoft: "#fffaeb",
          },
        },
        border: {
          glass: "rgba(14,24,40,.42)",
          warning: "#f1d9a6",
          subtle: "{primitives.other.ash-150}",
          muted: "{primitives.other.ash-200}",
          default: "{primitives.color.border-alpha.default}",
          strong: "{primitives.color.neutral.950}",
          selected: "{primitives.color.border-alpha.default}",
          brand: "{primitives.color.coral.200}",
          inverse: "rgba(255,255,255,.18)",
          focus: "{primitives.other.ash-450}",
          input: ref.text("color.border.subtle"),
          entry: ref.text("color.border.muted"),
        },
        text: {
          success: "{primitives.color.success.aa}",
          warning: "{primitives.color.warning.aa}",
          danger: "{primitives.color.error.500}",
          dangerHover: "{primitives.color.error.600}",
          onDanger: "{primitives.color.neutral.0}",
          onIdentity: ref.text("color.text.onDanger"),
          info: "{primitives.color.info.500}",
          tag: {
            neutral: "{primitives.other.tag-grey-fg}",
            brand: "{primitives.other.tag-blue-fg}",
            success: "{primitives.other.tag-green-fg}",
            warning: "{primitives.other.tag-amber-fg}",
            danger: "{primitives.other.tag-red-fg}",
            info: "{primitives.other.tag-purple-fg}",
          },
          strong: "{primitives.color.neutral.950}",
          body: "{primitives.color.neutral.900}",
          muted: "{primitives.color.neutral.700}",
          subtle: "{primitives.other.ash-500}",
          faint: "{primitives.other.ash-450}",
          placeholder: ref.text("color.text.faint"),
          onBrand: "{primitives.color.neutral.950}",
          onInverse: "{primitives.color.neutral.50}",
          onBrandSoft: "{primitives.color.coral.800}",
          link: "{primitives.color.coral.700}",
          brand: "{primitives.color.coral.700}",
          data: {
            onAccentSoft: "#0057c2",
            onPositive: "#067647",
            onNegative: "#b42318",
            onWarning: "#b54708",
          },
        },
      },
      switch: {
        trackOffColor: "#e4e4e7",
        thumbColor: "{primitives.color.neutral.0}",
      },
      os: {
        macClose: "#ff5f57",
        macMin: "#febc2e",
        macMax: "#28c840",
        notificationBg: "rgba(246,246,246,.92)",
        notificationFg: "#1d1d1f",
        browserChrome: "#e9eaed",
        winClose: "#c42b1c",
        badge: "#ff3b30",
        macAccent: "#0a64d6",
        island: "#000000",
        browserTab: "#ffffff",
        statusFg: "#0e1828",
        wallpaper: "linear-gradient(135deg, #c7d7f6 0%, #e6d6f2 48%, #f6dccd 100%)",
        iosLabelShadow: "rgba(0,0,0,.35)",
        macLightEdge: "rgba(0,0,0,.12)",
        winClosePressed: "#b22a1b",
        onFill: "{primitives.color.neutral.0}",
      },
      elevation: {
        shadow: {
          none: "none",
          hairline: "{primitives.shadow.hairline}",
          card: "{primitives.shadow.card}",
          raise: "{primitives.shadow.raise}",
          float: "{primitives.shadow.float}",
          pill: "{primitives.shadow.pill}",
          menu: "0 1px 2px rgba(14,24,40,.06), 0 8px 24px rgba(14,24,40,.08)",
          modal: "0 1px 3px rgba(14,24,40,.06), 0 16px 40px rgba(14,24,40,.08)",
          tooltip: "0 1px 2px rgba(14,24,40,.06), 0 4px 12px rgba(14,24,40,.08)",
          focus: "0 0 0 1px #ffffff, 0 0 0 3px #6b6b6b",
          glass: "inset 0 1px 0.5px rgba(255,255,255,.9), inset 0 -0.5px 0.5px rgba(255,255,255,.4), inset 0 0 0 0.5px rgba(255,255,255,.55), 0 0 0 0.5px rgba(14,24,40,.08), 0 8px 28px rgba(14,24,40,.14)",
          glassContrast: "inset 0 0 0 1px rgba(14,24,40,.42), 0 8px 28px rgba(14,24,40,.16)",
        },
      },
      chart: {
        series1Color: "#0177ff",
        series2Color: "#d67b04",
        series3Color: "#a234f8",
        series4Color: "#0aa57f",
        series5Color: "#5b5bf0",
        series6Color: "#b78c01",
        series7Color: "#3b95f0",
        series8Color: "#e8488a",
        previousColor: "#7b94b0",
        otherColor: "{primitives.color.charcoal.450}",
        gridColor: ref.text("color.border.subtle"),
        axisColor: ref.text("color.border.strong"),
        labelColor: ref.text("color.text.faint"),
        crosshairColor: ref.text("color.border.strong"),
        referenceColor: ref.text("color.text.subtle"),
        tooltipColor: "#0f1424",
        tooltipTextColor: "#ffffff",
        tooltipMutedColor: "#a6abbd",
        tooltipRuleColor: "#2a3042",
        trackColor: ref.text("color.background.muted"),
      },
      table: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableHead fills `bg-recessed`: set `color.background.recessed` in the theme (it moves every recessed surface), or give one table's parts a `className`. */
        headerColor: ref.text("color.background.recessed"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A row's cells fill `group-hover/row:bg-accent` under the pointer: set `color.background.hover` (it moves every hover fill), or give one table's parts a `className`. */
        rowHoverColor: ref.text("color.background.hover"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A selected row's cells fill `bg-data-accent-soft`: set `color.background.data.accentSoft` (it moves every surface on it), or give one table's parts a `className`. */
        rowSelectedColor: ref.text("color.background.data.accentSoft"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A row's rule is `border-b-border`: set `color.border.subtle` in the theme (it moves every subtle edge), or give one table's parts a `className`. */
        dividerColor: ref.text("color.border.subtle"),
      },
    },
    dark: {
      color: {
        background: {
          page: "{primitives.color.charcoal.950}",
          card: "{primitives.color.charcoal.800}",
          raised: "{primitives.color.charcoal.750}",
          chrome: "{primitives.color.charcoal.850}",
          sidebar: "{primitives.color.charcoal.850}",
          recessed: "{primitives.color.charcoal.850}",
          muted: "{primitives.color.charcoal.750}",
          selected: "{primitives.color.charcoal.650}",
          unread: "{primitives.color.coral-alpha.5}",
          inverse: "{primitives.color.charcoal.50}",
          inverseHover: "{primitives.color.charcoal-950-alpha.16}",
          inverseBrandHover: ref.text("color.background.brand.default"),
          inverseSuccess: ref.text("color.background.brand.default"),
          inverseWash: "{primitives.color.charcoal-950-alpha.12}",
          app: "#161618",
          overlay: "rgba(34,33,36,.88)",
          brand: {
            tint: "#382525",
            default: "{primitives.color.coral.500}",
            hover: "{primitives.color.coral.400}",
            pressed: "#ffb8ab",
            soft: "{primitives.color.charcoal-coral.soft}",
            softHover: "{primitives.color.charcoal-coral-soft.hover}",
          },
          accent: {
            default: "#9fa6ff",
            soft: "rgba(159,166,255,.22)",
          },
          presence: {
            active: "#22c55e",
            away: "#e0a43a",
            offline: "#6b7280",
            dnd: "#ef8387",
          },
          glass: {
            default: "rgba(60,60,66,.42)",
            clear: "rgba(255,255,255,.06)",
            tinted: "rgba(44,44,49,.86)",
            solid: "#2c2c30",
          },
          success: {
            soft: "#1e312d",
          },
          warning: {
            soft: "#372e1c",
          },
          danger: {
            soft: "#362124",
            default: "{primitives.color.error.500}",
            hover: "{primitives.color.error.600}",
          },
          info: {
            soft: "#292a42",
          },
          tag: {
            neutral: "{primitives.color.charcoal-tag-grey.bg}",
            brand: "{primitives.color.charcoal-tag-blue.bg}",
            success: "{primitives.color.charcoal-tag-green.bg}",
            warning: "{primitives.color.charcoal-tag-amber.bg}",
            danger: "{primitives.color.charcoal-tag-red.bg}",
            info: "{primitives.color.charcoal-tag-purple.bg}",
          },
          identity: {
            ink: "#4b5563",
            indigo: "{primitives.color.identity.indigo}",
            green: "{primitives.color.identity.green}",
            ochre: "{primitives.color.identity.ochre}",
            red: "{primitives.color.identity.red}",
            agent: "{primitives.color.identity.coral}",
          },
          find: {
            default: ref.text("color.background.warning.soft"),
            selected: ref.text("color.background.tag.warning"),
          },
          hover: "{primitives.color.charcoal.775}",
          scrim: {
            light: "{primitives.color.shade-scrim.light}",
            default: "{primitives.color.shade-scrim.base}",
            strong: "{primitives.color.shade-scrim.strong}",
          },
          skeleton: {
            fill: "{primitives.color.charcoal.700}",
            sheen: "{primitives.color.charcoal.650}",
          },
          track: "{primitives.color.charcoal.tray}",
          data: {
            accent: "#3d8bff",
            accentSoft: "#142640",
            positive: "#32d583",
            positiveSoft: "#0f2e21",
            negative: "#f97066",
            negativeSoft: "#3b1a18",
            warning: "#fdb022",
            warningSoft: "#3a2a0e",
          },
        },
        border: {
          glass: "rgba(255,255,255,.55)",
          warning: "rgba(242,196,116,.25)",
          subtle: "{primitives.color.charcoal.700}",
          muted: "{primitives.color.charcoal.650}",
          default: "{primitives.color.charcoal.600}",
          strong: "{primitives.color.charcoal.100}",
          selected: "{primitives.color.charcoal.550}",
          brand: "{primitives.color.coral.800}",
          inverse: "{primitives.color.charcoal-950-alpha.16}",
          focus: "{primitives.color.charcoal.400}",
          input: ref.text("color.border.subtle"),
          entry: ref.text("color.border.muted"),
        },
        text: {
          success: "#85d3af",
          warning: "#f2c474",
          danger: "#ef8387",
          dangerHover: "#f59a9d",
          onDanger: "{primitives.color.neutral.0}",
          onIdentity: ref.text("color.text.onDanger"),
          info: "#a399f3",
          tag: {
            neutral: "{primitives.other.tag-dark-grey-fg}",
            brand: "{primitives.other.tag-dark-blue-fg}",
            success: "{primitives.other.tag-dark-green-fg}",
            warning: "{primitives.other.tag-dark-amber-fg}",
            danger: "{primitives.other.tag-dark-red-fg}",
            info: "{primitives.other.tag-dark-purple-fg}",
          },
          strong: "{primitives.color.charcoal.50}",
          body: "{primitives.color.charcoal.100}",
          muted: "{primitives.color.charcoal.300}",
          subtle: "{primitives.color.charcoal.400}",
          faint: "{primitives.color.charcoal.450}",
          placeholder: ref.text("color.text.faint"),
          onBrand: "{primitives.color.neutral.950}",
          onInverse: "{primitives.color.charcoal.950}",
          onBrandSoft: "{primitives.color.coral.100}",
          link: "{primitives.color.coral.300}",
          brand: "#ffb8ab",
          data: {
            onAccentSoft: "#9cc7ff",
            onPositive: "#75e0a7",
            onNegative: "#fda29b",
            onWarning: "#fec84b",
          },
        },
      },
      switch: {
        trackOffColor: "#3a3a3e",
        thumbColor: "{primitives.color.neutral.0}",
      },
      os: {
        macClose: "#ff5f57",
        macMin: "#febc2e",
        macMax: "#28c840",
        notificationBg: "rgba(40,40,42,.92)",
        notificationFg: "#f5f5f7",
        browserChrome: "#202124",
        winClose: "#c42b1c",
        badge: "#ff453a",
        macAccent: "#0a84ff",
        island: "#000000",
        browserTab: "#35363a",
        statusFg: "#f4f4f5",
        wallpaper: "linear-gradient(135deg, #1c2747 0%, #392d58 48%, #563847 100%)",
        iosLabelShadow: "rgba(0,0,0,.35)",
        macLightEdge: "rgba(0,0,0,.12)",
        winClosePressed: "#b22a1b",
        onFill: "{primitives.color.neutral.0}",
      },
      elevation: {
        shadow: {
          none: "none",
          hairline: "0 1px 2px rgba(0,0,0,.28)",
          card: "0 1px 3px rgba(0,0,0,.36), 0 1px 2px rgba(0,0,0,.28)",
          raise: "0 6px 18px rgba(0,0,0,.36)",
          float: "0 10px 28px rgba(0,0,0,.4)",
          pill: "0 6px 18px rgba(0,0,0,.5)",
          menu: "0 1px 2px rgba(0,0,0,.28), 0 8px 24px rgba(0,0,0,.36)",
          modal: "0 1px 3px rgba(0,0,0,.28), 0 16px 40px rgba(0,0,0,.36)",
          tooltip: "0 1px 2px rgba(0,0,0,.28), 0 4px 12px rgba(0,0,0,.36)",
          focus: "0 0 0 1px #161618, 0 0 0 3px #a1a1a9",
          glass: "inset 0 1px 0.5px rgba(255,255,255,.24), inset 0 0 0 0.5px rgba(255,255,255,.14), 0 10px 30px rgba(0,0,0,.42)",
          glassContrast: "inset 0 0 0 1px rgba(255,255,255,.55), 0 10px 30px rgba(0,0,0,.45)",
        },
      },
      chart: {
        series1Color: "#3d8bff",
        series2Color: "#d4780c",
        series3Color: "#a457f2",
        series4Color: "#14a882",
        series5Color: "#6b6bf0",
        series6Color: "#b48a10",
        series7Color: "#3f95e6",
        series8Color: "#d6467f",
        previousColor: "#506f9b",
        otherColor: "#6c6f77",
        gridColor: ref.text("color.border.subtle"),
        axisColor: ref.text("color.border.strong"),
        labelColor: ref.text("color.text.faint"),
        crosshairColor: ref.text("color.border.strong"),
        referenceColor: ref.text("color.text.subtle"),
        tooltipColor: "{primitives.color.charcoal.750}",
        tooltipTextColor: "#ffffff",
        tooltipMutedColor: "#b4b4bb",
        tooltipRuleColor: "{primitives.color.charcoal.700}",
        trackColor: ref.text("color.background.muted"),
      },
      table: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableHead fills `bg-recessed`: set `color.background.recessed` in the theme (it moves every recessed surface), or give one table's parts a `className`. */
        headerColor: ref.text("color.background.recessed"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A row's cells fill `group-hover/row:bg-accent` under the pointer: set `color.background.hover` (it moves every hover fill), or give one table's parts a `className`. */
        rowHoverColor: ref.text("color.background.hover"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A selected row's cells fill `bg-data-accent-soft`: set `color.background.data.accentSoft` (it moves every surface on it), or give one table's parts a `className`. */
        rowSelectedColor: ref.text("color.background.data.accentSoft"),
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). A row's rule is `border-b-border`: set `color.border.subtle` in the theme (it moves every subtle edge), or give one table's parts a `className`. */
        dividerColor: ref.text("color.border.subtle"),
      },
    },
  },
  profiles: {
    web: {
      $description: "TanStack Start + Radix. No AntFabric web app exists to copy from; these are the desktop values with a 24px minimum target (WCAG 2.2 AA 2.5.8) and one step more height on controls, because a browser is also used on touch laptops and at 90% zoom. Confirmed by design on 24 November 2026.",
      size: {
        control: {
          xxs: 24,
          xs: 28,
          md: 36,
          xl: 44,
          input: "{primitives.raw.44}",
          sm: "{primitives.raw.32}",
          lg: "{primitives.raw.36}",
          icon: 32,
          iconSm: 24,
          actionSm: ref.number("size.control.xs"),
          actionMd: ref.number("size.control.md"),
          actionLg: ref.number("size.control.xl"),
          fieldMd: ref.number("size.control.lg"),
          actionInline: "{primitives.raw.22}",
        },
        target: {
          min: 24,
        },
        row: {
          default: 32,
          lg: 52,
        },
        layout: {
          breadcrumbs: "{primitives.raw.44}",
          topBar: "{primitives.raw.44}",
          topBarSearchMin: 220,
          rail: "{primitives.raw.64}",
          sidebar: 260,
          tabBar: 0,
          statusBar: 0,
          homeIndicator: 0,
        },
        avatar: {
          xs: 20,
          sm: 24,
          md: 32,
          lg: "{primitives.raw.40}",
          xl: 56,
        },
        icon: {
          sm: "{primitives.raw.12}",
          md: "{primitives.raw.14}",
          default: "{primitives.raw.16}",
          lg: 20,
        },
        stroke: {
          default: 2,
          tick: 3.4,
        },
      },
      font: {
        size: {
          micro: "{primitives.fontSize.raw-11}",
          caption: "{primitives.fontSize.raw-12}",
          bodySm: "{primitives.fontSize.raw-13}",
          body: "{primitives.fontSize.raw-14}",
          title: "{primitives.fontSize.raw-15}",
          lead: "{primitives.fontSize.raw-16}",
          h3: "{primitives.fontSize.raw-19}",
          h2: "{primitives.fontSize.raw-21}",
          h1: "{primitives.fontSize.raw-26}",
          display: "{primitives.fontSize.raw-38}",
          largeTitle: "{primitives.raw.28}",
        },
        lineHeight: {
          caption: "16px",
          bodySm: "18px",
          body: "20px",
          title: "20px",
          lead: "24px",
          h3: "24px",
          h2: "28px",
          h1: "32px",
          display: "44px",
        },
      },
      space: {
        gutter: {
          pane: 16,
          page: "{primitives.raw.24}",
        },
      },
      switch: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackWidth: 30,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackHeight: "{primitives.raw.18}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackPadding: "{primitives.raw.2}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        thumbSize: "{primitives.raw.14}",
        thumbTravel: "{primitives.raw.12}",
        thumbShadow: "0 1px 2px rgba(14,24,40,.18)",
      },
      fab: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Fab draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        size: "{primitives.raw.40}",
      },
      segmentedControl: {
        height: "{primitives.raw.32}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: 13,
      },
      choice: {
        gap: "{primitives.raw.9}",
        paddingY: "{primitives.raw.4}",
        ringSize: "{primitives.raw.16}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        dotSize: "{primitives.raw.8}",
      },
      checkbox: {
        size: 15,
        radius: "{primitives.raw.4}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, Composer and ContextMenu draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tickSize: "{primitives.raw.9}",
      },
      questionPanel: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argsMaxHeight: 240,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argKeyMinWidth: 84,
      },
      thinkingIndicator: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        markWidth: "{primitives.raw.32}",
      },
      chip: {
        height: "{primitives.raw.36}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Chip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: 13,
        removeSize: "{primitives.raw.24}",
      },
      textField: {
        prefixOffsetX: -4,
      },
      button: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeSm: "{primitives.fontSize.raw-12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeMd: "{primitives.fontSize.raw-12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its label `text-size-body-sm` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.bodySm`, which moves every text of that role. */
        labelFontSizeLg: "{primitives.fontSize.raw-13}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its icon `size-icon-sm` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.sm`, which moves every icon of that size. */
        iconSizeSm: "{primitives.raw.12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeMd: "{primitives.raw.14}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeLg: ref.number("button.iconSizeMd"),
      },
      inAppBanner: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). InAppBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 380,
      },
      notificationSchedule: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationSchedule draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 264,
      },
      permissionPrompt: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: "{primitives.raw.400}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: "{primitives.raw.40}",
      },
      tabs: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tabs draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        countSize: "{primitives.raw.18}",
      },
      workspaceSwitcher: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        menuRowHeight: "{primitives.raw.44}",
      },
      sessionState: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 380,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: "{primitives.raw.56}",
      },
      chart: {
        labelSize: ref.number("font.size.micro"),
        lineWidth: 2.25,
        sparkWidth: 1.75,
        pointRadius: 4,
        barMaxWidth: "{primitives.raw.14}",
        barSoloWidth: "{primitives.raw.28}",
        barHeight: "{primitives.raw.20}",
        barRadius: "{primitives.raw.7}",
        barGap: "{primitives.raw.4}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GaugeChart's width is its `size` prop (`"70"` is `w-70`, 280): pass another step. */
        gaugeWidth: 280,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GoalRings' size is its `size` prop (`"47"` is `size-47`, 188): pass another step. */
        ringSize: 188,
        ringWidth: 14,
        previousWidth: 1.5,
      },
      kpi: {
        sparkBarMaxWidth: 10,
        ringSize: 56,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tileTrendHeight: 38,
      },
      table: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableCell is `h-11` (44): restyle it with `className`. */
        rowHeight: "{primitives.raw.44}",
      },
    },
    desktop: {
      $description: "Tauri 2. Copied from the AntFabric desktop app's profile at the base (1280–2199px) breakpoint.",
      size: {
        control: {
          xxs: 22,
          xs: "{primitives.raw.26}",
          md: "{primitives.raw.34}",
          xl: "{primitives.raw.42}",
          input: "{primitives.raw.44}",
          sm: "{primitives.raw.32}",
          lg: "{primitives.raw.36}",
          icon: "{primitives.raw.28}",
          iconSm: "{primitives.raw.24}",
          actionSm: ref.number("size.control.xs"),
          actionMd: ref.number("size.control.md"),
          actionLg: ref.number("size.control.xl"),
          fieldMd: ref.number("size.control.lg"),
          actionInline: "{primitives.raw.22}",
        },
        target: {
          min: 24,
        },
        row: {
          default: 30,
          lg: 52,
        },
        layout: {
          breadcrumbs: "{primitives.raw.44}",
          topBar: "{primitives.raw.44}",
          topBarSearchMin: 240,
          rail: "{primitives.raw.64}",
          sidebar: 248,
          tabBar: 0,
          statusBar: 0,
          homeIndicator: 0,
        },
        avatar: {
          xs: 20,
          sm: "{primitives.raw.22}",
          md: "{primitives.raw.36}",
          lg: "{primitives.raw.40}",
          xl: 56,
        },
        icon: {
          sm: "{primitives.raw.12}",
          md: "{primitives.raw.14}",
          default: "{primitives.raw.16}",
          lg: 20,
        },
        stroke: {
          default: 2.25,
          tick: 3.4,
        },
      },
      font: {
        size: {
          micro: "{primitives.fontSize.raw-11}",
          caption: "{primitives.fontSize.raw-12}",
          bodySm: "{primitives.fontSize.raw-13}",
          body: "{primitives.fontSize.raw-14}",
          title: "{primitives.fontSize.raw-15}",
          lead: "{primitives.fontSize.raw-16}",
          h3: "{primitives.fontSize.raw-19}",
          h2: "{primitives.fontSize.raw-21}",
          h1: "{primitives.fontSize.raw-26}",
          display: "{primitives.fontSize.raw-38}",
          largeTitle: "{primitives.raw.28}",
        },
        lineHeight: {
          caption: "16px",
          bodySm: "18px",
          body: "21px",
          title: "20px",
          lead: "24px",
          h3: "24px",
          h2: "26px",
          h1: "32px",
          display: "46px",
        },
      },
      space: {
        gutter: {
          pane: 12,
          page: "{primitives.raw.24}",
        },
      },
      switch: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackWidth: 30,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackHeight: "{primitives.raw.18}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackPadding: "{primitives.raw.2}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        thumbSize: "{primitives.raw.14}",
        thumbTravel: "{primitives.raw.12}",
        thumbShadow: "0 1px 2px rgba(14,24,40,.18)",
      },
      fab: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Fab draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        size: "{primitives.raw.40}",
      },
      segmentedControl: {
        height: "{primitives.raw.32}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: 13,
      },
      choice: {
        gap: "{primitives.raw.9}",
        paddingY: "{primitives.raw.4}",
        ringSize: "{primitives.raw.16}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        dotSize: "{primitives.raw.8}",
      },
      checkbox: {
        size: 15,
        radius: "{primitives.raw.4}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, Composer and ContextMenu draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tickSize: "{primitives.raw.9}",
      },
      questionPanel: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argsMaxHeight: 240,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argKeyMinWidth: 84,
      },
      thinkingIndicator: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        markWidth: "{primitives.raw.32}",
      },
      chip: {
        height: "{primitives.raw.34}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Chip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: 13,
        removeSize: "{primitives.raw.24}",
      },
      textField: {
        prefixOffsetX: -4,
      },
      button: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeSm: "{primitives.fontSize.raw-12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeMd: "{primitives.fontSize.raw-12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its label `text-size-body-sm` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.bodySm`, which moves every text of that role. */
        labelFontSizeLg: "{primitives.fontSize.raw-13}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its icon `size-icon-sm` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.sm`, which moves every icon of that size. */
        iconSizeSm: "{primitives.raw.12}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeMd: "{primitives.raw.14}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeLg: ref.number("button.iconSizeMd"),
      },
      inAppBanner: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). InAppBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 380,
      },
      notificationSchedule: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationSchedule draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 264,
      },
      permissionPrompt: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: "{primitives.raw.400}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: "{primitives.raw.40}",
      },
      tabs: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tabs draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        countSize: "{primitives.raw.18}",
      },
      workspaceSwitcher: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        menuRowHeight: "{primitives.raw.44}",
      },
      sessionState: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 380,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: "{primitives.raw.56}",
      },
      chart: {
        labelSize: ref.number("font.size.micro"),
        lineWidth: 2.25,
        sparkWidth: 1.75,
        pointRadius: 4,
        barMaxWidth: "{primitives.raw.14}",
        barSoloWidth: "{primitives.raw.28}",
        barHeight: "{primitives.raw.20}",
        barRadius: "{primitives.raw.7}",
        barGap: "{primitives.raw.4}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GaugeChart's width is its `size` prop (`"70"` is `w-70`, 280): pass another step. */
        gaugeWidth: 280,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GoalRings' size is its `size` prop (`"47"` is `size-47`, 188): pass another step. */
        ringSize: 188,
        ringWidth: 14,
        previousWidth: 1.5,
      },
      kpi: {
        sparkBarMaxWidth: 10,
        ringSize: 56,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tileTrendHeight: 38,
      },
      table: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableCell is `h-11` (44): restyle it with `className`. */
        rowHeight: "{primitives.raw.44}",
      },
    },
    mobile: {
      $description: "Expo + gluestack (NativeWind). Copied from the AntFabric mobile app's theme tokens: 56pt call-to-action, 40pt icon buttons, 1.5 stroke, 1.4× leading.",
      size: {
        control: {
          xxs: "{primitives.raw.28}",
          xs: "{primitives.raw.34}",
          md: "{primitives.raw.44}",
          xl: "{primitives.raw.56}",
          input: "{primitives.raw.48}",
          sm: "{primitives.raw.40}",
          lg: "{primitives.raw.40}",
          icon: "{primitives.raw.40}",
          iconSm: "{primitives.raw.32}",
          actionSm: ref.number("size.control.xs"),
          actionMd: ref.number("size.control.md"),
          actionLg: ref.number("size.control.xl"),
          fieldMd: ref.number("size.control.lg"),
          actionInline: "{primitives.raw.22}",
        },
        target: {
          min: "{primitives.raw.44}",
        },
        row: {
          default: 52,
          lg: 72,
        },
        layout: {
          breadcrumbs: "{primitives.raw.56}",
          topBar: "{primitives.raw.56}",
          topBarSearchMin: 240,
          rail: 0,
          sidebar: 0,
          tabBar: "{primitives.raw.56}",
          statusBar: 47,
          homeIndicator: "{primitives.raw.34}",
        },
        avatar: {
          xs: "{primitives.raw.20}",
          sm: "{primitives.raw.28}",
          md: "{primitives.raw.40}",
          lg: "{primitives.raw.48}",
          xl: 72,
        },
        icon: {
          sm: "{primitives.raw.12}",
          md: "{primitives.raw.16}",
          default: "{primitives.raw.20}",
          lg: "{primitives.raw.24}",
        },
        stroke: {
          default: 1.5,
          tick: 3,
        },
      },
      font: {
        size: {
          micro: "{primitives.fontSize.raw-11}",
          caption: "{primitives.fontSize.raw-12}",
          bodySm: "{primitives.fontSize.raw-14}",
          body: "{primitives.fontSize.raw-16}",
          title: "{primitives.fontSize.raw-16}",
          lead: 20,
          h3: 20,
          h2: "{primitives.fontSize.raw-24}",
          h1: 28,
          display: 36,
          largeTitle: "{primitives.raw.28}",
        },
        lineHeight: {
          caption: "17px",
          bodySm: "20px",
          body: "22px",
          title: "22px",
          lead: "28px",
          h3: "28px",
          h2: "32px",
          h1: "36px",
          display: "44px",
        },
        file: {
          sans: {
            regular: "Geist-Regular",
            medium: "Geist-Medium",
            semibold: "Geist-SemiBold",
            bold: "Geist-Bold",
            extrabold: "Geist-Bold",
          },
          display: {
            regular: "Geist-Regular",
            medium: "Geist-Medium",
            semibold: "Geist-Medium",
            bold: "Geist-Bold",
            extrabold: "Geist-Bold",
          },
        },
      },
      space: {
        gutter: {
          pane: "{primitives.raw.12}",
          page: "{primitives.raw.16}",
        },
      },
      switch: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackWidth: 51,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackHeight: 31,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackPadding: "{primitives.raw.2}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        thumbSize: 27,
        thumbTravel: "{primitives.raw.20}",
        thumbShadow: "0 3px 8px rgba(0,0,0,.15), 0 1px 1px rgba(0,0,0,.16)",
      },
      fab: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Fab draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        size: "{primitives.raw.56}",
      },
      segmentedControl: {
        height: "{primitives.raw.36}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Toggle and ToggleGroup draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: "{primitives.raw.16}",
      },
      choice: {
        gap: "{primitives.raw.12}",
        paddingY: "{primitives.raw.11}",
        ringSize: "{primitives.raw.20}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, RadioGroup, Select and Switch draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        dotSize: "{primitives.raw.10}",
      },
      checkbox: {
        size: "{primitives.raw.20}",
        radius: "{primitives.raw.5}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Checkbox, Composer and ContextMenu draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tickSize: "{primitives.raw.12}",
      },
      questionPanel: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argsMaxHeight: 220,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). QuestionPanel draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        argKeyMinWidth: 88,
      },
      thinkingIndicator: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). ThinkingIndicator draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        markWidth: 30,
      },
      chip: {
        height: 33,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Chip draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        paddingX: "{primitives.raw.16}",
        removeSize: "{primitives.raw.24}",
      },
      textField: {
        prefixOffsetX: -8,
      },
      button: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeSm: "{primitives.fontSize.raw-16}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its label `text-size-caption` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.caption`, which moves every text of that role. */
        labelFontSizeMd: "{primitives.fontSize.raw-16}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its label `text-size-body-sm` (the phone's `text-size-body`): give one Button a `className`, or set the role `font.size.bodySm`, which moves every text of that role. */
        labelFontSizeLg: "{primitives.fontSize.raw-16}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button sm draws its icon `size-icon-sm` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.sm`, which moves every icon of that size. */
        iconSizeSm: "{primitives.raw.20}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button md draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeMd: "{primitives.raw.20}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Button lg draws its icon `size-icon-md` (the phone's `size-icon-default`): give the Icon a `className`, or set the role `size.icon.md`, which moves every icon of that size. */
        iconSizeLg: ref.number("button.iconSizeMd"),
      },
      radius: {
        card: "{primitives.raw.16}",
      },
      inAppBanner: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). InAppBanner draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 361,
      },
      notificationSchedule: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). NotificationSchedule draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 361,
      },
      permissionPrompt: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 361,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). PermissionPrompt draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: "{primitives.raw.44}",
      },
      tabs: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Tabs draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        countSize: "{primitives.raw.20}",
      },
      workspaceSwitcher: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). WorkspaceSwitcher draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        menuRowHeight: "{primitives.raw.64}",
      },
      sessionState: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        width: 361,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). SessionState draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        tileSize: 84,
      },
      chart: {
        labelSize: ref.number("font.size.micro"),
        lineWidth: 2.5,
        sparkWidth: 2,
        pointRadius: 4.5,
        barMaxWidth: "{primitives.raw.12}",
        barSoloWidth: "{primitives.raw.20}",
        barHeight: "{primitives.raw.10}",
        barRadius: "{primitives.raw.6}",
        barGap: "{primitives.raw.3}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GaugeChart's width is its `size` prop (`"70"` is `w-70`, 280): pass another step. */
        gaugeWidth: 220,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). GoalRings' size is its `size` prop (`"47"` is `size-47`, 188): pass another step. */
        ringSize: 200,
        ringWidth: 15,
        previousWidth: 1.75,
        fontFileRegular: "Geist-Regular",
        fontFileMedium: "Geist-Medium",
        fontFileSemibold: "Geist-SemiBold",
        fontFileBold: "Geist-Bold",
      },
      kpi: {
        sparkBarMaxWidth: 8,
        ringSize: 48,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). The KPI components (KpiCard, Meter, StatTile and the rest) draw this from their specs' classes: restyle the part with `className` (`classNames` on a pattern). */
        tileTrendHeight: 34,
      },
      table: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). TableCell is `h-11` (44): restyle it with `className`. */
        rowHeight: 52,
      },
    },
  },
  os: {
    android: {
      $description: "Material 3 on the phone: what changes from the mobile profile, which is iOS's. The switch is a thin track under a bigger thumb, and the status bar is 32 tall.",
      switch: {
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackWidth: 36,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackHeight: "{primitives.raw.14}",
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        trackPadding: 0,
        /** @deprecated Nothing reads it since 2.0 (removed in 3.0). Switch draws this from its spec's classes: restyle the part with `className` (`classNames` on a pattern). */
        thumbSize: "{primitives.raw.20}",
        thumbTravel: "{primitives.raw.16}",
        thumbShadow: "0 1px 3px rgba(0,0,0,.3)",
      },
      // Android's status bar is shorter than the iPhone's (47): one token, with the OS's value, never a platform in a name.
      size: {
        layout: {
          statusBar: "{primitives.raw.32}",
        },
      },
    },
  },
} as const;

/** The document as written, references and all: what the stylesheet and `tokens.json` read. */
export type TokenSource = typeof tokenSource;

/**
 * The same tree with every `"{primitives.…}"` replaced by the primitive's value and every alias of another token by that token's, so a literal is what a reader finds:
 * `tokens.themes.light.color.text.body` is `"#1a1b1e"`. What the kits, the catalogue and the scripts read.
 *
 * Typed as `Resolved<TokenSource>`, not left to inference, so the published `.d.ts` keeps it a mapping over `tokenSource`: a key's deprecation
 * (`deprecated-keys.ts`) then reaches `tokens`, `t` and `useTheme().t`, where an expanded copy of the type would drop it.
 */
export const tokens: Resolved<TokenSource> = aliasesResolved(resolveTree(tokenSource));

/** Each set with its aliases (`"{border.subtle}"`) replaced by the value of the token they name in that set, so no reader of `tokens` meets one. */
function aliasesResolved(tree: Resolved<typeof tokenSource>): Resolved<typeof tokenSource> {
  type Set = Parameters<typeof resolveAliases>[0];
  const shared = tree.shared as Set;
  const profiles = tree.profiles as unknown as Record<string, Set>;
  // An alias is looked up in its own set, then in the sets under it. A theme stands alone: a colour is never a size.
  const each = (sets: object, name: string, under: (key: string) => Set[]) => Object.fromEntries(Object.entries(sets).map(([k, set]) => [k, resolveAliases(set as Set, `${name}.${k}`, under(k))]));
  const platform = (os: string) => (Object.keys(PLATFORM_OS) as Platform[]).find((p) => PLATFORM_OS[p].includes(os as OS))!;
  return {
    shared: resolveAliases(shared, "shared"),
    themes: each(tree.themes, "themes", () => []),
    profiles: each(tree.profiles, "profiles", () => [shared]),
    os: each(tree.os, "os", (os) => [profiles[platform(os)]!, shared]),
  } as unknown as Resolved<typeof tokenSource>;
}

/** `tokenSource` with each reference resolved, at the type level too: a reference is the literal type of its primitive. */
export type Tokens = typeof tokens;

/** The platform an OS's set extends: `android` is the phone's. */
export const platformOf = (os: OS): Platform => (Object.keys(PLATFORM_OS) as Platform[]).find((p) => PLATFORM_OS[p].includes(os))!;

// An OS set changes values, it does not add tokens: every leaf in one is a leaf of its platform's profile, or a path would exist
// on one OS only and have no description, map entry or default for the others.
{
  const leaves = (tree: object, prefix = ""): string[] =>
    Object.entries(tree).flatMap(([k, v]) => (k.startsWith("$") ? [] : typeof v === "object" ? leaves(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
  const has = (tree: object, path: string) => path.split(".").reduce<unknown>((at, k) => (typeof at === "object" && at !== null ? (at as Record<string, unknown>)[k] : undefined), tree) !== undefined;
  for (const [os, set] of Object.entries(tokenSource.os)) {
    const profile = tokenSource.profiles[platformOf(os as OS) as keyof typeof tokenSource.profiles];
    for (const path of leaves(set)) if (!has(profile, path)) throw new Error(`tokens: os.${os}.${path} is not a leaf of profiles.${platformOf(os as OS)}; an OS set only overrides`);
  }
}
