import type { PartDocs, Platform } from "../../types";

/**
 * The row parts ContextMenu and Menubar share with DropdownMenu (docs v2): the same group, label, item, description, shortcut, check and radio rows,
 * sub-menus and separator, one set of words. `id` is the component's id (`context-menu`), `Pascal` its export prefix (`ContextMenu`) and `radix` the
 * Radix part they stand on (`radix-ui#ContextMenu`), so only the names move.
 */
const web = ["web", "desktop"] as Platform[];
const phone = ["mobile"] as Platform[];

export function menuRowParts({ id, Pascal, radix }: { id: string; Pascal: string; radix: string }): Record<string, PartDocs> {
  return {
    group: {
      slot: `${id}-group`,
      element: "div",
      primitive: `${radix}.Group`,
      description: "A group of rows under one heading.",
      props: { children: { type: "node", description: `A ${Pascal}Label, then the group's rows.` }, className: { type: "string" } },
    },
    label: {
      slot: `${id}-label`,
      element: "div",
      primitive: `${radix}.Label`,
      description: "A group's heading: small, bold and faint. Not a row: the keys skip it.",
      props: {
        children: { type: "node", description: "The heading." },
        inset: { type: "boolean", default: false, description: "Lines the heading up with rows that have an icon." },
        className: { type: "string" },
      },
    },
    item: {
      slot: `${id}-item`,
      element: "div",
      primitive: `${radix}.Item`,
      required: true,
      description: `A row: its icon or avatar, its words (one line, truncated), a second line (${Pascal}ItemDescription) and a trailing count or key hint (${Pascal}Shortcut). Choosing it runs onSelect and closes the menu. 32px tall on web and desktop, 44pt on the phone.`,
      props: {
        variant: { type: "enum", options: ["default", "destructive"], default: "default", description: "destructive is danger-coloured text over a danger wash: Delete, Leave. Never a pill." },
        inset: { type: "boolean", default: false, description: "Lines the words up with rows that have an icon." },
        disabled: { type: "boolean", default: false, description: "Faded; the keys and type-ahead skip it and a press does nothing. Say why in its description: an option that vanishes teaches nothing." },
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "The row was chosen: a press, Enter or Space. event.preventDefault() keeps the menu open." },
        onPress: { type: "event", platforms: phone, description: "The row was pressed; the menu closes." },
        textValue: { type: "string", platforms: web, description: "The text type-ahead matches, when the words are not plain text. Default: the row's words." },
        title: { type: "string", platforms: web, description: "The row's tooltip. Default: its words, so a truncated label can still be read." },
        "aria-label": { type: "string", platforms: web, description: "The row's accessible name when it is more than its words." },
        accessibilityLabel: { type: "string", platforms: phone, description: "The row's accessible name when it is more than its words." },
        children: { type: "node", sample: ["Copy link"], description: `In order: an <Icon> or an <Avatar>, the words, a ${Pascal}ItemDescription, a ${Pascal}Shortcut.` },
        className: { type: "string" },
      },
    },
    itemDescription: {
      slot: `${id}-item-description`,
      element: "span",
      description: "A row's second line, muted, under its words: what the row will do, or why it is disabled.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    checkboxItem: {
      slot: `${id}-checkbox-item`,
      element: "div",
      primitive: `${radix}.CheckboxItem`,
      description: "A toggle row (role menuitemcheckbox): the words and a trailing check, a box that fills with the brand while the row is on. The state is the app's: pass checked and onCheckedChange.",
      props: {
        checked: { type: "boolean", default: false, description: "On or off." },
        onCheckedChange: { type: "event", args: "checked: boolean", changes: "checked", description: "The row was chosen: called with the value it moves to." },
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "Called when the row is chosen. event.preventDefault() keeps the menu open." },
        onPress: { type: "event", platforms: phone },
        textValue: { type: "string", platforms: web },
        "aria-label": { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", description: "In order: an <Icon>, the words, a description, a shortcut. The check trails them." },
        className: { type: "string" },
      },
    },
    radioGroup: {
      slot: `${id}-radio-group`,
      element: "div",
      primitive: `${radix}.RadioGroup`,
      description: "A one-of-many group: its rows are radio items and the one whose value matches is on.",
      props: {
        value: { type: "string", description: "The chosen row's value." },
        onValueChange: { type: "event", args: "value: string", changes: "value", description: "The chosen row's value." },
        children: { type: "node", description: `A ${Pascal}Label, then the ${Pascal}RadioItems.` },
        className: { type: "string" },
      },
    },
    radioItem: {
      slot: `${id}-radio-item`,
      element: "div",
      primitive: `${radix}.RadioItem`,
      description: `A row of a ${Pascal}RadioGroup (role menuitemradio): the words and a trailing check that is filled while it is the chosen one.`,
      props: {
        value: { type: "string", required: true, sample: "newest", description: "What choosing the row sets the group's value to." },
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        onSelect: { type: "event", args: "event: Event", platforms: web },
        onPress: { type: "event", platforms: phone },
        textValue: { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", sample: ["Newest first"] },
        className: { type: "string" },
      },
    },
    separator: {
      slot: `${id}-separator`,
      element: "div",
      primitive: `${radix}.Separator`,
      description: "The hairline between two groups.",
      props: { className: { type: "string" } },
    },
    shortcut: {
      slot: `${id}-shortcut`,
      element: "span",
      description: "What trails a row's words, muted, on the same line: a count (3), a word (Mentions), or a <Kbd variant=\"bare\"> key hint. It is for eyes: a row that owns a shortcut sets aria-keyshortcuts itself. The phone has no key hints.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    sub: {
      slot: `${id}-sub`,
      element: "Fragment",
      primitive: `${radix}.Sub`,
      description: "A sub-menu: a row that opens another panel beside it (under it on the phone).",
      props: {
        open: { type: "boolean", default: false, description: "Open, when the app holds it." },
        defaultOpen: { type: "boolean", default: false },
        onOpenChange: { type: "event", args: "open: boolean", changes: "open", description: "→ and Enter on the trigger, ← and Esc inside, the pointer resting on it." },
        children: { type: "node", description: `The ${Pascal}SubTrigger and the ${Pascal}SubContent.` },
      },
    },
    subTrigger: {
      slot: `${id}-sub-trigger`,
      element: "div",
      primitive: `${radix}.SubTrigger`,
      description: "The row that opens a sub-menu: its words and a chevron. → and Enter open it, ← closes it.",
      props: {
        inset: { type: "boolean", default: false },
        disabled: { type: "boolean", default: false },
        textValue: { type: "string", platforms: web },
        accessibilityLabel: { type: "string", platforms: phone },
        children: { type: "node", description: "In order: an <Icon>, the words. The chevron trails them." },
        className: { type: "string" },
      },
    },
    subContent: {
      slot: `${id}-sub-content`,
      element: "div",
      primitive: `${radix}.SubContent`,
      description: "The sub-menu's panel: the same card, as wide as its rows.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
  };
}
