import { textFieldAtRest } from "../field-scenes";
import type { Scene } from "../types";
import { itemScene } from "../item-scenes";
import { iconButtonScene } from "./actions";

/** The app's quick reactions, in order: the ContextMenuReactions a message's menu draws. */
export const QUICK_REACTIONS: string[] = ["👍️", "❤️", "😂", "🎉", "👀", "✅️"];



/* ---------- Dialog and AlertDialog, as part scenes ---------- */

/** What a 1.2 Dialog said, as the words and choices a 2.0 composition draws: the samples and examples of both dialogs are written in it. */
export interface DialogWords {
  title: string;
  /** A form's line under its title (DialogDescription). */
  subtitle?: string;
  /** What will be lost (AlertDialogDescription). */
  body?: string;
  /** The AlertDialogMedia glyph; "" draws no tile. */
  icon?: string;
  /** danger: the destructive action; primary: the brand fill. */
  tone?: "danger" | "primary";
  confirmLabel: string;
  cancelLabel?: string;
  /** The action spins (its `loading`). */
  loading?: boolean;
  /** An error line above the footer. */
  error?: string;
  /** Fields, between the description and the footer. */
  children?: Scene[];
  /** The phone's keyboard is up (the content's `keyboard`, a stand-in in the catalogue). */
  keyboard?: boolean;
  /** The action's shortcut, a Kbd after its words (the web's `Mod+Enter`; the phone has no Kbd). */
  shortcut?: boolean;
}

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });

/** The confirm 1.2 drew with `kind="confirm"`, as AlertDialog parts: the root's `children`. */
export function alertDialogScene(w: DialogWords): Scene[] {
  const { icon = "trash-2", tone = "danger", cancelLabel = "Cancel" } = w;
  return [
    part("alert-dialog.content", { accessibilityLabel: w.title, ...(w.keyboard ? { keyboard: true } : {}) }, [
      part("alert-dialog.header", {}, [...(icon ? [part("alert-dialog.media", {}, [{ el: "icon", icon }])] : []), part("alert-dialog.title", { children: w.title })]),
      part("alert-dialog.body", {}, [...(w.body ? [part("alert-dialog.description", { children: w.body })] : []), ...(w.children ?? [])]),
      ...(w.error ? [part("alert-dialog.error", { children: w.error })] : []),
      part("alert-dialog.footer", {}, [
        part("alert-dialog.cancel", { children: cancelLabel }),
        part("alert-dialog.action", { variant: tone === "danger" ? "destructive" : tone, children: w.confirmLabel, ...(w.loading ? { loading: true } : {}) }),
      ]),
    ]),
  ];
}

/** The form 1.2 drew with `kind="form"`, as Dialog parts: the root's `children`. The action is the app's Button, its `Mod+Enter` hint a Kbd. */
export function dialogScene(w: DialogWords): Scene[] {
  const { tone = "primary", cancelLabel = "Cancel" } = w;
  return [
    part("dialog.content", { accessibilityLabel: w.title }, [
      part("dialog.header", {}, [part("dialog.title", { children: w.title }), ...(w.subtitle ? [part("dialog.description", { children: w.subtitle })] : [])]),
      part("dialog.body", {}, w.children ?? []),
      ...(w.error ? [part("dialog.error", { children: w.error })] : []),
      part("dialog.footer", {}, [
        part("dialog.close", { asChild: true }, [{ el: "component", use: "button", props: { variant: "secondary", size: "lg", children: cancelLabel } }]),
        { el: "component", use: "button", props: { variant: tone === "danger" ? "destructive" : tone, size: "lg", ...(w.loading ? { loading: true } : {}), children: w.shortcut ? [w.confirmLabel, { el: "component", use: "kbd", props: { keys: "Mod+Enter" } }] : w.confirmLabel } },
      ]),
    ]),
  ];
}

/** The confirm both dialogs' samples ask: a task, deleted with everything on it. */
export const DELETE_TASK: DialogWords = {
  title: "Delete this task?",
  body: "“Ship push opt-in for Android 14” and everything on it (subtasks, comments, attachments) will be removed. This can’t be undone.",
  confirmLabel: "Delete task",
};

/** The form dialog's sample: a channel's topic and description. */
export const EDIT_CHANNEL: DialogWords = {
  title: "Edit channel",
  subtitle: "#release-train · Atlas Mobile",
  confirmLabel: "Save changes",
  children: [
    // Each in a scene box of its own (`style`), as 1.2's `children` scenes were drawn.
    { ...textFieldAtRest({ label: "Topic", value: "4.12 ships Thursday — blockers in thread", helper: "" }), style: {} },
    { ...textFieldAtRest({ label: "Description", value: "Where the mobile release is cut, smoke-tested and shipped. Release captain rotates weekly.", helper: "" }), style: {} },
  ],
};

