import { navigationMenuScene, PRODUCT_MENU } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "navigation-menu",
  name: "NavigationMenu",
  category: "navigation",
  level: "organism",
  status: "draft",
  description: "The top-level navigation of a product: a row of links and of triggers that each open a panel of links. AntFabric's areas (Chat, Projects, Meetings, Inbox) are the sample: Chat and Projects open a panel of what is inside them, Meetings and Inbox go straight there. The panels open in one viewport that takes the size of the open panel and slides from one to the next, or each as its own card under its trigger. Web and desktop only: a phone's navigation is its tab bar and its stack.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "navigation-menu",
      element: "nav",
      primitive: "radix-ui#NavigationMenu.Root",
      required: true,
      description: "The navigation landmark. It holds which entry is open and, unless viewport is off, draws the NavigationMenuViewport the panels open in.",
      props: {
        children: {
          type: "node",
          sample: navigationMenuScene(PRODUCT_MENU),
          description: "The NavigationMenuList, and a NavigationMenuIndicator inside it if it has one.",
        },
        value: {
          type: "string",
          description: "The open entry's value. Empty, none is open. Left out, the menu holds its own (start it with defaultValue).",
        },
        defaultValue: {
          type: "string",
          description: "The starting open entry of a menu that holds its own.",
        },
        viewport: {
          type: "boolean",
          default: true,
          description: "The panels open in one shared viewport: a card that takes the size of the open panel and slides between panels. Off, each panel is its own card under its trigger (and is drawn in place, which is how the catalogue shows an open one).",
        },
        delayDuration: {
          type: "number",
          default: 200,
          description: "How long a pointer rests on a trigger before its panel opens, in ms.",
        },
        skipDelayDuration: {
          type: "number",
          default: 300,
          description: "After one panel opened, how long the next opens at once, in ms.",
        },
        orientation: {
          type: "enum",
          options: ["horizontal", "vertical"],
          default: "horizontal",
          description: "horizontal: the arrow keys are left and right. vertical: up and down.",
        },
        onValueChange: {
          type: "event",
          args: "value: string",
          changes: "value",
          description: "Called with the value of the entry opened, or an empty string when the panel closes: by the pointer, a press, the arrow keys and Esc.",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over its own.",
        },
      },
    },
    list: {
      slot: "navigation-menu-list",
      element: "ul",
      primitive: "radix-ui#NavigationMenu.List",
      required: true,
      description: "The row of entries. It is one Tab stop; the arrow keys move between its entries and Home and End go to its ends.",
      props: {
        children: { type: "node", description: "The NavigationMenuItems." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
    item: {
      slot: "navigation-menu-item",
      element: "li",
      primitive: "radix-ui#NavigationMenu.Item",
      description: "One entry of the row: a NavigationMenuLink, or a NavigationMenuTrigger with its NavigationMenuContent.",
      props: {
        children: { type: "node" },
        value: { type: "string", sample: "chat", description: "This entry's key: what the menu's value is while its panel is open. Left out, the menu names it." },
        className: { type: "string", description: "Classes over the entry, merged over its own." },
      },
    },
    trigger: {
      slot: "navigation-menu-trigger",
      element: "button",
      primitive: "radix-ui#NavigationMenu.Trigger",
      description: "An entry that opens a panel (aria-expanded): a 36px button on the accent wash while its panel is open, with a chevron after its words (slot navigation-menu-trigger-icon) that turns over. A press, Enter or Space toggles the panel; ArrowDown opens it and moves into it.",
      props: {
        children: { type: "node", sample: "Chat", description: "The entry's words." },
        disabled: { type: "boolean", default: false, description: "Dimmed and not openable." },
        className: { type: "string", description: "Classes over the trigger, merged over its own." },
      },
    },
    content: {
      slot: "navigation-menu-content",
      element: "div",
      primitive: "radix-ui#NavigationMenu.Content",
      description: "A panel of links, a column. In the viewport it is the card's content; without one it is its own card under its trigger.",
      props: {
        children: { type: "node", description: "The panel's NavigationMenuLinks." },
        forceMount: { type: "boolean", description: "Keeps the panel drawn (hidden) while it is closed." },
        className: { type: "string", description: "Classes over the panel, merged over its own." },
      },
    },
    link: {
      slot: "navigation-menu-link",
      element: "a",
      primitive: "radix-ui#NavigationMenu.Link",
      required: true,
      description: "A link: an entry of the row, or a row of a panel. A first string child is its title (slot navigation-menu-link-title) and a second its description (slot navigation-menu-link-description). The page you are on is active.",
      props: {
        children: { type: "node", sample: "Channels", description: "The link's title, and under it its description." },
        href: { type: "string", sample: "/chat/channels", description: "Where it goes." },
        active: { type: "boolean", default: false, description: "This is the page you are on (aria-current=\"page\"): drawn on the accent wash." },
        asChild: { type: "boolean", default: false, description: "Draws the link's look on its one child, the router's Link." },
        onSelect: { type: "event", args: "event: Event", platforms: ["web", "desktop"], description: "Called when the link is chosen, by a press or Enter; preventDefault keeps the menu open." },
        className: { type: "string", description: "Classes over the link, merged over its own." },
      },
    },
    indicator: {
      slot: "navigation-menu-indicator",
      element: "div",
      primitive: "radix-ui#NavigationMenu.Indicator",
      description: "The arrow between the card and the open trigger; it slides to whichever trigger is open. Put it inside the NavigationMenuList.",
      props: {
        className: { type: "string", description: "Classes over the indicator, merged over its own." },
      },
    },
    viewport: {
      slot: "navigation-menu-viewport",
      element: "div",
      primitive: "radix-ui#NavigationMenu.Viewport",
      description: "Where the open panel is drawn: a card that takes the size of the panel in it (Radix's viewport variables) and hangs under the row. The root draws one unless viewport is off.",
      props: {
        className: { type: "string", description: "Classes over the viewport, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix NavigationMenu: a <nav> of a <ul> of <li>, <button> triggers (aria-expanded, aria-controls) and <a> links; Tailwind classes over the shared spec (packages/core/src/variants/navigation/navigation-menu.ts); the open panel is drawn in the viewport, or in place when viewport is off",
      import: "import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport } from \"@antfabric/ui-react\"",
      notes: [
        "New in 2.0, so it reads only roles the other components do: a Button's control height and radius, a menu row's accent wash, the popover's card (surface, edge, corner and shadow) and the focus ring.",
        "Links go through the router: NavigationMenuLink asChild over its Link keeps ⌘-click and middle-click for a new tab. The page you are on passes active.",
        "The panels open on a pointer resting on a trigger (after delayDuration), on a press, and from the keyboard. Moving from one trigger to the next while a panel is open swaps panels at once (skipDelayDuration) and the viewport slides and resizes.",
        "The catalogue draws an open panel with viewport off, in place: Radix draws the viewport's contents only once it has measured the viewport in the browser.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Enters the row on one entry and leaves it for the page; the entries are not each a Tab stop",
        },
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves to the previous / next entry of the row (in right-to-left, the other way round); ArrowUp / ArrowDown when vertical",
        },
        {
          keys: "Home / End",
          action: "Moves to the first / last entry",
        },
        {
          keys: "Enter / Space / ArrowDown",
          action: "On a trigger, opens its panel; ArrowDown also moves to its first link",
        },
        {
          keys: "Escape",
          action: "Closes the open panel and gives focus back to its trigger",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same Radix NavigationMenu as the web, at desktop density",
      import: "import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport } from \"@antfabric/ui-react\"",
      notes: [
        "Nothing else in the desktop app draws top-level navigation across a row yet (the nav rail is a column); use this where the product's areas run along a header, in a settings window or the web top bar.",
      ],
      keyboard: [
        {
          keys: "ArrowLeft / ArrowRight",
          action: "Moves to the previous / next entry of the row",
        },
        {
          keys: "Enter / Space / ArrowDown",
          action: "On a trigger, opens its panel",
        },
        {
          keys: "Escape",
          action: "Closes the open panel",
        },
      ],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone's top-level navigation is the TabBar and the screen stack, and a panel of links under a header is a Sheet or a pushed screen.",
    },
  },
  a11y: {
    role: "navigation",
    notes: [
      "The root is a navigation landmark; the row is a list of list items, so a screen reader announces the structure.",
      "A trigger is a button with aria-expanded and aria-controls naming its panel. The chevron is decorative.",
      "The page you are on is aria-current=\"page\" and drawn on the accent wash: colour is never the only cue, since the wash sits under the title's ink.",
      "Esc closes the open panel and returns focus to its trigger; the panel is reachable by keyboard (ArrowDown on its trigger) and by Tab from it.",
    ],
  },
  examples: [
    {
      name: "Product areas",
      description: "Chat and Projects open a panel of links; Meetings and Inbox are links. The panels open in the shared viewport.",
      platforms: ["web", "desktop"],
      width: 560,
    },
    {
      name: "Open panel",
      description: "Chat open, drawn in place under its trigger (viewport off): each link's title over its description.",
      props: {
        viewport: false,
        value: "chat",
        children: navigationMenuScene(PRODUCT_MENU),
      },
      platforms: ["web", "desktop"],
      width: 560,
    },
    {
      name: "Open in the viewport",
      description: "Chat open with the shared viewport: the card that takes the size of the open panel. (Radix draws the panel into it once mounted in the browser.)",
      props: {
        value: "chat",
      },
      platforms: ["web", "desktop"],
      width: 560,
    },
    {
      name: "A link for the page you are on",
      props: {
        children: navigationMenuScene(PRODUCT_MENU, "inbox"),
      },
      platforms: ["web", "desktop"],
      width: 560,
    },
  ],
  edgeCases: [
    {
      title: "More entries than room",
      platforms: ["web", "desktop"],
      handling: "The row never wraps: an entry that does not fit would change the header's height and move everything under it. A product with more areas than a header holds groups them under one trigger (More) or moves them to the nav rail; this component does not truncate or scroll.",
    },
    {
      title: "A panel taller than the window",
      platforms: ["web", "desktop"],
      handling: "A panel is a short list of links, not a page: past a dozen links it belongs in its own screen. The viewport is not scrollable, so the panel's height is the viewport's.",
    },
    {
      title: "A pointer that leaves and returns",
      platforms: ["web", "desktop"],
      handling: "Moving off a trigger toward its panel keeps it open (the pointer's path across the gap is tolerated); moving off both closes it after a short delay. Moving to a neighbouring trigger swaps panels at once and slides the viewport.",
    },
    {
      title: "Keyboard only and screen readers",
      platforms: ["web", "desktop"],
      handling: "One Tab stop for the row, arrows between entries, ArrowDown from a trigger into its panel, Esc back to the trigger. Opening a panel moves focus nowhere on its own for a pointer, so a pointer never traps a screen reader's cursor.",
    },
  ],
  related: ["tabs", "breadcrumb", "nav-rail", "web-top-bar", "popover"],
};

export default docs;
