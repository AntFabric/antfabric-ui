import type { VariantSpec } from "../../variants";

/**
 * Tabs: Radix Tabs on the web, the vendored rn-primitives Tabs on the phone. 1.2's `items` array is parts now: a `TabsList` of `TabsTrigger`s (each
 * with its words, an `<Icon>` before them and a `TabsCount` after) over a `TabsContent` per tab. The two roles 1.2 drew with one element each
 * (a strip, a tab) keep their looks; what is new is the `orientation` (a vertical list), the icon, and the content.
 *
 * - `tabs`: the root, a column of the list and its panel (a row for a vertical list).
 * - `tabs-list`: 1.2's `root`: the strip, a row that scrolls sideways with no scrollbar, 16px apart, with a hairline under it (`rule`). A vertical list is a
 *   column that scrolls down, its hairline at the end edge.
 * - `tabs-trigger`: 1.2's `tab`: a 32px semibold caption on faint ink (44pt and body-small on the phone), strong ink when chosen, muted under the pointer
 *   (never for the chosen one). Focus draws its ring INSIDE the tab (audit S2-13: the strip scrolls, and a scroll box clips an outer ring).
 *   `full` makes the tabs share the room left, labels centred.
 * - `tabs-indicator`: the brand bar under the chosen tab (at the end edge of a vertical one), scaled in and faded as the tab is chosen.
 * - `tabs-count`: 1.2's `count`: the quiet bordered chip of how many are in there.
 * - `tabs-icon`: an `<Icon>` child, before the words.
 * - `tabs-content`: the panel a tab opens.
 *
 * The phone has no `data-state`: its chosen look is `tabsPhone`.
 */
export const tabsSpec = {
  slots: {
    tabs: "flex flex-col box-border min-w-0 relative self-stretch",
    "tabs-list": "flex flex-row box-border relative self-stretch gap-4 font-sans overflow-x-auto overflow-y-hidden scrollbar-none mobile:grow-0",
    "tabs-trigger":
      "flex flex-row box-border min-w-0 relative appearance-none border-0 border-transparent bg-transparent m-0 p-0 [font-family:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
      "items-center justify-center shrink-0 whitespace-nowrap gap-1.5 h-control-sm mobile:h-target-min rounded-tag text-size-caption mobile:text-size-body-sm font-semibold text-foreground-faint " +
      "transition-tab data-[state=active]:text-foreground-strong data-[state=inactive]:hover:text-muted-foreground " +
      "focus-visible:outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring disabled:opacity-disabled disabled:cursor-not-allowed",
    "tabs-indicator":
      "absolute rounded-pill bg-primary pointer-events-none scale-x-0 opacity-0 transition-indicator data-[state=active]:scale-x-100 data-[state=active]:opacity-100",
    "tabs-count":
      "flex flex-row mobile:flex-row box-border relative items-center justify-center min-w-4.5 h-4.5 mobile:min-w-5 mobile:h-5 px-1.5 rounded-control border border-border bg-card text-size-caption font-semibold text-foreground-subtle data-[state=active]:text-foreground",
    "tabs-icon": "block shrink-0 size-icon-sm",
    "tabs-content": "block box-border min-w-0 flex-1 focus-visible:outline-none focus-visible:shadow-focus",
  },
  variants: {
    orientation: {
      horizontal: { "tabs-indicator": "left-0 right-0 bottom-0 h-0.5" },
      vertical: {
        tabs: "flex-row",
        "tabs-list": "flex-col overflow-x-hidden overflow-y-auto",
        "tabs-trigger": "justify-start",
        "tabs-indicator": "inset-y-0 end-0 w-0.5 scale-x-100 scale-y-0 data-[state=active]:scale-y-100",
      },
    },
    rule: {
      true: {},
      false: {},
    },
    full: {
      true: { "tabs-trigger": "grow" },
      false: {},
    },
  },
  compoundVariants: [
    { when: { orientation: "horizontal", rule: true }, class: { "tabs-list": "inset-rule-b mobile:border-b mobile:border-b-border" } },
    { when: { orientation: "vertical", rule: true }, class: { "tabs-list": "inset-rule-e" } },
  ],
  defaultVariants: { orientation: "horizontal", rule: true, full: false },
} as const satisfies VariantSpec;

/**
 * The phone's own: its strip scrolls a row (`tabs-list-content`: the gap and the pane gutter, which a ScrollView's content container carries, `full` filling
 * the strip); a tab's chosen ink and count (the phone has no `data-state`), and its pressed ink when it is not. The bar's scale and fade are Animated styles.
 */
export const tabsPhone = {
  slots: { "tabs-list-content": "flex-row items-stretch gap-4 px-gutter-pane", "tabs-trigger": "", "tabs-count": "" },
  variants: {
    active: {
      true: { "tabs-trigger": "text-foreground-strong", "tabs-count": "text-foreground" },
      false: { "tabs-trigger": "mobile:active:text-muted-foreground" },
    },
    full: {
      true: { "tabs-list-content": "grow" },
      false: {},
    },
  },
  defaultVariants: { active: false, full: false },
} as const satisfies VariantSpec;