/* ---------- Popover, as part scenes ---------- */

/** What a popover's panel says and where it hangs from: the samples and examples of Popover are written in it. */
export interface PopoverWords {
  /** The trigger's words (a secondary Button); "" draws no trigger (the panel hangs from an anchor). */
  trigger?: string;
  /** The panel's accessible name. */
  label?: string;
  /** The panel is already a card (a Menu): no second one round it. */
  bare?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** What the panel holds. */
  content: Scene[];
  /** An element the popover does not draw, which the panel hangs from (a message's actions bar). */
  anchor?: Scene[];
}

/** Popover parts: the root's `children`. A trigger (the app's Button) or an anchor, then the panel. */
export function popoverScene(w: PopoverWords): Scene[] {
  const { trigger = "", bare = false, side, align } = w;
  return [
    ...(trigger ? [part("popover.trigger", { asChild: true }, [{ el: "component", use: "button", props: { variant: "secondary", size: "sm", children: trigger } } as Scene])] : []),
    ...(w.anchor ? [part("popover.anchor", {}, w.anchor)] : []),
    part("popover.content", { ...(w.label ? { "aria-label": w.label, accessibilityLabel: w.label } : {}), ...(bare ? { bare: true } : {}), ...(side ? { side } : {}), ...(align ? { align } : {}) }, w.content),
  ];
}

/* ---------- Tooltip, as part scenes ---------- */

/** What a tooltip says and where it hangs from: the samples and examples of Tooltip are written in it. */
export interface TooltipWords {
  /** The bubble's words; also the trigger's accessible name. */
  label: string;
  /** The icon button the bubble belongs to; "" draws the bubble alone. */
  icon?: string;
  side?: "top" | "bottom" | "left" | "right";
  /** Draws the root's shortcut as a key cap after the words (the root's `shortcut` must be set too). */
  shortcut?: boolean;
}

/** Tooltip parts: the root's `children`. The trigger (the app's icon Button) and the bubble. */
export function tooltipScene(w: TooltipWords): Scene[] {
  const { icon = "bell-off", side, shortcut = false } = w;
  return [
    ...(icon ? [part("tooltip.trigger", { asChild: true }, [iconButtonScene({ icon, label: w.label, variant: "soft" })])] : []),
    part("tooltip.content", { ...(side ? { side } : {}) }, [{ el: "text", text: w.label } as Scene, ...(shortcut ? [part("tooltip.shortcut")] : [])]),
  ];
}

/* ---------- HoverCard, as part scenes ---------- */

/** What a person's card says: 1.2's HoverCard was this one card; now it is a composition in the card's content, built here. */
export interface ProfileCardWords {
  name: string;
  src?: string;
  identity?: "ink" | "indigo" | "green" | "ochre" | "red" | "agent";
  /** Job title and team. Empty draws no line. */
  title?: string;
  /** unknown draws no dot and no word. */
  presence?: "active" | "away" | "offline" | "unknown";
  localTime?: string;
  statusEmoji?: string;
  statusText?: string;
  statusUntil?: string;
  /** An AI agent: the sparkle badge, the word Agent, no local time and no profile button. */
  agent?: boolean;
  /** A Guest tag after the name. */
  guest?: boolean;
  /** Your own card: Message reads Open your space. */
  self?: boolean;
  /** A deleted account: Deleted user, no presence, status, time or Message. */
  deleted?: boolean;
  /** up opens the card above its trigger (a row near the bottom of the window). */
  placement?: "down" | "up";
  /** Draws the name button the card hangs from; false draws the card alone. */
  trigger?: boolean;
}

const word = (text: string, style: Record<string, string | number>): Scene => ({ el: "text", text, style });
const view = (style: Record<string, string | number>, children: Scene[]): Scene => ({ el: "view", style, children });

/**
 * The person card 1.2's HoverCard drew, as the parts an app composes: a trigger (a name button) and a HoverCardContent holding an Avatar, the
 * name, the title, the presence line, the status and two Buttons, in the card's own tokens. AntFabric's words (Active, Away, Guest, Message,
 * Open your space) are here, in the docs, not in the kit.
 */
