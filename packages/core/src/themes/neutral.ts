/**
 * `neutral`: a shadcn-like look over the kit's own schema. Zinc greys with no second hue, the primary a near-black (near-white in
 * dark) instead of coral, small radii, Geist for type, and shadows that are plain black instead of AntFabric's navy. It changes the
 * look, and three things an accessibility audit asked of the default: a field's edge passes 3:1, each size name
 * draws one height across the controls, and no desktop target is under 24px. Spacing is the kit's.
 *
 * The values and the reasons are in NEUTRAL.md, with the contrast table. Colours here are literals on purpose: the kit's primitives
 * are AntFabric's palette (a warm `neutral`, a navy ink, coral) and no zinc ramp exists there, and a theme's value is never a
 * primitive it does not mean. Zinc steps are Tailwind's (50 #fafafa … 950 #09090b).
 *
 * Left alone, by intent: the avatar identity colours and `color.background.identity.agent`, the chart and data colours (`chart.*`, `data.*`,
 * `table.rowSelectedColor`), the status family except `danger` (which moves to a plain red), the presence dots and the OS imitation
 * colours (`os.*`, `glass.bg/clear/tinted/solid`).
 *
 * This file is the theme's input, not the theme: `neutralTheme()` in `theme.ts` builds it (so `defineTheme` can start from it without an import
 * cycle) and `themes/index.ts` exports it as `neutral`. It starts from the schema (`extends: null`), like the other preset.
 */

import type { ThemeInput } from "../theme";

/** Geist for the web (the stack ends in the system's) and for the phone (a file per weight; Geist has no ExtraBold, so it takes Bold). */
const GEIST_STACK = '"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const GEIST = {
  family: "Geist",
  files: { regular: "Geist-Regular", medium: "Geist-Medium", semibold: "Geist-SemiBold", bold: "Geist-Bold", extrabold: "Geist-Bold" },
} as const;

