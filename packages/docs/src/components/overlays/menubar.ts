import { MENUBAR_MENUS, menubarMenuScene, menubarScene } from "../../samples";
import type { ComponentDocs, Platform } from "../../types";
import { menuRowParts } from "./menu-parts";

/*
 * New in 2.0: a row of menus (File, Edit, View) whose triggers share one set of keys, on Radix Menubar. Web and desktop only: a phone has no menu bar.
 * Its rows are DropdownMenu's. The shell's AppMenuBar draws the macOS menu bar with these Radix parts and its own per-OS look (see its docs).
 */
const web = ["web", "desktop"] as Platform[];

const docs: ComponentDocs = {
  id: "menubar",
  name: "Menubar",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "A row of menus (File, Edit, View) that share one set of keys: ← and → move across the triggers, ↓ and Enter open one, and once one is open the pointer or the arrows move to its neighbour. The rows are DropdownMenu's. Composed from MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem and the rest.",
  props: {},
  parts: {
    root: {
      slot: "menubar",
      element: "div",
      primitive: "radix-ui#Menubar.Root",
      required: true,
      description: "The bar (role menubar): a row of triggers on the card's fill and edge. It holds which menu is open.",
      props: {
        value: { type: "string", default: "", sample: "view", description: "The open menu's value, when the app holds it (with onValueChange); empty is all closed. Left out, the bar holds its own, starting from defaultValue." },
        defaultValue: { type: "string", default: "", description: "Where an uncontrolled bar starts: the value of the menu that is open." },
        onValueChange: { type: "event", args: "value: string", changes: "value", platforms: web, description: "Called with the value of the menu that opened, or \"\" when the open one closed." },
        loop: { type: "boolean", default: true, description: "← at the first menu goes to the last and → at the last to the first. Off, the keys stop at the ends." },
        "aria-label": { type: "string", sample: "Application", description: "The bar's accessible name." },
        children: { type: "node", required: true, sample: menubarScene(), description: "The MenubarMenus, in order." },
        className: { type: "string", description: "Classes over the bar, merged over its own." },
      },
    },
    menu: {
      slot: "menubar-menu",
      element: "Fragment",
      primitive: "radix-ui#Menubar.Menu",
      description: "One menu of the bar: its trigger and its panel. It draws nothing of its own.",
      props: {
        value: { type: "string", sample: "file", description: "What names this menu in the bar's value. Default: its position." },
        children: { type: "node", description: "The MenubarTrigger and the MenubarContent." },
      },
    },
    trigger: {
      slot: "menubar-trigger",
      element: "button",
      primitive: "radix-ui#Menubar.Trigger",
      required: true,
      description: "A menu's name in the bar (role menuitem): it says it opens a menu (aria-haspopup) and whether it is open. Washed under the pointer, the keyboard and while its menu is open.",
      props: {
        children: { type: "node", sample: "File", description: "The menu's name." },
        asChild: { type: "boolean", default: false, description: "Draws the trigger on its one child instead of a button of its own." },
        disabled: { type: "boolean", default: false, description: "Does nothing when pressed, and the keys skip it." },
        className: { type: "string" },
      },
    },
    portal: {
      slot: "menubar-portal",
      element: "Fragment",
      primitive: "radix-ui#Menubar.Portal",
      description: "Moves the panel to the end of the document; drawn in place under AntFabricRoot portal={false}. MenubarContent draws its own.",
      props: { children: { type: "node" }, container: { type: "object" } },
    },
    content: {
      slot: "menubar-content",
      element: "div",
      primitive: "radix-ui#Menubar.Content",
      required: true,
      description: "The panel: the DropdownMenu card, 240 wide unless the app says otherwise, hanging under its trigger and flipped where there is no room. Focus moves in when it opens and back to the trigger when it closes.",
      props: {
        side: { type: "enum", options: ["top", "bottom", "left", "right"], default: "bottom", description: "Which side of the trigger the panel hangs on." },
        align: { type: "enum", options: ["start", "center", "end"], default: "start", description: "Which edge of the trigger the panel lines up with." },
        sideOffset: { type: "number", default: 6, description: "The gap between the trigger and the panel, in px." },
        alignOffset: { type: "number", description: "Moves the panel along its side, in px (Radix's default pulls it 4px back under its trigger)." },
        loop: { type: "boolean", default: true, description: "↑ from the first row goes to the last and ↓ from the last to the first." },
        "aria-label": { type: "string", description: "The panel's accessible name. Default: the trigger's." },
        onOpenAutoFocus: { type: "event", args: "event: Event", description: "Called as focus is about to move into the panel; event.preventDefault() leaves it where it is." },
        children: { type: "node", description: "The rows: items, groups, separators, sub-menus." },
        className: { type: "string", description: "Classes over the panel, merged over its own: a width (w-48)." },
      },
    },
    ...menuRowParts({ id: "menubar", Pascal: "Menubar", radix: "radix-ui#Menubar" }),
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's Menubar (radix-ui#Menubar), drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/menubar.ts): the bar is a <div role=\"menubar\">, each trigger a <button role=\"menuitem\">, each panel a <div role=\"menu\"> in a portal",
      import: "import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from \"@antfabric/ui-react\"",
      notes: [
        "Radix owns the behaviour, with DropdownMenu's keys inside each panel. Between menus: ← and → move across the triggers (and, with a menu open, open the neighbour's), ↓ ↑ Enter and Space open one, and once one is open the pointer moving over another trigger opens that.",
        "A disabled row is skipped by the arrow keys (Radix's choice): say why in its description.",
        "A bar that sits at the top of a window is the app's frame. The shell's AppMenuBar is the picture of the desktop's own native menu bar (a macOS menu bar the app does not draw), drawn with Menubar's behaviour and its own look; a web or Tauri app that draws its own bar composes Menubar.",
      ],
      keyboard: [
        { keys: "← / →", action: "Across the triggers; with a menu open, opens the neighbour's, wrapping at either end" },
        { keys: "↓ / Enter / Space", action: "On a trigger: opens its menu and focuses the first row" },
        { keys: "↑", action: "On a trigger: opens its menu and focuses the last row" },
        { keys: "↑ / ↓ / Home / End / A–Z", action: "Inside a panel: between rows, to the ends, type-ahead" },
        { keys: "Enter / Space", action: "Runs the row and closes" },
        { keys: "Esc", action: "Closes and returns focus to the trigger" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density (32px rows)",
      import: "import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from \"@antfabric/ui-react\"",
      notes: ["Key hints are drawn on the desktop; the web leaves out the ones the browser owns."],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone has no menu bar: a screen's actions are a DropdownMenu behind a button, or a Drawer.",
    },
  },
  a11y: {
    role: "menubar",
    label: "{aria-label}",
    notes: [
      "The bar is role=menubar named by aria-label. Each trigger is a menuitem with aria-haspopup=\"menu\" and aria-expanded; each panel is role=menu named by its trigger. Rows are menuitem; a toggle is menuitemcheckbox and a choice menuitemradio, each with aria-checked.",
      "← and → across the triggers, ↓ to open, Esc to close and return to the trigger, type-ahead inside a panel: all Radix's.",
    ],
  },
  examples: [
    {
      name: "File, Edit and View",
      description: "The application menus of a desktop window; View is open, with toggles and a choice.",
      props: { children: menubarScene(), value: "view", "aria-label": "Application" },
    },
    {
      name: "Edit open",
      props: { children: [menubarMenuScene(MENUBAR_MENUS[0]!.name, "file", []), menubarMenuScene(MENUBAR_MENUS[1]!.name, "edit", MENUBAR_MENUS[1]!.rows)], value: "edit", "aria-label": "Application" },
    },
  ],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "A menu with nothing to offer",
      platforms: ["web", "desktop"],
      handling: "Disable its trigger rather than hiding it: the bar keeps its shape and the keys skip it.",
    },
    {
      title: "A narrow window",
      platforms: ["web", "desktop"],
      handling: "The bar does not wrap or scroll: with more menus than fit, group the last ones under one (a \"More\" menu with sub-menus).",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop"],
      handling: "The triggers run from the reading start, ← and → mirror, and a panel lines up with its trigger's reading start.",
    },
  ],
  related: ["dropdown-menu", "context-menu", "app-menu-bar", "kbd"],
  flows: [],
};

export default docs;