export function profileCardScene(w: ProfileCardWords): Scene[] {
  const { src = "", identity = "indigo", title = "", presence = "active", localTime = "", statusEmoji = "", statusText = "", statusUntil = "", agent = false, guest = false, self = false, deleted = false, placement = "down", trigger = true } = w;
  const shown = deleted ? "Deleted user" : w.name;
  const ink = deleted ? "ink" : identity;
  const hasPresence = agent || presence !== "unknown";
  const status = [statusEmoji, statusText].filter(Boolean).join(" ") + (statusUntil ? ` · ${statusUntil}` : "");
  const presenceWord = agent ? "Agent" : presence === "away" ? "Away" : presence === "offline" ? "Offline" : "Active";
  const hollow = !agent && (presence === "away" || presence === "offline");
  const dot = view(
    { size: "$hoverCard.presenceDotSize", radius: "$radius.circle", bg: hollow ? "transparent" : agent ? "$color.background.brand.default" : "$color.background.presence.active", ...(hollow ? { border: "1.5px solid $color.text.faint" } : {}) },
    [],
  );
  const avatar = (size: string): Scene => ({ el: "component", use: "avatar", props: { decorative: true, name: w.name, src, identity: ink, size, agent } });
  return [
    ...(trigger ? [{ el: "component", use: "hover-card.trigger", props: { asChild: true }, children: [{ el: "component", use: "button", props: { variant: "ghost", size: "sm", children: [avatar("sm"), shown] } } as Scene] } as Scene] : []),
    {
      el: "component",
      use: "hover-card.content",
      props: { side: placement === "up" ? "top" : "bottom", "aria-label": shown },
      children: [
        view({ direction: "row", align: "center", gap: "$hoverCard.headGap" }, [
          { ...avatar("lg"), props: { ...avatar("lg").props, style: { width: 44, height: 44, fontSize: 14, fontWeight: 700 } } },
          view({ grow: 1 }, [
            view({ direction: "row", align: "center", gap: "$space.xs" }, [
              word(shown, { fontSize: "$font.size.body", lineHeight: "$font.lineHeight.body", fontWeight: "$font.weight.bold", color: "$color.text.strong", truncate: 1, shrink: 1 }),
              ...(guest && !deleted
                ? [view({ shrink: 0, justify: "center", height: "$hoverCard.guestHeight", paddingX: "$hoverCard.guestPaddingX", radius: "$radius.tag", bg: "$color.background.tag.neutral" }, [word("Guest", { fontSize: "$font.size.micro", fontWeight: "$font.weight.semibold", color: "$color.text.tag.neutral", lineHeight: 1 })])]
                : []),
            ]),
            ...(title && !deleted ? [word(title, { marginTop: "$border.width.hairline", fontSize: "$font.size.caption", lineHeight: "$font.lineHeight.caption", color: "$color.text.muted", truncate: 1 })] : []),
          ]),
        ]),
        ...(!deleted && (hasPresence || localTime)
          ? [
              view({ direction: "row", align: "center", gap: "$space.xs", marginTop: "$space.smMd", fontSize: "$font.size.caption", lineHeight: "$font.lineHeight.caption", color: "$color.text.subtle" }, [
                ...(hasPresence ? [dot, word(presenceWord, { whiteSpace: "nowrap" })] : []),
                ...(localTime && !agent && presence !== "unknown" ? [word("·", { color: "$color.text.faint" })] : []),
                ...(localTime && !agent ? [word(localTime, { truncate: 1 })] : []),
              ]),
            ]
          : []),
        ...(statusText && !deleted ? [word(status, { marginTop: "$space.smMd", fontSize: "$font.size.body", lineHeight: "$font.lineHeight.body", color: "$color.text.body", truncate: 2 })] : []),
        view({ direction: "row", gap: "$space.sm", marginTop: "$space.md" }, [
          ...(!deleted ? [{ el: "component", use: "button", style: { flex: 1, minWidth: 0 }, props: { variant: "secondary", size: "sm", children: self ? "Open your space" : "Message" } } as Scene] : []),
          ...(!agent ? [{ el: "component", use: "button", style: { flex: 1, minWidth: 0 }, props: { variant: "secondary", size: "sm", children: "View profile" } } as Scene] : []),
        ]),
      ],
    },
  ];
}

/** The colleague the hover card's samples ask about. */
export const COLLEAGUE: ProfileCardWords = {
  name: "Kenji Watanabe",
  title: "Staff Engineer · Platform",
  presence: "active",
  localTime: "4:12 pm local time",
  statusEmoji: "🗓️",
  statusText: "In a meeting",
  statusUntil: "until 4:30 pm",
};

/* ---------- Sheet and Drawer, as part scenes ---------- */

/** What a 1.2 Sheet said, as the parts a 2.0 composition draws: the samples and examples of Sheet are written in it. */
export interface SheetWords {
  title?: string;
  subtitle?: string;
  /** The panel's accessible name when it has no title. */
  label?: string;
  /** The edge it slides in from. */
  side?: "top" | "right" | "bottom" | "left";
  /** A class over the panel (`w-71`: a narrower navigation drawer). */
  className?: string;
  /** The ✕ in the header; false draws no ✕. */
  showClose?: boolean;
  dismissible?: boolean;
  /** Between the header and the footer. */
  body: Scene[];
  /** The actions under the body. */
  footer?: Scene[];
}