export const neutralInput: ThemeInput = {
  name: "neutral",
  extends: null,
  fonts: { sans: GEIST, display: GEIST },
  tokens: {
    shared: {
      font: {
        family: {
          sans: GEIST_STACK,
          display: GEIST_STACK,
        },
        // An action's label is medium, as shadcn's (it was the Button recipe's weight).
        weight: { action: 500 },
      },
      radius: {
        // shadcn's scale: 4 / 6 / 6 / 10 / 12 / 16. `pill` and `circle` stay: a tag, an avatar and a switch mean round.
        tag: 4,
        row: 6,
        control: 6,
        input: 6,
        card: 10,
        rail: 10,
        panel: 12,
        sheet: 16,
        tray: 12,
        // A button and the other actions are rounded rectangles, not pills (it was the Button recipe's radius).
        action: 6,
        // A segment of a toggle group, and a toggle: nested inside the track's `action` corner by its padding (it was the segmented-control recipe's tab and card radius: `radius.tag`).
        segment: 4,
        // The update notice's inverse pill is a card-cornered banner here (it was the update-banner recipe's banner radius).
        banner: 10,
      },
      // A shortcut hint inside a control is drawn at full ink: at 0.7 it fell under 4.5:1 on the danger fill (X-06; it was the recipe's opacity: none).
      // A message still sending is drawn at full ink: at 0.6 its time fell under 4.5:1 (X-06; it was the message recipe's opacity: none).
      opacity: { hint: 1, pending: 1 },
      osMenu: {
        // 1.2 sized its picture of the macOS menu bar's rows and titles at 24 (X-05). Since 2.0 AppMenuBar draws macOS's own menu at macOS's size
        // (22) and reads neither key, which are deprecated (2.11.0, removed in 3.0); the values stay so this theme's id does not move.
        macItemH: 24,
        macTitleH: 24,
      },
    },
    schemes: {
      light: {
        chart: {
          // The chart neutrals and the table's divider are aliases of the kit's roles (`chart.gridColor` is `color.border.subtle`), and would follow
          // this theme's zinc. They are held at the values this preset has always drawn, so adding the aliases changed nothing here; letting
          // them follow was considered and declined by the owner (24 November 2026): they stay as they are.
          gridColor: "#e7e7e7",
          axisColor: "#0e1828",
          labelColor: "#6b6b6b",
          crosshairColor: "#0e1828",
          referenceColor: "#5c5c5c",
          trackColor: "#f0f0f0",
        },
        color: {
          background: {
            identity: {
              // The agent's coral under white initials was 3.42:1; one step deeper is 4.98:1 (WCAG 1.4.3).
              agent: "#d2321e",
            },
            page: "#ffffff",
            card: "#ffffff",
            raised: "#ffffff",
            // The surfaces you navigate from (the nav rail, the app shell's canvas, a title bar) are a grey a step under white (zinc 100), so a white
            // card on them (the rail's current row, the shell's inset panel) stands off it, and a wash on them is the selected grey, a step deeper.
            chrome: "#f4f4f5",
            sidebar: "#fafafa",
            recessed: "#fafafa",
            muted: "#f4f4f5",
            selected: "#eeeef0",
            unread: "rgba(9,9,11,.03)",
            inverse: "#18181b",
            hover: "#f4f4f5",
            // Ink's hover was the brand (coral); here the brand is the ink itself, so an ink control steps to the brand's hover (it was the Button recipe's).
            inverseBrandHover: "#27272a",
            // The success mark was a brand disc; on the toast the brand is the ink itself, so the disc would vanish: it is the success ink (it was the Toast recipe's).
            inverseSuccess: "#16694a",
            brand: {
              default: "#18181b",
              hover: "#27272a",
              pressed: "#3f3f46",
              soft: "#f4f4f5",
              softHover: "#e4e4e7",
              tint: "#f4f4f5",
            },
            accent: {
              default: "#71717a",
              soft: "rgba(24,24,27,.06)",
            },
            skeleton: {
              fill: "#f4f4f5",
              sheen: "#fafafa",
            },
            track: "#f4f4f5",
            scrim: {
              light: "rgba(9,9,11,.18)",
              default: "rgba(9,9,11,.34)",
              strong: "rgba(9,9,11,.42)",
            },
            tag: {
              neutral: "#f4f4f5",
              brand: "#18181b",
            },
            danger: {
              soft: "#fef2f2",
              default: "#dc2626",
              hover: "#b91c1c",
            },
          },
          text: {
            strong: "#09090b",
            body: "#18181b",
            muted: "#52525b",
            subtle: "#5d5d66",
            faint: "#6b6b74",
            placeholder: "#6b6b74",
            onBrand: "#ffffff",
            onInverse: "#fafafa",
            onBrandSoft: "#18181b",
            link: "#18181b",
            brand: "#3f3f46",
            tag: {
              neutral: "#52525b",
              brand: "#fafafa",
            },
            // Danger moves from AntFabric's crimson to a plain red, which sits beside zinc without a pink cast; success, warning and info stay.
            danger: "#c81e1e",
            dangerHover: "#991b1b",
          },
          border: {
            subtle: "#e4e4e7",
            muted: "#d4d4d8",
            default: "#8f8f98",
            strong: "#09090b",
            selected: "#71717a",
            brand: "#d4d4d8",
            focus: "#71717a",
            glass: "rgba(9,9,11,.42)",
            // A field's edge (a Select's trigger) is `color.border.default`, 3:1 against the page: it replaces the select recipe's borderColor override.
            input: "#8f8f98",
            // A typed entry inside a panel (QuestionPanel's fields) is `color.border.default` as well: it replaces the question-panel recipe's borderColor override.
            entry: "#8f8f98",
          },
        },
        switch: {
          trackOffColor: "#8f8f98",
        },
        os: {
          statusFg: "#09090b",
        },
        // Nothing reads these since 2.0 (deprecated in 2.11.0, removed in 3.0): the table draws `bg-recessed`, `group-hover/row:bg-accent` and
        // `border-b-border`. The values stay so this theme's id does not move.
        table: {
          headerColor: "#fafafa",
          rowHoverColor: "#f4f4f5",
          dividerColor: "#e7e7e7",
        },
        elevation: {
          shadow: {
            hairline: "0 1px 2px rgba(0,0,0,.05)",
            card: "0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)",
            raise: "0 4px 12px rgba(0,0,0,.06)",
            float: "0 8px 24px rgba(0,0,0,.08)",
            pill: "0 4px 14px rgba(0,0,0,.12)",
            menu: "0 1px 2px rgba(0,0,0,.05), 0 6px 20px rgba(0,0,0,.08)",
            modal: "0 1px 3px rgba(0,0,0,.06), 0 16px 40px rgba(0,0,0,.1)",
            tooltip: "0 1px 2px rgba(0,0,0,.05), 0 4px 12px rgba(0,0,0,.08)",
            // A 1px gap and a 2px ring (3px in all, like AntFabric's halo), solid so it holds 3:1 on white.
            focus: "0 0 0 1px #ffffff, 0 0 0 3px #71717a",
            glass: "inset 0 1px 0.5px rgba(255,255,255,.9), inset 0 -0.5px 0.5px rgba(255,255,255,.4), inset 0 0 0 0.5px rgba(255,255,255,.55), 0 0 0 0.5px rgba(0,0,0,.08), 0 8px 28px rgba(0,0,0,.14)",
            glassContrast: "inset 0 0 0 1px rgba(9,9,11,.42), 0 8px 28px rgba(0,0,0,.16)",
          },
        },
      },
      dark: {
        chart: {
          // The chart neutrals and the table's divider are aliases of the kit's roles (`chart.gridColor` is `color.border.subtle`), and would follow
          // this theme's zinc. They are held at the values this preset has always drawn, so adding the aliases changed nothing here; letting
          // them follow was considered and declined by the owner (24 November 2026): they stay as they are.
          gridColor: "#2c2c2f",
          axisColor: "#e4e4e7",
          labelColor: "#909098",
          crosshairColor: "#e4e4e7",
          referenceColor: "#a1a1a9",
          trackColor: "#2a2a2c",
        },
        color: {
          background: {
            identity: {
              // The agent's coral under white initials was 3.42:1; one step deeper is 4.98:1 (WCAG 1.4.3).
              agent: "#d2321e",
            },
            page: "#09090b",
            card: "#18181b",
            raised: "#202023",
            chrome: "#09090b",
            sidebar: "#111113",
            recessed: "#111113",
            muted: "#27272a",
            selected: "#34343a",
            unread: "rgba(250,250,250,.04)",
            inverse: "#fafafa",
            app: "#09090b",
            overlay: "rgba(9,9,11,.88)",
            hover: "#27272a",
            inverseBrandHover: "#e4e4e7",
            inverseSuccess: "#85d3af",
            brand: {
              default: "#fafafa",
              hover: "#e4e4e7",
              pressed: "#d4d4d8",
              soft: "#27272a",
              softHover: "#3f3f46",
              tint: "#27272a",
            },
            accent: {
              default: "#a1a1aa",
              soft: "rgba(250,250,250,.1)",
            },
            skeleton: {
              fill: "#27272a",
              sheen: "#3f3f46",
            },
            track: "#27272a",
            tag: {
              neutral: "#27272a",
              brand: "#fafafa",
            },
            danger: {
              soft: "#2a1415",
              default: "#dc2626",
              hover: "#b91c1c",
            },
          },
          text: {
            strong: "#fafafa",
            body: "#e4e4e7",
            muted: "#b4b4bb",
            subtle: "#aaaab2",
            faint: "#9c9ca5",
            placeholder: "#9c9ca5",
            onBrand: "#18181b",
            onInverse: "#18181b",
            onBrandSoft: "#fafafa",
            link: "#fafafa",
            brand: "#d4d4d8",
            tag: {
              neutral: "#d4d4d8",
              brand: "#18181b",
            },
            danger: "#f87171",
            dangerHover: "#fca5a5",
          },
          border: {
            subtle: "#27272a",
            muted: "#3f3f46",
            default: "#71717a",
            strong: "#fafafa",
            selected: "#a1a1aa",
            brand: "#3f3f46",
            focus: "#a1a1aa",
            input: "#71717a",
            entry: "#71717a",
          },
        },
        switch: {
          trackOffColor: "#71717a",
        },
        // Nothing reads these since 2.0 (deprecated in 2.11.0, removed in 3.0): the table draws `bg-recessed`, `group-hover/row:bg-accent` and
        // `border-b-border`. The values stay so this theme's id does not move.
        table: {
          headerColor: "#111113",
          rowHoverColor: "#27272a",
          dividerColor: "#2c2c2f",
        },
        elevation: {
          shadow: {
            focus: "0 0 0 1px #09090b, 0 0 0 3px #a1a1aa",
          },
        },
      },
    },
    profiles: {
      // The phone's cards were one step rounder than the desktop's (16 against 12); they still are (12 against 10).
      // The phone's large control was 40, under its medium 44: the scale now climbs (34, 40, 44, 48, 56), so `lg` is never smaller than `md`.
      // The segmented strip (tab, track padding and edge) is as tall as `size.control.md`, as the other medium controls are (X-04, S1-18).
      mobile: {
        radius: {
          card: 12,
        },
        size: {
          control: {
            lg: 48,
            actionSm: 40,
            actionLg: 48,
            // A field's medium height is `size.control.md` here (it was the select recipe's height override; AntFabric's is `size.control.lg`).
            fieldMd: 44,
          },
        },
        segmentedControl: {
          height: 34,
        },
      },
      // The switch's thumb shadow was navy on the web and the desktop.
      web: {
        switch: {
          thumbShadow: "0 1px 2px rgba(0,0,0,.18)",
        },
        // One height per size name across the controls: an action's sm is `size.control.sm` and its lg `size.control.input` (they were the
        // Button recipe's heights; AntFabric's are `xs` and `xl`). The values are those tokens' on each profile.
        size: {
          control: {
            actionSm: 32,
            actionLg: 44,
            fieldMd: 36,
            // An inline text action (the connection banner's Try now) is 24, `size.target.min` (WCAG 2.2 2.5.8): it replaces the connection-banner recipe's height override.
            actionInline: 24,
          },
        },
        segmentedControl: {
          height: 26,
        },
      },
      // The desktop's smallest control was 22px: 24, WCAG 2.2's minimum target (2.5.8), as on the web. (Its small icon button is 24 in the schema since B10.)
      desktop: {
        switch: {
          thumbShadow: "0 1px 2px rgba(0,0,0,.18)",
        },
        size: {
          control: {
            xxs: 24,
            actionSm: 32,
            actionLg: 44,
            fieldMd: 34,
            actionInline: 24,
          },
        },
        segmentedControl: {
          height: 24,
        },
      },
    },
  },
};
