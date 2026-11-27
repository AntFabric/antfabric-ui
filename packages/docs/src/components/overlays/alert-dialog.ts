import { alertDialogScene, DELETE_TASK } from "../../samples";
import type { ComponentDocs } from "../../types";

const LONG_BODY =
  "Fabric stops reading new messages in #platform-eng and will no longer answer when someone mentions it here. Summaries it already posted stay in the channel and keep their links. Scheduled digests for this channel — the Monday standup recap and the Thursday release-readiness check — are cancelled; anyone who subscribed to them is told by Fabric in a direct message. Tasks Fabric created from this channel keep their owners and due dates, but Fabric will no longer chase them here. Meeting notes from calls started in this channel stay in Meetings. You can add Fabric back at any time from the channel's details, and it will pick up from new messages only — it does not re-read what was said while it was away. Other channels are not affected.";

const docs: ComponentDocs = {
  id: "alert-dialog",
  name: "Alert dialog",
  category: "overlays",
  level: "organism",
  status: "beta",
  description:
    "A question about something already chosen (delete, log out, disconnect), which must be answered with one of its buttons: a 440 card that names what will be lost, a glyph tile, Cancel and the action. 1.2's Dialog kind=\"confirm\". The app confirms first: an action whose onClick returns a promise spins until it settles, and only a done one closes the dialog.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "alert-dialog",
      element: "Fragment",
      primitive: "radix-ui#Dialog.Root",
      required: true,
      description: "Holds whether the dialog is open; always modal. Built on Radix's Dialog with Radix AlertDialog's behaviour (role alertdialog, Cancel focused on open, no closing from the page around it), so a picture drawn in place under autoFocus={false} can be drawn non-modal, which Radix's AlertDialog never is.",
      props: {
        open: {
          type: "boolean",
          sample: true,
          description: "Open, when the app holds it (with onOpenChange). Left out, the dialog holds its own, starting from defaultOpen.",
        },
        defaultOpen: { type: "boolean", default: false, description: "Where an uncontrolled dialog starts." },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close: the trigger, Cancel, the action once it is done, Esc and a press on the scrim.",
        },
        children: {
          type: "node",
          required: true,
          sample: alertDialogScene(DELETE_TASK),
          description: "The AlertDialogTrigger and the AlertDialogContent.",
        },
      },
    },
    trigger: {
      slot: "alert-dialog-trigger",
      element: "button",
      primitive: "radix-ui#Dialog.Trigger",
      description: "The control that opens the dialog; focus comes back to it when the dialog closes. With asChild it is drawn on its one child (a Button).",
      props: { asChild: { type: "boolean", default: false }, children: { type: "node" }, className: { type: "string" }, onPress: { type: "event", platforms: ["mobile"] } },
    },
    portal: {
      slot: "alert-dialog-portal",
      element: "Fragment",
      primitive: "radix-ui#Dialog.Portal",
      description: "Moves the overlay to the end of the document; drawn in place under AntFabricRoot portal={false}. AlertDialogContent draws its own.",
      props: { children: { type: "node" }, container: { type: "object", description: "Where the portal mounts (default: the document's body)." } },
    },
    overlay: {
      slot: "alert-dialog-overlay",
      element: "div",
      primitive: "radix-ui#Dialog.Overlay",
      description: "The 3px-blurred scrim, which centres the card. AlertDialogContent draws its own; a theme restyles it through [data-slot=\"alert-dialog-overlay\"]. A press on it closes the dialog only when the primary button goes down and comes up on it.",
      props: { children: { type: "node" }, className: { type: "string" }, style: { type: "object" } },
    },
    content: {
      slot: "alert-dialog-content",
      element: "div",
      primitive: "radix-ui#Dialog.Content",
      required: true,
      description: "The card (w-dialog-sm, 440), role alertdialog, on its scrim in the portal. Cancel takes focus when it opens, so a reflexive Enter never confirms; Tab stays inside; focus goes back where it was when it closes.",
      props: {
        dismissible: { type: "boolean", default: true, description: "Esc and a press on the scrim close it (the phone: the handle, Android's back, the screen reader's escape). Off for a step that must be answered with one of its buttons." },
        accessibilityLabel: { type: "string", platforms: ["mobile"], description: "The sheet's accessible name; left out, its title's words." },
        keyboard: { type: "boolean", default: false, platforms: ["mobile"], description: "The on-screen keyboard is up: the sheet sits on it (the catalogue draws a stand-in)." },
        children: { type: "node", description: "The header, the body, an error and the footer." },
        className: { type: "string", description: "Classes over the card, merged over its own." },
        style: { type: "object" },
      },
    },
    header: {
      slot: "alert-dialog-header",
      element: "div",
      description: "The media tile and the title, stacked; it adds no space of its own.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    media: {
      slot: "alert-dialog-media",
      element: "div",
      description:
        "The glyph tile above the title (1.2's icon): 42, the brand's soft wash, the brand's ink, an <Icon> child (trash-2 for a delete, log-out, unlink, list-x). Named as the standard names the picture beside an item's words (EmptyMedia, ItemMedia). Decorative, hidden from assistive tech; leave it out for no tile.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    title: {
      slot: "alert-dialog-title",
      element: "h2",
      primitive: "radix-ui#Dialog.Title",
      required: true,
      description: "The question, up to two lines: the dialog's accessible name.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    body: {
      slot: "alert-dialog-body",
      element: "div",
      description: "Between the title and the buttons; it scrolls past 280, so the title and the buttons never leave the window.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    description: {
      slot: "alert-dialog-description",
      element: "p",
      primitive: "radix-ui#Dialog.Description",
      description: "What will be lost, in specific words. A prominent destructive button with vague copy is how people delete things they meant to keep.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    error: {
      slot: "alert-dialog-error",
      element: "div",
      description: "Why the last attempt failed, above the footer (1.2's error): the dialog stays open and the action retries. Said aloud when it appears or changes, through the page's announcer.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    footer: {
      slot: "alert-dialog-footer",
      element: "div",
      description: "Cancel and the action, at the end, each at least 112 wide.",
      props: { children: { type: "node" }, className: { type: "string" } },
    },
    cancel: {
      slot: "alert-dialog-cancel",
      element: "button",
      primitive: "radix-ui#Dialog.Close",
      description: "The safe answer, a secondary Button: closes the dialog (onOpenChange(false)) and stays live while the action is in flight. Esc and the scrim only close too; Cancel is its own button.",
      props: {
        children: { type: "node", description: "Cancel, Keep editing." },
        size: { type: "enum", options: ["sm", "md", "lg"], default: "lg" },
        className: { type: "string" },
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "Before the dialog closes; preventDefault keeps it open." },
        onPress: { type: "event", platforms: ["mobile"], description: "Then the sheet closes." },
      },
    },
    action: {
      slot: "alert-dialog-action",
      element: "button",
      primitive: "radix-ui#Dialog.Close",
      description:
        "The answer the dialog asks for, a Button. The app confirms first: return nothing from onClick and the dialog closes; return false and it stays open; return a promise and the button spins (aria-busy, announced) until it settles, then the dialog closes unless it resolved to false or was refused, when it is ready to retry. Nothing latches (MISSING_COMPONENTS §4 item 1).",
      props: {
        children: { type: "node", description: "A verb plus the object, never OK or Yes." },
        variant: {
          type: "enum",
          options: ["primary", "secondary", "ghost", "soft", "ink", "destructive"],
          default: "primary",
          description: "destructive for anything that destroys; primary (the brand fill) for one that ends or disconnects but destroys nothing: Log out, Disconnect Gmail.",
        },
        size: { type: "enum", options: ["sm", "md", "lg"], default: "lg" },
        loading: { type: "boolean", default: false, description: "The request is in flight: the button spins and cannot be pressed again. Cancel, Esc and the scrim still close, so the app can abandon it." },
        className: { type: "string" },
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "The press: nothing closes, false stays, a promise spins until it settles." },
        onPress: { type: "event", platforms: ["mobile"], description: "The tap, with the same answers as onClick." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's Dialog (radix-ui#Dialog) with role alertdialog, drawn with Tailwind classes from the shared spec (packages/core/src/variants/overlays/alert-dialog.ts) on a 3px-blurred scrim; it pops in over a fading scrim (animate-af-pop, animate-af-fade). Cancel takes focus on open, Tab wraps inside, Esc and a press on the scrim close it, and focus goes back where it was",
      import: "import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle, AlertDialogBody, AlertDialogDescription, AlertDialogError, AlertDialogFooter, AlertDialogCancel, AlertDialogAction, Icon } from \"@antfabric/ui-react\"",
      notes: [
        "The card is 440 (w-dialog-sm): 24 / 20 / 20 padding, 20px corners, a 42px glyph tile, a display-font title, the body at 13px, and the two buttons right-aligned.",
        "The action is solid danger-coloured for anything whose glyph is a bin; Log out, Disconnect and Remove from your list stay on the brand fill because they destroy nothing.",
        "Nothing opens over an alert dialog; it may open over a form Dialog (Discard changes over Edit channel), and the two stack.",
      ],
      keyboard: [
        { keys: "Tab / Shift+Tab", action: "Moves inside the dialog only, wrapping at both ends" },
        { keys: "Esc", action: "Closes the topmost dialog (not while it must be answered)" },
        { keys: "Enter", action: "Activates the focused button: Cancel, when the dialog opens" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same parts as the web at desktop density",
      import: "import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from \"@antfabric/ui-react\"",
      notes: ["Escape runs through the app's Escape ladder: a popover menu first, then the confirm, then the form under it — one layer per press."],
      keyboard: [{ keys: "Esc", action: "Closes the innermost layer only" }],
    },
    mobile: {
      status: "ready",
      base: "A bottom sheet on the vendored rn-primitives Dialog (its state; no View of its own): <Enter motion=\"slide-up\"> (role alertdialog, accessibilityViewIsModal) over a fading scrim, the handle, the title row with its close button, the buttons stacked full width (the action first, Cancel under it). In the vendored PortalHost under ThemeProvider portalHost, full screen with a backdrop; in place otherwise",
      import: "import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogBody, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from \"@antfabric/ui-react-native\"",
      notes: [
        "No glyph tile on the phone (AlertDialogMedia draws nothing): the title carries the question.",
        "The action first and Cancel under it, both 56pt and full width, where the thumb rests after reading.",
        "Android's back, the handle, the backdrop and the screen reader's escape gesture close it while it may be dismissed; an error that arrives is announced.",
      ],
      gestures: [
        { gesture: "Tap the action", action: "Answers; closes once the app's request is done" },
        { gesture: "Tap Cancel, the ×, the backdrop or the handle", action: "Closes" },
        { gesture: "Android back", action: "Closes (dismisses the keyboard first if it is up)" },
      ],
    },
  },
  a11y: {
    role: "alertdialog",
    label: "{AlertDialogTitle}",
    notes: [
      "Labelled by its AlertDialogTitle and described by its AlertDialogDescription, so a screen reader reads the question and what will be lost before the buttons.",
      "Cancel takes focus when it opens, unless the tree is under autoFocus={false}: a reflexive Enter never confirms. Tab and Shift+Tab wrap inside; Esc closes the top dialog only; when it closes, focus goes back to the control that had it, else its trigger, if still on the page.",
      "Modal: the rest of the page is inert and hidden from assistive tech, and its scroll is locked, while it is open.",
      "The media tile is decorative and hidden from assistive tech. A busy action sets aria-busy and is announced once; an error is said when it appears.",
    ],
  },
  examples: [
    { name: "Destructive confirm" },
    {
      name: "Delete a message",
      props: { children: alertDialogScene({ title: "Delete this message?", body: "This also deletes its 3 replies, including replies from other people. This cannot be undone.", confirmLabel: "Delete" }) },
    },
    {
      name: "Non-destructive confirm",
      description: "Ends a session, destroys nothing: the brand fill, not the danger fill.",
      props: {
        children: alertDialogScene({ title: "Log out of AntFabric?", icon: "log-out", tone: "primary", body: "You’ll be returned to the sign-in screen. Fabric keeps your ritual and your drafts exactly as they are.", confirmLabel: "Log out" }),
      },
    },
    {
      name: "Disconnect",
      props: {
        children: alertDialogScene({
          title: "Disconnect Gmail from AntFabric?",
          icon: "unlink",
          tone: "primary",
          body: "The Inbox stops copying your mail, and the copy AntFabric keeps is deleted later unless you reconnect. Nothing in your Gmail changes, and your Calendar and Meetings keep working.",
          confirmLabel: "Disconnect",
        }),
      },
    },
    { name: "Confirming", description: "The action's promise has not settled: it spins, Cancel stays live.", props: { children: alertDialogScene({ ...DELETE_TASK, loading: true }) } },
    { name: "Failed", props: { children: alertDialogScene({ ...DELETE_TASK, error: "Couldn’t delete the task. Check your connection and try again — nothing was removed." }) } },
  ],
  matrix: [
    {
      prop: "tone",
      cases: [
        { name: "danger", props: { children: alertDialogScene({ ...DELETE_TASK, tone: "danger" }) } },
        { name: "primary", props: { children: alertDialogScene({ ...DELETE_TASK, tone: "primary" }) } },
      ],
    },
  ],
  edgeCases: [
    {
      title: "Must be answered (dismissible off)",
      platforms: ["web", "desktop", "mobile"],
      handling: "AlertDialogContent dismissible={false}: Esc and a press on the scrim do nothing; only Cancel and the action close it. For a step with no safe way out, such as accepting terms before going on.",
    },
    {
      title: "Unsaved changes",
      platforms: ["web", "desktop", "mobile"],
      handling: "Esc, a click on the scrim or the close button on a form with edits asks first instead of discarding silently. The question names what is unsaved, and the safe answer keeps editing.",
      example: {
        name: "Discard changes?",
        props: { children: alertDialogScene({ title: "Discard your changes?", body: "Your edits to #release-train’s topic and description haven’t been saved.", confirmLabel: "Discard", cancelLabel: "Keep editing" }) },
      },
    },
    {
      title: "Body longer than the window",
      platforms: ["web", "desktop", "mobile"],
      handling: "The title and the buttons stay put and only the AlertDialogBody scrolls (past 280), so the buttons never leave the screen.",
      example: {
        name: "Long body",
        props: { children: alertDialogScene({ title: "Remove Fabric from #platform-eng?", icon: "list-x", tone: "primary", confirmLabel: "Remove Fabric", body: LONG_BODY }) },
      },
    },
    {
      title: "Keyboard on the phone",
      platforms: ["mobile"],
      handling: "A sheet with a field lifts above the keyboard on both platforms and caps its height to what is left above the keys. Closing dismisses the keyboard too.",
      example: {
        name: "Type to confirm",
        platforms: ["mobile"],
        props: {
          children: alertDialogScene({
            title: "Delete #release-train?",
            body: "Every message, file and pin in it goes, for everyone. Type the channel name to confirm.",
            confirmLabel: "Delete channel",
            keyboard: true,
            children: [
              {
                el: "input",
                attrs: { value: "release-tra", label: "Channel name" },
                style: { height: "$size.control.input", paddingX: "$space.md", radius: "$radius.input", border: "1px solid $color.border.strong", fontSize: "$font.size.body", color: "$color.text.body", marginTop: -12, marginBottom: "$space.lg" },
              },
            ],
          }),
        },
      },
    },
    {
      title: "Pressed twice, slow, or failed",
      platforms: ["web", "desktop", "mobile"],
      handling: "An action whose onClick returns a promise spins until it settles and cannot be pressed again meanwhile; Cancel, Esc and the scrim stay live so the app can abandon the request. A refused promise or false leaves the dialog open and the action ready; show why with an AlertDialogError, and the same button retries.",
    },
    {
      title: "A right-click, or a press on the scrim's scrollbar",
      platforms: ["web", "desktop"],
      handling: "A press on the scrim closes only when the primary button goes down and comes up on it. A right-click, a press on the scrollbar of a scrim that scrolls, and a drag that starts on the scrim and ends in the card leave it open.",
    },
    {
      title: "The thing is deleted on another device",
      platforms: ["web", "desktop", "mobile"],
      handling: "If the task, message or channel disappears while its confirm is open, the app closes the confirm (open={false}) and a toast says \"Already deleted on another device.\" The action is never left pointing at nothing.",
    },
  ],
  related: ["dialog", "button", "toast"],
};

export default docs;