/** Sheet parts: the root's `children`. */
export function sheetScene(w: SheetWords): Scene[] {
  const { side, showClose = true, dismissible = true } = w;
  const name = w.title || w.label;
  return [
    part(
      "sheet.content",
      { ...(side ? { side } : {}), ...(name ? { "aria-label": name, accessibilityLabel: name } : {}), ...(w.className ? { className: w.className } : {}), ...(showClose ? {} : { showCloseButton: false }), ...(dismissible ? {} : { dismissible: false }) },
      [
        ...(w.title || showClose
          ? [part("sheet.header", {}, [...(w.title ? [part("sheet.title", { children: w.title })] : []), ...(w.subtitle ? [part("sheet.description", { children: w.subtitle })] : [])])]
          : []),
        part("sheet.body", {}, w.body),
        ...(w.footer ? [part("sheet.footer", {}, w.footer)] : []),
      ],
    ),
  ];
}

/** What a 1.2 BottomSheet said, as the parts a 2.0 composition draws: the samples and examples of Drawer are written in it. */
export interface DrawerWords {
  /** Empty draws no header: the handle and the content only. */
  title?: string;
  /** A line under the title row. */
  description?: string;
  largeTitle?: boolean;
  tall?: boolean;
  /** What the drawer holds. */
  body: Scene[];
  /** A full-width action pinned at the foot (Add 2 people). */
  primaryLabel?: string;
  keyboard?: boolean;
  dragging?: boolean;
  dismissible?: boolean;
}

/** Drawer parts: the root's `children`. */
export function drawerScene(w: DrawerWords): Scene[] {
  const { largeTitle = false, tall = false, keyboard = false, dragging = false, dismissible = true } = w;
  return [
    part(
      "drawer.content",
      { ...(w.title ? { accessibilityLabel: w.title, "aria-label": w.title } : {}), ...(largeTitle ? { largeTitle } : {}), ...(tall ? { tall } : {}), ...(keyboard ? { keyboard } : {}), ...(dragging ? { dragging } : {}), ...(dismissible ? {} : { dismissible: false }) },
      [
        ...(w.title ? [part("drawer.header", {}, [part("drawer.title", { children: w.title })])] : []),
        ...(w.description ? [part("drawer.description", { children: w.description })] : []),
        part("drawer.body", {}, w.body),
        ...(w.primaryLabel ? [part("drawer.footer", {}, [{ el: "component", use: "button", props: { size: "lg", className: "self-stretch w-full", children: w.primaryLabel } } as Scene])] : []),
      ],
    ),
  ];
}

/** The Drawer's sample body: Add people, a search field and a checklist. */
export const PICKER_BODY: Scene[] = [
  {
    // The kit's own search field, so the sample's field draws focus like any other (it was a bare input).
    el: "component",
    use: "search-field",
    props: { placeholder: "Search people" },
  },
  {
    el: "text",
    text: "Not in #release-train yet",
    style: {
      fontSize: "$font.size.caption",
      fontWeight: "$font.weight.semibold",
      color: "$color.text.faint",
      paddingY: "$space.xs",
    },
  },
  itemScene({
      leading: "avatar",
      avatar: {
        name: "Amara Okafor",
        identity: "green",
      },
      title: "Amara Okafor",
      subtitle: "Product Designer",
      role: "checkbox",
      selected: true,
    }, { style: {
      paddingX: 0,
    } }),
  itemScene({
      leading: "avatar",
      avatar: {
        name: "Diego Fernández",
        identity: "ochre",
      },
      title: "Diego Fernández",
      subtitle: "Android Engineer",
      role: "checkbox",
      selected: true,
    }, { style: {
      paddingX: 0,
    } }),
  itemScene({
      leading: "avatar",
      avatar: {
        name: "Mei Lin",
        identity: "red",
      },
      title: "Mei Lin",
      subtitle: "QA Lead",
      role: "checkbox",
      selected: false,
    }, { style: {
      paddingX: 0,
    } }),
];

/**
 * What a 1.2 BottomSheet took as props, as the Drawer root's props: its `children` are the composition (`drawerScene`). `title` left out is
 * the picker's "Add people", `children` left out its body (a string is body text); `closed` is the drawer put away (`open: false`).
 */
export function drawerProps(p: { title?: string; description?: string; largeTitle?: boolean; tall?: boolean; keyboard?: boolean; dragging?: boolean; closed?: boolean; dismissible?: boolean; primaryLabel?: string; children?: Scene[] | string }) {
  const body: Scene[] = typeof p.children === "string" ? [{ el: "text", text: p.children } as Scene] : (p.children ?? PICKER_BODY);
  return {
    ...(p.closed ? { open: false } : {}),
    children: drawerScene({ title: p.title ?? "Add people", description: p.description, largeTitle: p.largeTitle, tall: p.tall, keyboard: p.keyboard, dragging: p.dragging, dismissible: p.dismissible, primaryLabel: p.primaryLabel, body }),
  };
}

