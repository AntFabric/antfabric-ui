import { contextMenuScene, messageActionsMenu, QUICK_REACTIONS } from "../../samples";
import type { ComponentDocs, Platform } from "../../types";
import { menuRowParts } from "./menu-parts";

/*
 * Both kits draw ContextMenu from its parts (docs schema v2), 1.2's ContextMenu taken apart: the reaction strip and the rows were props
 * (`quickReactions`, `picked`, `items`, `showTarget`, `author`, `time`, `body`), they are now ContextMenuReactions, ContextMenuReaction and the rows
 * DropdownMenu has. The target a right-click lands on is the app's own element, inside ContextMenuTrigger.
 */
const web = ["web", "desktop"] as Platform[];
const phone = ["mobile"] as Platform[];

const docs: ComponentDocs = {
  id: "context-menu",
  name: "ContextMenu",
  category: "overlays",
  level: "molecule",
  status: "beta",
  kind: "primitive",
  description:
    "What you can do to the thing under the pointer or finger. A right-click on web and desktop opens the panel at the pointer; a long-press on a phone opens it as a sheet at the foot of the screen. The rows are DropdownMenu's (icon, words, a second line, a key hint, toggles, a one-of-many choice, sub-menus), with a strip of quick reactions on top when the thing is a message. Composed from ContextMenuTrigger, ContextMenuContent, ContextMenuItem and the rest.",
  props: {},
  parts: {
    root: {
      slot: "context-menu",
      element: "Fragment",
      primitive: "radix-ui#ContextMenu.Root",
      required: true,
      description: "Holds whether the menu is open; on the web it draws nothing of its own. On the phone it is the view the trigger and, with no overlay host, the sheet sit in.",
      props: {
        open: {
          type: "boolean",
          default: false,
          sample: true,
          description: "Open, when the app holds it (with onOpenChange). Left out, a right-click, a long-press or the context-menu key opens the menu at the pointer. Given, the menu hangs from its trigger and a right-click does not open it: a picture, a tour, or a menu key the app handles itself.",
        },
        defaultOpen: { type: "boolean", default: false, description: "Where a menu that hangs from its trigger starts." },
        onOpenChange: { type: "event", args: "open: boolean", changes: "open", description: "Every open and close: the pointer, a choice, Esc, a press outside, the phone's backdrop and Android's back (1.2's onClose)." },
        modal: { type: "boolean", default: true, description: "While it is open the rest of the page is out of reach: no presses, hidden from a screen reader. A catalogue's pictures are never modal. On the phone a menu is always modal to a screen reader." },
        children: { type: "node", required: true, sample: messageActionsMenu(), description: "The ContextMenuTrigger and the ContextMenuContent." },
      },
    },
    trigger: {
      slot: "context-menu-trigger",
      element: "span",
      primitive: "radix-ui#ContextMenu.Trigger",
      description: "The area a right-click lands on (a long-press on a touch screen, or the context-menu key with focus inside it): a message row, a file, a canvas. With asChild it is drawn on its one child. Disabled, the browser's own menu opens instead.",
      props: {
        asChild: { type: "boolean", default: false, description: "Draws the trigger on its one child instead of an element of its own." },
        disabled: { type: "boolean", default: false },
        children: { type: "node" },
        className: { type: "string" },
        onLongPress: { type: "event", platforms: phone, description: "The long-press that opens the sheet." },
      },
    },
    portal: {
      slot: "context-menu-portal",
      element: "Fragment",
      primitive: "radix-ui#ContextMenu.Portal",
      description: "Moves the panel to the end of the document, out of any overflow; drawn in place under AntFabricRoot portal={false} (a catalogue, a server render). ContextMenuContent draws its own.",
      props: { children: { type: "node" }, container: { type: "object", description: "Where the portal mounts (default: the document's body)." } },
    },
    content: {
      slot: "context-menu-content",
      element: "div",
      primitive: "radix-ui#ContextMenu.Content",
      required: true,
      description: "The panel: the card, 248 wide unless the app says otherwise (className=\"w-48\"), at the pointer, popping in. It is flipped where there is no room and scrolls inside the room there is. On the phone it is a sheet at the foot of the screen with a grabber, an optional title and the rows out to its edges. Focus moves in when it opens and back to the trigger when it closes.",
      props: {
        side: { type: "enum", options: ["top", "bottom", "left", "right"], platforms: web, description: "Which side of the pointer the panel is on (a menu that hangs from its trigger: of the trigger). Default: right of the pointer, below a trigger. Where that side has no room and the other has more, it flips." },
        align: { type: "enum", options: ["start", "center", "end"], default: "start", platforms: web, description: "Which edge of the pointer or trigger the panel lines up with along that side." },
        sideOffset: { type: "number", platforms: web, description: "The gap between the pointer (or trigger) and the panel, in px. Default 2 at the pointer, 6 from a trigger." },
        alignOffset: { type: "number", default: 0, platforms: web, description: "Moves the panel along its side, in px: a menu under a wide target sits where the pointer was." },
        loop: { type: "boolean", default: true, platforms: web, description: "↑ from the first row goes to the last and ↓ from the last to the first. Off, the keys stop at the ends." },
        "aria-label": { type: "string", platforms: web, description: "The panel's accessible name. Default: the actions string (\"Actions\")." },
        title: { type: "string", platforms: phone, description: "The sheet's title, and its accessible name. Empty draws none." },
        accessibilityLabel: { type: "string", platforms: phone, description: "The sheet's accessible name when it has no title. Default: the actions string." },
        onOpenAutoFocus: { type: "event", args: "event: Event", platforms: web, description: "Called as focus is about to move into the panel when it opens. event.preventDefault() leaves focus where it is." },
        children: { type: "node", description: "The reactions, rows, groups, separators and sub-menus." },
        className: { type: "string", description: "Classes over the panel, merged over its own: a width (w-48; the default is w-62)." },
      },
    },
    ...menuRowParts({ id: "context-menu", Pascal: "ContextMenu", radix: "radix-ui#ContextMenu" }),
    reactions: {
      slot: "context-menu-reactions",
      element: "div",
      description: "The quick reactions above the rows (1.2's reaction row): a group (role group, named \"Quick reactions\") that spreads its buttons across the panel. ← and → move across them; ↑ from the first row goes into it and ↓ from it to the first row.",
      props: { children: { type: "node", description: "The ContextMenuReactions, then a ContextMenuReactionMore." }, className: { type: "string" } },
    },
    reaction: {
      slot: "context-menu-reaction",
      element: "div",
      primitive: "radix-ui#ContextMenu.CheckboxItem",
      description: "One quick reaction: a 32px button (44pt on the phone) that reads as a menu item (role menuitemcheckbox). It is filled while it is the person's own, and says so (\"Remove your 👍️\"); choosing it adds or takes back the reaction and closes the menu. It grows a little under the pointer.",
      props: {
        emoji: { type: "string", required: true, sample: "👍️", description: "The emoji the button draws and names." },
        picked: { type: "boolean", default: false, description: "The reaction is the person's own." },
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "The button was chosen: add or take back the reaction (1.2's onReact). event.preventDefault() keeps the menu open." },
        onPress: { type: "event", platforms: phone, description: "The button was pressed; the sheet closes." },
        disabled: { type: "boolean", default: false },
        className: { type: "string" },
      },
    },
    reactionMore: {
      slot: "context-menu-reaction-more",
      element: "div",
      primitive: "radix-ui#ContextMenu.Item",
      description: "The + after the quick reactions: it asks the app for more. onSelect (onPress on the phone) is where the app opens an EmojiPicker (a Popover around one on the web, the picker's own bottom sheet or the panel in this sheet on the phone) and reacts through its onEmojiSelect.",
      props: {
        onSelect: { type: "event", args: "event: Event", platforms: web, description: "The + was chosen: open the app's emoji picker. event.preventDefault() keeps the menu open." },
        onPress: { type: "event", platforms: phone, description: "The + was pressed; the sheet closes." },
        disabled: { type: "boolean", default: false },
        className: { type: "string" },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's ContextMenu (radix-ui#ContextMenu), drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/context-menu.ts): the panel is a <div role=\"menu\"> in a portal, opened at the pointer by a right-click, a long-press or the context-menu key (Shift+F10), placed by Radix's popper, flipped and kept inside the window. A menu the app holds open (open or defaultOpen) hangs from its trigger and is drawn by Radix's DropdownMenu core, the same menu with an anchor",
      import: "import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from \"@antfabric/ui-react\"",
      notes: [
        "Radix owns the behaviour: ↑ ↓ Home End and type-ahead between rows, → into a sub-menu and ← out, Enter and Space choose, Esc closes and stops there, Tab closes, and focus goes back to the trigger.",
        "A disabled row is skipped by the arrow keys (Radix's choice). 1.2 kept it reachable so a screen reader could hear why: say why in the row's description, which is read with its words.",
        "1.2's reaction strip is ContextMenuReactions with a ContextMenuReaction each and a ContextMenuReactionMore: they are menu items (the arrows reach them, ← and → move across them), and choosing one closes the menu, as 1.2's did.",
        "1.2's items array is the rows as parts (see DropdownMenu): an entry is a ContextMenuItem, { checked } a ContextMenuCheckboxItem, { tone: 'danger' } variant=\"destructive\", { type: 'separator' } a ContextMenuSeparator. onReact is each reaction's onSelect; onClose is onOpenChange.",
        "The target (1.2's showTarget, author, time, body) is the app's own element inside ContextMenuTrigger: a message row, a file card.",
        "On the server, and in the catalogue's pictures, the panel is drawn in place (AntFabricRoot portal={false}); in an app it moves into the portal.",
      ],
      keyboard: [
        { keys: "Shift+F10 / the context-menu key", action: "On the trigger: opens the menu at the trigger" },
        { keys: "↑ / ↓", action: "Moves between rows, wrapping at either end; disabled rows are skipped" },
        { keys: "← / →", action: "Across the reactions; → opens a sub-menu and ← closes it" },
        { keys: "Home / End", action: "First / last row" },
        { keys: "A–Z", action: "Type-ahead to the next row starting with that letter" },
        { keys: "Enter / Space", action: "Runs the row and closes; preventDefault in onSelect keeps it open" },
        { keys: "Esc", action: "Closes and returns focus to the trigger" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as web at desktop density (32px rows)",
      import: "import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from \"@antfabric/ui-react\"",
      notes: ["Key hints are drawn on the desktop; the web leaves out the ones the browser owns."],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives ContextMenu (rn-primitives#context-menu): the root is a view round the trigger; a long-press on the trigger opens a bottom sheet drawn into the overlay host (ThemeProvider portalHost) over a scrim; Android's back and a press on the scrim close it. With no host it is drawn in place under its trigger (the catalogue, the check)",
      import: "import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from \"@antfabric/ui-react-native\"",
      notes: [
        "A sheet, not a dropdown: a grabber, an optional title, the reactions and the rows out to the sheet's edges, 44pt rows. 1.2's built-in emoji panel (eight emoji and a search field) is gone: the + calls onPress and the app opens its own picker, as on the web.",
        "A hosted sheet opens from a long-press on its trigger, not from open alone. The scrim is a button named Close, so a screen reader can put the sheet away; the trigger's \"long press\" accessibility action opens it.",
        "Rows are pressed (onPress), and a press closes the sheet. There are no key hints on the phone.",
      ],
      gestures: [
        { gesture: "Long-press the target", action: "Opens the sheet" },
        { gesture: "Tap a row or a reaction", action: "Runs it and closes the sheet" },
        { gesture: "Tap the scrim or the grabber", action: "Closes without running anything" },
        { gesture: "Android back", action: "Closes the sheet" },
      ],
    },
  },
  a11y: {
    role: "menu",
    label: "{aria-label || \"Actions\"}",
    notes: [
      "The panel is role=menu named by aria-label (default \"Actions\"). Rows are menuitem; a toggle is menuitemcheckbox and a choice menuitemradio, each with aria-checked. The quick reactions are menuitemcheckbox rows in a group named \"Quick reactions\", each named \"React with 👍️\" (\"Remove your 👍️\" when it is the person's own).",
      "A right-click is not the only way in: Shift+F10 and the context-menu key open it from the keyboard, and the phone's trigger has a \"long press\" accessibility action.",
      "Web: ↑ ↓ Home End and type-ahead move between rows, → and ← open and close a sub-menu, Esc closes (and stops there), and focus returns to the trigger.",
      "Phone: the sheet is modal to the screen reader; a press on the scrim, the screen reader's escape gesture and Android's back close it.",
    ],
  },
  examples: [
    {
      name: "Message actions",
      description: "A right-click on a message: the quick reactions over the rows, a destructive row last. 👍️ is the person's own.",
      props: { children: messageActionsMenu() },
    },
    {
      name: "Rows only",
      description: "No reactions: a file's menu.",
      props: {
        children: contextMenuScene({
          label: "File actions",
          rows: [
            { label: "Open", icon: "folder-open" },
            { label: "Rename", icon: "pencil" },
            { label: "Copy link", icon: "link" },
            { type: "separator" },
            { label: "Delete", icon: "trash-2", tone: "danger" },
          ],
        }),
      },
    },
    {
      name: "Toggles, a choice and a sub-menu",
      description: "A canvas's menu: checked rows are toggles, one group is a one-of-many choice, and a row opens more with its key hint at the end.",
      props: {
        children: contextMenuScene({
          label: "Canvas actions",
          rows: [
            { type: "label", label: "Show" },
            { label: "Grid", checked: true, shortcut: "Mod+'" },
            { label: "Rulers", checked: false },
            { type: "separator" },
            { type: "radio", label: "Zoom", radio: { value: "fit", options: [["fit", "Fit to window"], ["full", "100%"]] } },
            { type: "separator" },
            { label: "Export as", icon: "download", submenu: [{ label: "PNG" }, { label: "PDF" }] },
          ],
        }),
      },
    },
    {
      name: "Opened over a message with its sheet title",
      description: "The phone's sheet carries a title; the web's panel does not.",
      props: {
        children: contextMenuScene({
          label: "Message actions",
          title: "Message",
          reactions: { emojis: QUICK_REACTIONS, picked: ["👍️"] },
          rows: [
            { label: "Reply in thread", icon: "message-square-reply" },
            { label: "Copy text", icon: "copy" },
          ],
        }),
      },
      platforms: phone,
    },
    {
      name: "More reactions (the + opened an EmojiPicker)",
      description: "The + was pressed: the sheet shows an EmojiPicker, under the quick reactions, where the rows were (1.2's phone panel, now its own component). On the web the app opens a Popover holding an EmojiPicker from the + instead.",
      props: {
        children: contextMenuScene({
          label: "Message actions",
          title: "Message",
          reactions: { emojis: QUICK_REACTIONS, picked: ["👍️"] },
          rows: [],
          picker: [
            {
              el: "view",
              style: { paddingHorizontal: "$space.gutter.pane" },
              children: [{ el: "component", use: "emoji-picker", props: { recent: ["👍️", "🎉", "👀"], children: [{ el: "component", use: "emoji-picker.search", props: {} }, { el: "component", use: "emoji-picker.list", props: {} }, { el: "component", use: "emoji-picker.empty", props: {} }] } }],
            },
          ],
        }),
      },
      platforms: phone,
    },
  ],
  states: ["hover", "pressed", "focus"],
  edgeCases: [
    {
      title: "The pointer is near the window's edge",
      platforms: ["web", "desktop"],
      handling: "Radix measures the space beside the pointer against the panel and flips it to the other side, keeping it inside the window; a long menu scrolls inside the room there is.",
    },
    {
      title: "A row that has nothing behind it",
      platforms: ["web", "desktop", "mobile"],
      handling: "Disabled, not hidden, and it says why in its description: a delete past the 12-hour window is a disabled Delete reading \"Messages can only be deleted within 12 hours of sending.\" Rows are gated by what the server allows (abilitiesFor).",
      example: {
        name: "Explains itself",
        props: {
          children: contextMenuScene({
            label: "Message actions",
            rows: [
              { label: "Reply in thread", icon: "message-square-reply" },
              { type: "separator" },
              { label: "Delete message", icon: "trash-2", tone: "danger", disabled: true, sublabel: "Messages can only be deleted within 12 hours of sending." },
            ],
          }),
        },
      },
    },
    {
      title: "The + (more reactions)",
      platforms: ["web", "desktop", "mobile"],
      handling: "ContextMenuReactionMore calls onSelect (onPress on the phone) and closes the menu; the app opens an EmojiPicker (a Popover holding one on the web; on the phone the panel in place of the rows, or its own sheet) and reacts through onEmojiSelect.",
    },
    {
      title: "A touch screen on a laptop",
      platforms: ["web", "desktop"],
      handling: "A long-press opens the menu as a right-click does. With pointer: coarse rows grow to 40px and the panel to the phone's 6px padding, so a finger can hit them.",
    },
    {
      title: "Right-to-left languages",
      platforms: ["web", "desktop", "mobile"],
      handling: "The panel opens on the pointer's reading side; icons lead and counts, key hints and checks trail on the mirrored side. ← and → across the reactions mirror, and a sub-menu's chevron mirrors.",
    },
  ],
  related: ["dropdown-menu", "message", "kbd", "dialog", "emoji-picker"],
  flows: [],
};

export default docs;