/* ---------- DropdownMenu, as part scenes ---------- */

/**
 * A row as 1.2's Menu `items` took it: the samples and examples of DropdownMenu are written in this shape and built into parts by
 * `dropdownMenuScene`. An entry is a row by default; `separator` and `label` draw the hairline and a group's heading.
 */
export interface MenuRow {
  type?: "separator" | "label" | "radio";
  /** A one-of-many group (`type: "radio"`): the chosen row's value and the rows, as [value, words]. `label` is the group's heading. */
  radio?: { value: string; options: [string, string][] };
  label?: string;
  icon?: string;
  /** The row's second line (DropdownMenuItemDescription). */
  sublabel?: string;
  /** A trailing number or word (DropdownMenuShortcut). */
  count?: string | number;
  /** `Mod+F`: a key hint after the words, on web and desktop. */
  shortcut?: string;
  /** What the web draws instead of `shortcut` when the browser owns it; "" draws nothing there. */
  webShortcut?: string;
  /** true or false makes it a toggle (DropdownMenuCheckboxItem); left out, an ordinary row. */
  checked?: boolean;
  tone?: "danger";
  disabled?: boolean;
  /** A person's avatar before the words (an item's children). */
  avatar?: { identity: string };
  /** The row opens more: its rows. */
  submenu?: MenuRow[];
}

export interface DropdownMenuWords {
  /** The panel's accessible name. */
  label?: string;
  /** A width in px (a multiple of 4: the scale's class); the default panel is 240. */
  width?: number;
  rows: MenuRow[];
  /** The ⋮ the menu hangs from (an icon Button, drawn pressed while the menu is open); left out, the panel alone. */
  trigger?: { label: string; icon?: string };
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
}

/** The menu whose parts a builder below draws: DropdownMenu, ContextMenu and Menubar share their rows, so one builder serves all three. */
let menuUse = "dropdown-menu";

const dm = (name: string, props: Record<string, unknown> = {}, children?: Scene[], platforms?: Scene["platforms"]): Scene => ({
  el: "component",
  use: `${menuUse}.${name}`,
  props,
  ...(children ? { children } : {}),
  ...(platforms ? { platforms } : {}),
});

/** "Files, None" · "Mute channel, No badges unless someone @mentions you": what a row's accessible name was, joined. */
const spoken = (r: MenuRow) => `${r.label ?? ""}${r.count != null ? `, ${r.count}` : ""}${r.sublabel ? `, ${r.sublabel}` : ""}`;

/** One row, as the part an app writes. */
function menuRow(r: MenuRow): Scene {
  if (r.type === "separator") return dm("separator");
  if (r.type === "label") return dm("label", { children: r.label });
  if (r.type === "radio" && r.radio) {
    return dm("radioGroup", { value: r.radio.value }, [
      ...(r.label ? [dm("label", { children: r.label })] : []),
      ...r.radio.options.map(([value, words]) => dm("radioItem", { value, children: [words] })),
    ]);
  }
  const words: unknown[] = [
    ...(r.avatar ? [{ el: "component", use: "avatar", props: { name: r.label, size: "sm", identity: r.avatar.identity } } as Scene] : []),
    ...(r.icon ? [{ el: "icon", icon: r.icon } as Scene] : []),
    r.label,
    ...(r.sublabel ? [dm("itemDescription", { children: r.sublabel })] : []),
    ...(r.count != null ? [dm("shortcut", { children: String(r.count) })] : []),
    // The web draws `webShortcut` where the browser owns the shortcut ("" draws nothing); the desktop draws the shortcut itself; the phone has no keys.
    ...(r.shortcut && r.webShortcut !== ""
      ? [dm("shortcut", {}, [{ el: "component", use: "kbd", props: { keys: r.shortcut, variant: "bare", className: "ms-2" } } as Scene], ["web", "desktop"])]
      : r.shortcut
        ? [dm("shortcut", {}, [{ el: "component", use: "kbd", props: { keys: r.shortcut, variant: "bare", className: "ms-2" } } as Scene], ["desktop"])]
        : []),
  ];
  const name = spoken(r);
  const common = { children: words, ...(r.disabled ? { disabled: true } : {}), ...(name !== r.label ? { "aria-label": name, accessibilityLabel: name } : {}) };
  if (r.submenu) return dm("sub", { open: true }, [dm("subTrigger", common), dm("subContent", {}, menuRows(r.submenu))]);
  if (typeof r.checked === "boolean") return dm("checkboxItem", { ...common, checked: r.checked });
  return dm("item", { ...common, ...(r.tone === "danger" ? { variant: "destructive" } : {}) });
}

/** A label's rows, grouped: each heading and the rows under it, up to the next separator or heading, are one DropdownMenuGroup. */
function menuRows(rows: MenuRow[]): Scene[] {
  const out: Scene[] = [];
  let group: Scene[] | null = null;
  const close = () => {
    if (group) out.push(dm("group", {}, group));
    group = null;
  };
  for (const r of rows) {
    if (r.type === "label") {
      close();
      group = [menuRow(r)];
    } else if (r.type === "separator") {
      close();
      out.push(menuRow(r));
    } else (group ?? out).push(menuRow(r));
  }
  close();
  return out;
}

/** DropdownMenu parts: the root's `children`. The ⋮ (the app's icon Button), then the panel with its rows. */
export function dropdownMenuScene(w: DropdownMenuWords): Scene[] {
  return [
    ...(w.trigger ? [dm("trigger", { asChild: true }, [iconButtonScene({ icon: w.trigger.icon ?? "ellipsis-vertical", label: w.trigger.label, active: true })])] : []),
    dm(
      "content",
      { ...(w.label ? { "aria-label": w.label, accessibilityLabel: w.label } : {}), ...(w.side ? { side: w.side } : {}), ...(w.align ? { align: w.align } : {}), ...(w.width ? { className: `w-${w.width / 4}` } : {}) },
      menuRows(w.rows),
    ),
  ];
}

/** The channel header's ⋮ menu, which the sample and the first example draw. */
export const CHANNEL_MENU_ROWS: MenuRow[] = [
  { label: "Search in channel", icon: "search", shortcut: "Mod+F", webShortcut: "" },
  { label: "Notifications", icon: "bell", count: "Mentions" },
  { label: "Mute channel", icon: "bell-off", sublabel: "No badges unless someone @mentions you" },
  { type: "separator" },
  { label: "Pinned messages", icon: "pin", count: 3 },
  { label: "Files", icon: "folder", count: "None", disabled: true },
  { label: "Copy link", icon: "link" },
  { type: "separator" },
  { label: "Leave channel", icon: "log-out", tone: "danger" },
];

/** The channel menu, open in place: the root's `children` for the sample and for any frame that shows it. */
export const channelMenu = (over: Partial<DropdownMenuWords> = {}): Scene[] => dropdownMenuScene({ label: "Actions for #release-train", rows: CHANNEL_MENU_ROWS, ...over });


/** The rows of a ContextMenu or a Menubar menu, as the parts an app writes (`use` names the menu whose parts they are). */
export function menuRowsScene(use: "context-menu" | "menubar", rows: MenuRow[]): Scene[] {
  menuUse = use;
  try {
    return menuRows(rows);
  } finally {
    menuUse = "dropdown-menu";
  }
}

/** A message the pointer is on, drawn as the ContextMenu's target (1.2's `showTarget`). */
export interface ContextMenuWords {
  /** The panel's accessible name. */
  label?: string;
  /** The message the right-click landed on, as the target's children. */
  target?: { author: string; identity: string; time: string; body: string };
  /** The quick reactions, in order, and which are the person's own. */
  reactions?: { emojis: string[]; picked?: string[] };
  rows: MenuRow[];
  /** The + was pressed: this (an EmojiPicker's scene) takes the place of the rows, under the reactions, as 1.2's phone panel did. */
  picker?: Scene[];
  /** How far along the target the panel sits, in px (where the pointer was). */
  alignOffset?: number;
  title?: string;
}

/** ContextMenu parts: the root's `children`. The target the right-click lands on, then the panel: reactions over the rows. */
export function contextMenuScene(w: ContextMenuWords): Scene[] {
  menuUse = "context-menu";
  try {
    const reactions: Scene[] = w.reactions
      ? [
          dm("reactions", {}, [
            ...w.reactions.emojis.map((emoji) => dm("reaction", { emoji, ...(w.reactions!.picked?.includes(emoji) ? { picked: true } : {}) })),
            dm("reactionMore"),
          ]),
          dm("separator"),
        ]
      : [];
    return [
      // The target is the message on web and desktop; on the phone its words (the trigger is a pressable, which holds no other).
      ...(w.target
        ? [
            dm("trigger", {}, [{ el: "component", use: "message", props: { ...w.target } } as Scene], ["web", "desktop"]),
            dm(
              "trigger",
              {},
              [
                {
                  el: "view",
                  style: { gap: "$space.3xs", padding: "$space.md" },
                  children: [
                    { el: "text", text: w.target.author, style: { fontSize: "$font.size.bodySm", fontWeight: "$font.weight.bold", color: "$color.text.strong" } } as Scene,
                    { el: "text", text: w.target.body, style: { fontSize: "$font.size.body", color: "$color.text.body" } } as Scene,
                  ],
                } as Scene,
              ],
              ["mobile"],
            ),
          ]
        : []),
      dm(
        "content",
        { ...(w.label ? { "aria-label": w.label, accessibilityLabel: w.label } : {}), ...(w.title ? { title: w.title } : {}), ...(w.alignOffset ? { alignOffset: w.alignOffset } : {}) },
        [...reactions, ...(w.picker ?? menuRows(w.rows))],
      ),
    ];
  } finally {
    menuUse = "dropdown-menu";
  }
}

/** The message actions AntFabric's ContextMenu shows (1.2's sample): reply, copy, forward, pin, and delete last. */
export const MESSAGE_ACTION_ROWS: MenuRow[] = [
  { label: "Reply in thread", icon: "message-square-reply" },
  { label: "Copy text", icon: "copy" },
  { label: "Forward", icon: "arrow-up-right" },
  { label: "Edit message", icon: "pencil" },
  { label: "Pin to channel", icon: "pin" },
  { type: "separator" },
  { label: "Delete message", icon: "trash-2", tone: "danger" },
];

/** A message and the ContextMenu a right-click on it opens: the root's `children` for the sample. */
export const messageActionsMenu = (over: Partial<ContextMenuWords> = {}): Scene[] =>
  contextMenuScene({
    label: "Message actions",
    target: { author: "Kenji Watanabe", identity: "indigo", time: "2:14 PM", body: "Release train is cut: 4.12.0 is on staging. Smoke tests start at 3." },
    reactions: { emojis: QUICK_REACTIONS, picked: ["👍️"] },
    rows: MESSAGE_ACTION_ROWS,
    ...over,
  });

/** One menu of a Menubar: its trigger and panel, as the parts an app writes. */
export function menubarMenuScene(name: string, value: string, rows: MenuRow[], open = false): Scene {
  menuUse = "menubar";
  try {
    return dm("menu", { value }, [dm("trigger", { children: name }), dm("content", { ...(open ? {} : {}), "aria-label": name }, menuRows(rows))]);
  } finally {
    menuUse = "dropdown-menu";
  }
}

/** The menus an app's Menubar holds (File, Edit, View). */
export const MENUBAR_MENUS: { name: string; value: string; rows: MenuRow[] }[] = [
  {
    name: "File",
    value: "file",
    rows: [
      { label: "New channel", icon: "hash", shortcut: "Mod+N" },
      { label: "New message", icon: "square-pen", shortcut: "Mod+Shift+N" },
      { type: "separator" },
      { label: "Close window", shortcut: "Mod+W" },
    ],
  },
  {
    name: "Edit",
    value: "edit",
    rows: [
      { label: "Undo", shortcut: "Mod+Z" },
      { label: "Redo", shortcut: "Mod+Shift+Z" },
      { type: "separator" },
      { label: "Find", icon: "search", submenu: [{ label: "Find in channel", shortcut: "Mod+F" }, { label: "Find in all channels", shortcut: "Mod+Shift+F" }] },
      { label: "Clear draft", sublabel: "Removes what you have typed here" },
    ],
  },
  {
    name: "View",
    value: "view",
    rows: [
      { type: "label", label: "Show" },
      { label: "Sidebar", checked: true },
      { label: "Pinned messages", checked: false },
      { type: "radio", label: "Density", radio: { value: "comfortable", options: [["compact", "Compact"], ["comfortable", "Comfortable"]] } },
    ],
  },
];

/** A Menubar's `children`: the app's menus, in order. */
export const menubarScene = (): Scene[] => MENUBAR_MENUS.map((m) => menubarMenuScene(m.name, m.value, m.rows));

/* ---------- Command, as part scenes ---------- */

/** A result row as 1.2's CommandPalette took it: the samples and examples of Command are written in this shape and built into parts by `commandScene`. */
export interface CommandRow {
  key: string;
  label: string;
  /** What Enter will do, drawn at the end: Message, Channel, Open. */
  hint?: string;
  icon?: string;
  /** Draws the label's face before the words instead of `icon`. */
  avatar?: { identity: string; presence?: string; agent?: boolean };
  /** A status, inline after the label. */
  status?: string;
  /** A key hint at the end, written once (`Mod+N`). */
  shortcut?: string;
  /** What the web draws instead when the browser owns the shortcut. */
  webShortcut?: string;
}

export interface CommandGroupWords {
  label: string;
  rows: CommandRow[];
}

export interface CommandWords {
  placeholder?: string;
  /** The field's text, when the picture shows a query. */
  value?: string;
  /** The result groups in order; "separator" is a hairline between two of them. */
  groups: (CommandGroupWords | "separator")[];
  /** The line under the results while the search is still running. */
  loading?: string;
  /** Says nothing matched, in this sentence. */
  empty?: string;
  /** The key hints along the foot (Esc closes, Enter opens...). */
  footer?: boolean;
  /** What Enter asks when nothing matches, in the footer's right end. */
  askHint?: string;
}

const cm = (name: string, props: Record<string, unknown> = {}, children?: Scene[], platforms?: Scene["platforms"]): Scene => ({
  el: "component",
  use: `command.${name}`,
  props,
  ...(children ? { children } : {}),
  ...(platforms ? { platforms } : {}),
});

function commandRow(r: CommandRow): Scene {
  const words: unknown[] = [
    ...(r.avatar ? [{ el: "component", use: "avatar", props: { name: r.label, size: "md", identity: r.avatar.identity, presence: r.avatar.presence ?? "none", agent: r.avatar.agent ?? false, className: "size-7.5 text-size-micro" } } as Scene] : r.icon ? [{ el: "icon", icon: r.icon } as Scene] : []),
    r.label,
    ...(r.status ? [cm("itemStatus", { children: r.status })] : []),
    ...(r.shortcut && r.webShortcut !== ""
      ? [cm("shortcut", {}, [{ el: "component", use: "kbd", props: { keys: r.webShortcut ?? r.shortcut, variant: "bare" } } as Scene])]
      : []),
    ...(r.hint ? [cm("shortcut", { children: r.hint })] : []),
  ];
  return cm("item", { value: r.key, children: words });
}

/** Command parts: the root's `children`. The field, then the list with its groups, a loading line and an empty state, then the foot's hints. */
export function commandScene(w: CommandWords): Scene[] {
  const hint = (keys: string[], word: string): Scene => ({
    el: "view",
    style: { direction: "row", align: "center", gap: "$space.2xs" },
    children: [...keys.map((k) => ({ el: "component", use: "kbd", props: { keys: k } }) as Scene), { el: "text", text: word, style: { fontSize: "$font.size.micro", color: "$color.text.faint", marginLeft: "$space.3xs" } } as Scene],
  });
  return [
    cm("input", { placeholder: w.placeholder, ...(w.value ? { value: w.value } : {}) }),
    cm("list", {}, [
      ...w.groups.map((g) => (g === "separator" ? cm("separator") : cm("group", { heading: g.label }, g.rows.map(commandRow)))),
      ...(w.loading ? [cm("loading", { children: w.loading })] : []),
      ...(w.empty !== undefined ? [cm("empty", { children: w.empty })] : []),
    ]),
    ...(w.footer
      ? [
          cm("footer", {}, [
            hint(["↑", "↓"], "to move"),
            hint(["Enter"], "to open"),
            hint(["Esc"], "to close"),
            ...(w.askHint ? [{ el: "view", style: { direction: "row", align: "center", gap: "$space.2xs", marginLeft: "auto" }, children: [{ el: "icon", icon: "sparkles" } as Scene, { el: "text", text: w.askHint, style: { fontSize: "$font.size.micro", color: "$color.text.faint" } } as Scene] } as Scene] : []),
          ]),
        ]
      : []),
  ];
}

/** AntFabric's palette results: recent picks first, then people, channels, projects, meetings and actions. */
export const COMMAND_GROUPS: CommandGroupWords[] = [
  {
    label: "Recent",
    rows: [
      { key: "channel:release-train", icon: "hash", label: "release-train", hint: "Channel" },
      { key: "person:kenji-watanabe", avatar: { identity: "indigo", presence: "active" }, label: "Kenji Watanabe", status: "🚆 Release captain this week", hint: "Message" },
      { key: "project:atlas-mobile", icon: "folder-kanban", label: "Atlas Mobile", hint: "Project" },
    ],
  },
  {
    label: "People",
    rows: [
      { key: "person:amara-okafor", avatar: { identity: "green", presence: "away" }, label: "Amara Okafor", hint: "Message" },
      { key: "person:priya-raman-you", avatar: { identity: "red", presence: "active" }, label: "Priya Raman (you)", hint: "Your space" },
      { key: "person:fabric", avatar: { identity: "agent", agent: true }, label: "Fabric", hint: "Assistant" },
    ],
  },
  {
    label: "Channels",
    rows: [
      { key: "channel:platform-eng", icon: "hash", label: "platform-eng", hint: "Channel" },
      { key: "channel:design-crit", icon: "lock", label: "design-crit", hint: "Private channel" },
    ],
  },
  { label: "Meetings", rows: [{ key: "meeting:release-go-no-go", icon: "calendar", label: "Release go/no-go", hint: "Meeting · Thu 10:00" }] },
  {
    label: "Actions",
    rows: [
      { key: "action:new-message", icon: "square-pen", label: "New message", shortcut: "Mod+N", webShortcut: "Mod+Alt+N" },
      { key: "action:keyboard-shortcuts", icon: "keyboard", label: "Keyboard shortcuts", shortcut: "Mod+/" },
    ],
  },
];

/** The palette's filters under the field are the app's own: AntFabric's kinds of result. */
export const COMMAND_SAMPLE = (over: Partial<CommandWords> = {}): Scene[] =>
  commandScene({ placeholder: "Search people, channels, projects, or DM someone…", groups: COMMAND_GROUPS, footer: true, ...over });
