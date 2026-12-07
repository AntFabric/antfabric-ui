import { customEmoji } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "message",
  name: "Message",
  category: "messaging",
  level: "organism",
  status: "beta",
  description: "One message in a channel, thread or DM: the author's face and name, the time, the words, and whatever it carries — attachments, reactions, a thread. It also says when it is still sending, did not send, is waiting for the network, or was deleted, and it marks an agent's messages as AI.",
  kind: "pattern",
  props: {},
  parts: {
    root: {
      slot: "message",
      element: "div",
      description: "The row: the author's face in a gutter beside the author line, the words and whatever the message carries.",
      required: true,
      props: {
        author: {
          type: "string",
          sample: "Priya Raman",
          required: true,
          description: "Display name. For an agent, the agent's name.",
        },
        identity: {
          type: "enum",
          options: ["ink", "indigo", "green", "ochre", "red"],
          default: "indigo",
          description: "The author's fallback avatar colour, chosen from their id.",
        },
        avatarSrc: {
          type: "string",
          default: "",
        },
        time: {
          type: "string",
          default: "",
          sample: "10:42 AM",
          description: "The sent time in the reader's locale and clock (10:42 AM, 10:42).",
        },
        gutterTime: {
          type: "string",
          default: "",
          sample: "10:42",
          platforms: ["web", "desktop"],
          description: "The compact row's hover time, without AM/PM, so it fits the 36px gutter on one line in every locale. The full time is the title.",
        },
        body: {
          type: "string",
          default: "",
          sample: "Staging is green again. I'll cut the release branch at 4 and post the checklist in #release-train.",
          description: "The message text, plain: drawn as written (with `links`, its bare addresses as links). Words written in markdown, with mentions and channels, go in as children instead: `<RichText>{text}</RichText>`, from the same entry.",
        },
        avatarSize: {
          type: "enum",
          options: ["xs", "sm", "md", "lg", "xl"],
          default: "md",
          description: "The avatar's size, and the gutter it stands in (md is 32 on web, 36 on desktop, 40 on the phone).",
        },
        children: {
          type: "node",
          description: "The rich body, drawn under the author line and the plain `body`: a message written in markdown as `<RichText>`, a chart, an embed, a thumbnail or an inline editor. `body` stays the plain-string shortcut: with both, the words come first.",
        },
        links: {
          type: "boolean",
          default: false,
          description: "Bare addresses in `body` (http://, https://, www.) are drawn as links: real anchors on web and desktop, opening in the system browser on the phone.",
        },
        forwardedFrom: {
          type: "string",
          default: "",
          description: "A \"Forwarded from X\" line over the words, with a forward glyph: who the message came from. The forward action itself is `forward` and `onForward`.",
        },
        streaming: {
          type: "boolean",
          default: false,
          description: "A reply still arriving, token by token: the row is aria-busy, its accessible name says \"reply in progress\", and a caret ends the words. Turn it off when the last token is in.",
        },
        menuItems: {
          type: "array",
          default: [],
          platforms: ["web", "desktop"],
          description: "The rows of the bar's ⋯ menu, as MenuItem { key, type, label, icon, sublabel, count, shortcut, checked, tone, disabled, submenu }: drawn as a DropdownMenu from the ⋯ button. Left out, ⋯ only reports the press (`onMenuOpenChange`, with its button as `anchor`). Used with `more`.",
        },
        authorCard: {
          type: "node",
          platforms: ["web", "desktop"],
          description: "What hangs from the author's name and face on hover or keyboard focus (a person's card, built by the app): the content of a HoverCard. The name and face become buttons.",
        },
        className: { type: "string", description: "Classes over the row, merged over its own. On the phone, through Uniwind." },
        classNames: { type: "object", description: "Classes per part, merged over each part's own: an object keyed by the part's slot (message-author, message-time, message-body, message-edited, message-status-line, …)." },
        edited: {
          type: "boolean",
          default: false,
          description: "Draws \"(edited)\" inline after the words.",
        },
        status: {
          type: "enum",
          options: ["sent", "sending", "failed", "queued", "deleted"],
          default: "sent",
          description: "sending: dimmed with a clock until the server acknowledges. failed: \"Couldn't send · Retry · Delete\". queued: desktop only — held in the offline cache and sent on reconnect. deleted: the tombstone.",
        },
        agent: {
          type: "boolean",
          default: false,
          description: "Sent by an AI agent: agent avatar with the sparkle, the name in brand ink, and an AI tag, so nobody mistakes it for a colleague.",
        },
        compact: {
          type: "boolean",
          default: false,
          description: "A continuation: same author, within 5 minutes, same day, not after a thread summary and not the first unread. No avatar and no name; the time shows in the gutter on hover (web/desktop) and not at all on mobile.",
        },
        unread: {
          type: "boolean",
          default: false,
          description: "Past your read mark and not yet scrolled past: the soft coral unread wash, which fades once half the row has been on screen.",
        },
        mentionsYou: {
          type: "boolean",
          default: false,
          description: "Mentions you directly (or @here / @channel you are in): a soft coral wash with a soft coral edge on the leading side.",
        },
        pinned: {
          type: "boolean",
          default: false,
        },
        highlighted: {
          type: "boolean",
          default: false,
          description: "The keyboard message cursor, or the row a notification or search result just brought you to: coral bar and wash.",
        },
        hovered: {
          type: "boolean",
          default: false,
          platforms: ["web", "desktop"],
          description: "Draws the hover state: wash, the gutter time on a compact row, and the message actions bar.",
        },
        reactions: {
          type: "array",
          default: [],
          sample: [
            {
              emoji: "🎉",
              count: 3,
              mine: true,
              reactors: "You, Marcus Chen and Aisha Bello reacted",
            },
            {
              emoji: "👀",
              count: 1,
              mine: false,
              reactors: "Kenji Watanabe reacted",
            },
          ],
          description: "Reaction { emoji, count, mine, reactors, image } in first-reacted order. A reaction at 0 is removed, never drawn. A custom emoji's reaction carries its picture as image and its :shortcode: as emoji (what onReact reports).",
        },
        thread: {
          type: "object",
          default: {
            count: 0,
          },
          description: "{ count, lastReply, participants, unread, following } — drawn as a thread summary when count > 0.",
        },
        attachments: {
          type: "array",
          default: [],
          description: "Attachment { key, kind, name, fileType, badge, badgeIcon, typeLabel, size, status, progress, error, retryable, src, title, domain, description, url, duration, thumbnail, downloadable } per item, drawn as an attachment card each. `error` is a failed upload's own reason, shown in place of the card's generic one; `retryable: false` (retrying cannot help, such as a file type the server refuses) draws no Retry on it, even with onAttachmentRetry. `thumbnail` is a ready file's own picture (a PDF's first page, a video's poster), drawn in the image card's frame. `downloadable` puts a Download button on a ready image (web and desktop): `onAttachmentDownload(attachment)` fires for images then too; the phone opens the picture in its viewer, which has Download.",
        },
        addReaction: {
          type: "boolean",
          default: false,
          sample: true,
          description: "The add pill after the reactions and, on web and desktop, the smile-plus on the actions bar. true: on web and desktop the pill shows while the row is hot (hover, focus inside, a long press, the open menu). \"always\": the pill shows whenever the message has reactions and is sent, without hover (the bar's smile-plus is unchanged). The phone has no hover, so true and \"always\" both draw the pill whenever there are reactions.",
        },
        quickReactions: {
          type: "array",
          default: [],
          sample: ["👍️", "✅️", "👀"],
          platforms: ["web", "desktop"],
          description: "The actions bar's one-press reactions, as emoji. Empty draws none.",
        },
        replyInThread: {
          type: "boolean",
          default: false,
          sample: true,
          platforms: ["web", "desktop"],
          description: "The actions bar's Reply in thread. It calls `onOpenThread`.",
        },
        forward: {
          type: "boolean",
          default: false,
          sample: true,
          platforms: ["web", "desktop"],
          description: "The actions bar's Forward.",
        },
        actions: {
          type: "array",
          default: [],
          platforms: ["web", "desktop"],
          description: "The product's own actions on the bar: IconActionItem { key, label, icon, badge?, disabled? }, icon buttons after Forward. The icon is required: a product's action cannot draw a blank button.",
        },
        more: {
          type: "boolean",
          default: false,
          sample: true,
          platforms: ["web", "desktop"],
          description: "The actions bar's ⋯. A bar with nothing on it is not drawn.",
        },
        menuOpen: {
          type: "boolean",
          default: false,
          platforms: ["web", "desktop"],
          description: "The ⋯ menu is open: its button on the bar stays pressed.",
        },
        onStatusChange: {
          type: "event",
          args: "status: MessageStatus",
          description: "Retry on a failed message reports the request: called with sending. The row never moves `status` itself: Retry goes busy until the app passes the new `status` (or the promise onRetry returns settles), so a retry that fails again leaves Retry and Delete ready.",
        },
        onRetry: {
          type: "event",
          description: "Retry was pressed on a failed message: the app posts it again, and answers with `status` (sending, then sent or failed). Retry is busy until it does, or until the promise the handler returns settles.",
        },
        onDelete: {
          type: "event",
          description: "Delete on a failed or queued message: removes only the unsent copy.",
        },
        onOpenThread: {
          type: "event",
          description: "The thread summary, or Reply in thread on the actions bar (web and desktop).",
        },
        onReact: {
          type: "event",
          args: "emoji: string",
          description: "A quick reaction on the bar or a reaction pill was pressed: toggle yours with this emoji. The server owns the counts, so this is a request: the pill is busy, still showing the old count, until the app passes the new `reactions` (or the promise the handler returns settles), and a rejected reaction stays as it was.",
        },
        onAddReaction: {
          type: "event",
          description: "The add pill or the bar's smile-plus was pressed: open the emoji picker. On web and desktop it is called with `anchor` (anchor: HTMLElement), the button pressed, so the app's popover hangs from it with no invisible trigger of its own.",
        },
        onForward: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "anchor: HTMLElement",
          description: "The bar's Forward was pressed; `anchor` is its button.",
        },
        onAction: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "action: IconActionItem, anchor: HTMLElement",
          description: "A product action on the bar was pressed. Called with the whole item, so the product switches on `action.key`, and with `anchor`, its button.",
        },
        onMenuSelect: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "item: MenuItem",
          description: "A row of the ⋯ menu was chosen (`menuItems`). Called with the whole row, so the product switches on `item.key`.",
        },
        onAuthorClick: {
          type: "event",
          args: "event: MouseEvent<HTMLButtonElement>",
          platforms: ["web", "desktop"],
          description: "The author's name or face was clicked. Called with the click event: `event.currentTarget` is the one clicked, to anchor a card or menu to. Given, or with `authorCard`, the name and face are buttons.",
        },
        onAuthorPress: {
          type: "event",
          platforms: ["mobile"],
          description: "The author's name was pressed. Given, the name is a button.",
        },
        onAttachmentOpen: {
          type: "event",
          args: "attachment: Attachment",
          description: "An attachment's card was pressed: the app opens its preview (the lightbox or file viewer; on the phone the MediaViewer, or Share / Save to device).",
        },
        onAttachmentDownload: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "attachment: Attachment",
          description: "An attachment's download was pressed.",
        },
        onAttachmentCancel: {
          type: "event",
          args: "attachment: Attachment",
          description: "An attachment's cancel was pressed: an upload in progress, or a link preview the sender removes (web and desktop).",
        },
        onAttachmentRetry: {
          type: "event",
          args: "attachment: Attachment",
          description: "A failed attachment's Retry was pressed: the app starts its upload again. Given this, a failed card draws Retry (not one that is `retryable: false`) and is controlled by the attachment's own `status`. Left out, no card draws Retry.",
        },
        onMenuOpenChange: {
          type: "event",
          platforms: ["web", "desktop"],
          args: "menuOpen: boolean, anchor?: HTMLElement",
          changes: "menuOpen",
          description: "Called with `menuOpen` as the press on the bar's ⋯ leaves it, and with `anchor`, the ⋯ button: the caller opens or closes the menu.",
        },
        onLongPress: {
          type: "event",
          platforms: ["mobile"],
          description: "Opens the message actions sheet.",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "partial",
      base: "A <div role=\"article\"> row with inline styles over `t`; the hover wash, gutter time and actions bar follow pointer hover (useInteraction), keyboard focus inside the row, or `hovered`. Children are the kit's Avatar, AttachmentCard, ReactionPill, ThreadSummary and MessageActions. The virtualised timeline is the app's.",
      import: "import { Message } from \"@antfabric/ui-react/chat\"",
      notes: [
        "The hover wash is a CSS :hover on the row — never an inline background, which would beat it — and the unread wash is painted off a data-unread attribute for the same reason.",
        "Every message has a permalink (…/c/platform-eng/p/<id>); Copy link in ⋯ copies it, and opening it scrolls to and highlights the row.",
        "A background tab still receives messages; the tab title count and favicon dot change, the row does not animate in until the tab is visible.",
        "Pressing a reaction toggles yours (each pill keeps its own state), and Retry on a failed message goes busy until the app answers (the flows pass `status`). The row itself does not toggle `hovered` on a press: in an app that would leave a bar behind on a row the pointer has left, so hover, focus inside the row, or the prop draw it.",
        "The bar and the pills report to the app: a quick reaction and a reaction pill's toggle call `onReact(emoji)`, Add a reaction `onAddReaction(anchor)`, Forward `onForward(anchor)`, a product action `onAction(action, anchor)`, and ⋯ `onMenuOpenChange(menuOpen, anchor)`; with `menuItems` the bar draws the ⋯ menu itself and a chosen row calls `onMenuSelect(item)`. Left out, a handler's press reaches nothing in the app.",
        "The words in `body` are plain. A message written in markdown, with @mentions and #channels, is drawn by RichText given as children (`<Message …><RichText>{text}</RichText></Message>`, `body` left empty).",
      ],
      keyboard: [
        {
          keys: "↑ / ↓",
          action: "Moves the message cursor (bar + wash)",
        },
        {
          keys: "E / R / T / F",
          action: "Edit / React / Reply in thread / Forward the message you are on",
        },
        {
          keys: "Enter",
          action: "Opens the message's actions menu",
        },
        {
          keys: "Escape",
          action: "Leaves the message",
        },
      ],
    },
    desktop: {
      status: "partial",
      base: "The same file as web (one component, desktop density): Avatar + text in the row, the kit's MessageActions floating at top 2 / right 14 on hover. Reply in thread on the bar calls onOpenThread.",
      import: "import { Message } from \"@antfabric/ui-react/chat\"",
      notes: [
        "Row padding 8 18 2 (1 18 2 when compact), 10 between a 36px face and the text column. The face sits with the name, never in the middle of a long message.",
        "The grouped row's gutter time is opacity-hidden, not display-hidden, and never wraps (\"03:02 PM\" in 32px of width once grew every row from 24 to 39px).",
        "The unread wash is surface.unread, the lighter coral.",
        "queued exists only here: an unacknowledged send is kept in the app's cache and resent in order on reconnect, surviving an app restart.",
        "The bar's reactions, Add a reaction, Forward, product actions and ⋯ report as on the web (`onReact`, `onAddReaction`, `onForward`, `onAction`, `onMenuOpenChange`, `onMenuSelect`), and a reaction pill's toggle calls `onReact`; right-click opening the ⋯ menu is the app's.",
      ],
      keyboard: [
        {
          keys: "↑ / ↓",
          action: "Moves the message cursor",
        },
        {
          keys: "E / R / T / F",
          action: "Edit / React / Reply in thread / Forward",
        },
        {
          keys: "Enter",
          action: "Opens the ⋯ menu",
        },
        {
          keys: "Right-click",
          action: "Opens the ⋯ menu at the pointer",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "Pressable (onLongPress, delayLongPress 300; none while sending) over Views, StyleSheet over useTheme() tokens, Avatar 40. One screen-reader stop whose label carries the words, reactions and replies, with Retry, Delete, Open thread and Message actions as accessibility actions.",
      import: "import { Message } from \"@antfabric/ui-react-native/chat\"",
      notes: [
        "12pt gutters, 8 above a header row and 0 above a continuation, 8 below every row; 16 Bold name, 12 Medium faint time.",
        "A compact row shows no time at all — there is no hover to reveal it. Long-press shows the full timestamp at the top of the actions sheet.",
        "A local echo (sending) is drawn at 55% and ignores long-press; reactions on it ignore taps.",
        "The phone refuses sends while offline and keeps the draft, so queued never occurs here; a send that loses the network in flight becomes failed with Retry.",
      ],
      gestures: [
        {
          gesture: "Long press",
          action: "Opens the message actions sheet (quick reactions, Copy text, Reply in thread, Forward, Edit, Pin, Delete)",
        },
        {
          gesture: "Tap avatar or name",
          action: "Opens the person's profile sheet",
        },
        {
          gesture: "Double tap",
          action: "Nothing — reserved, so a quick double tap on a link never reacts by accident",
        },
      ],
    },
  },
  a11y: {
    role: "article",
    label: "{author}, {time}",
    notes: [
      "Web and desktop: the row is a tab stop (tabIndex 0), so a text-only message can be reached by Tab; focus anywhere in the row shows the actions bar, and Tab then moves into it. Shift+F10 or the Menu key and a long press on touch open the bar too; Escape closes it and returns focus to the row. The row's name is who, when, the state and the flags.",
      "Phone: the message's own words are one stop (\"Priya Raman, 10:42 AM, Staging is green again…, edited, 1 attachment: plan.pdf, 2 reactions\"), with its actions on the rotor (Message actions, Retry, Delete, Open thread). Each reaction, the add pill, each attachment and the thread summary are stops of their own after it, so each can be used.",
      "Status is said in words (\"sending\", \"not sent\", \"not sent, you are offline\"); a failure is an alert, announced once.",
      "\"AI\" is part of the name for an agent, so it is never read out as a person.",
      "The unread wash, mention edge and cursor bar are never the only signal: unread and mentions are in the label.",
    ],
  },
  examples: [
    {
      name: "With a thread",
      props: {
        thread: {
          count: 4,
          lastReply: "2h ago",
          unread: 2,
          following: true,
          participants: [
            {
              name: "Marcus Chen",
              identity: "green",
            },
            {
              name: "Aisha Bello",
              identity: "ochre",
            },
            {
              name: "Kenji Watanabe",
              identity: "ink",
            },
          ],
        },
      },
      width: 600,
    },
    {
      name: "Continuation (compact)",
      props: {
        compact: true,
        body: "Checklist is up — shout if anything is missing.",
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Hovered",
      props: {
        hovered: true,
        reactions: [
          {
            emoji: "🎉",
            count: 3,
            mine: true,
            reactors: "You, Marcus Chen and Aisha Bello reacted",
          },
        ],
      },
      platforms: ["web", "desktop"],
      width: 600,
    },
    {
      name: "Compact, hovered",
      props: {
        compact: true,
        hovered: true,
        body: "Checklist is up — shout if anything is missing.",
        reactions: [],
      },
      platforms: ["web", "desktop"],
      width: 600,
    },
    {
      name: "Sending",
      props: {
        author: "Aisha Bello",
        identity: "ochre",
        time: "10:44 AM",
        body: "On it — running the Android smoke suite now.",
        status: "sending",
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Failed",
      props: {
        author: "Aisha Bello",
        identity: "ochre",
        time: "10:44 AM",
        body: "On it — running the Android smoke suite now.",
        status: "failed",
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Queued while offline",
      props: {
        author: "Aisha Bello",
        identity: "ochre",
        time: "10:44 AM",
        body: "Landing in 10 — will pick this up from the train.",
        status: "queued",
        reactions: [],
      },
      platforms: ["desktop"],
      width: 600,
    },
    {
      name: "Deleted, thread kept",
      props: {
        status: "deleted",
        reactions: [],
        thread: {
          count: 3,
          lastReply: "Yesterday",
          participants: [
            {
              name: "Ravi Iyer",
              identity: "red",
            },
            {
              name: "Mei Tanaka",
              identity: "ochre",
            },
          ],
        },
      },
      width: 600,
    },
    {
      name: "Fabric (AI agent)",
      props: {
        author: "Fabric",
        agent: true,
        time: "10:46 AM",
        body: "Summary of #release-train since yesterday: the Android build is blocked on PLAT-2291 (composer drops drafts on reconnect); iOS and desktop are green. Marcus owns the fix, ETA 3 PM.",
        reactions: [
          {
            emoji: "🙏",
            count: 2,
            mine: false,
            reactors: "Priya Raman and Kenji Watanabe reacted",
          },
        ],
      },
      width: 600,
    },
    {
      name: "Unread",
      props: {
        author: "Kenji Watanabe",
        identity: "ink",
        time: "11:02 AM",
        body: "Design crit moved to 3:30 — the room was double-booked.",
        unread: true,
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Mentions you",
      props: {
        author: "Marcus Chen",
        identity: "green",
        time: "11:05 AM",
        body: "@Aisha can you sanity-check the Android build before Priya cuts the branch?",
        mentionsYou: true,
        unread: true,
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Pinned and edited",
      props: {
        author: "Sofia Herrera",
        identity: "red",
        time: "9:15 AM",
        body: "Release freeze: 12 November, 18:00 IST. No merges to main after that without a release-train approval.",
        pinned: true,
        edited: true,
        reactions: [],
      },
      width: 600,
    },
    {
      name: "With attachments",
      props: {
        author: "Mei Tanaka",
        identity: "ochre",
        time: "2:18 PM",
        body: "Updated onboarding flow and the crit notes.",
        reactions: [],
        attachments: [
          {
            kind: "image",
            name: "onboarding-flow-v4.png",
            size: "1.1 MB",
            src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 25'><rect width='40' height='25' fill='%23efe9ff'/><rect x='3' y='3' width='15' height='19' rx='1.5' fill='%23ffffff'/><rect x='21' y='3' width='16' height='9' rx='1.5' fill='%239fa6ff'/><rect x='21' y='14' width='16' height='8' rx='1.5' fill='%23ffffff'/><rect x='5' y='6' width='9' height='1.6' rx='.8' fill='%23fe4632'/></svg>",
          },
          {
            kind: "file",
            name: "design-crit-notes.docx",
            fileType: "doc",
            badge: "DOCX",
            typeLabel: "Word document",
            size: "48 KB",
          },
        ],
      },
      width: 600,
    },
    {
      name: "Markdown body (RichText)",
      props: {
        author: "Kenji Watanabe",
        identity: "ink",
        time: "11:20 AM",
        body: "",
        reactions: [],
        children: [
          {
            el: "component",
            use: "rich-text",
            props: {
              children: "**Crit notes** for @[Mei Tanaka](u-mei), from #[design-crit](c-design-crit):\n\n- Keep the empty state, drop the ~~second~~ illustration\n- Tighten the `onboarding` copy\n\n> Ship the flow once the copy is in.",
            },
          },
        ],
      },
      width: 600,
    },
    {
      name: "Custom emoji reaction",
      description: "A workspace's own emoji among the reactions: its picture (image) in the pill, its :shortcode: as emoji.",
      props: {
        author: "Ravi Iyer",
        identity: "indigo",
        time: "4:05 PM",
        body: "Release 2.4 is out on every platform.",
        reactions: [
          { emoji: ":shipit:", image: customEmoji.shipit, count: 5, mine: true, reactors: "You, Daniel Okafor, Mei Tanaka, Lucía Romero and Kenji Watanabe reacted" },
          { emoji: "🎉", count: 2, mine: false, reactors: "Priya Raman and Marcus Chen reacted" },
        ],
      },
      width: 600,
    },
    {
      name: "Highlighted (jumped to)",
      props: {
        highlighted: true,
        reactions: [],
      },
      width: 600,
    },
    {
      name: "Add reaction always shown",
      description: "addReaction \"always\": the add pill follows the reactions without hover, for a product that keeps it in view on every row with reactions. The actions bar still shows on hover.",
      props: {
        addReaction: "always",
      },
      width: 600,
    },
  ],
  matrix: [
    {
      prop: "status",
    },
    {
      prop: "compact",
    },
  ],
  states: ["hover"],
  edgeCases: [
    {
      title: "The ⋯ menu is open and the pointer moves into it",
      platforms: ["web", "desktop"],
      handling: "The bar stays drawn while `menuOpen` holds (the row's own state when the app passes only `onMenuOpenChange`), so the menu the app anchors to ⋯ keeps its anchor after the pointer and focus leave the row for the menu.",
      example: {
        name: "Menu open, pointer elsewhere",
        props: { more: true, menuOpen: true, hovered: false },
      },
    },
    {
      title: "A long press on one row, then another",
      platforms: ["web", "desktop"],
      handling: "On touch the bar opens by long press, on that row only: a press anywhere outside the row puts it away, so bars are never left open on several rows.",
    },
    {
      title: "One enormous token",
      platforms: ["web", "desktop", "mobile"],
      handling: "A pasted URL, hash or model dump with no spaces breaks anywhere (overflow-wrap: anywhere, which also counts for min-content), so the row never pushes past the scroller and the timeline never scrolls sideways.",
      example: {
        name: "Unbroken token",
        props: {
          author: "Ravi Iyer",
          identity: "red",
          body: "https://grafana.example.com/d/platform-eng/latency?orgId=1&from=now-6h&to=now&var-service=chat-gateway&var-region=ap-south-1&viewPanel=42",
          reactions: [],
        },
        width: 360,
      },
    },
    {
      title: "A very long name",
      platforms: ["web", "desktop", "mobile"],
      handling: "The name truncates; the time, the AI tag and the pin never do. The hover card and the accessible name carry the full name.",
      example: {
        name: "Long name",
        props: {
          author: "Venkataraghavan Subramaniam-Iyer (Platform Engineering, Bengaluru)",
          identity: "green",
          pinned: true,
          reactions: [],
        },
        width: 360,
      },
    },
    {
      title: "Retry, and a double press on Retry",
      platforms: ["web", "desktop", "mobile"],
      handling: "Retry turns the row back to sending in place and reuses the message's client id, so a send that actually reached the server before the timeout is not posted twice. A second press while it is sending does nothing. Delete removes only the unsent copy — nothing reached anybody.",
    },
    {
      title: "Offline",
      platforms: ["web", "desktop", "mobile"],
      handling: "An app with an outbox holds new sends as queued, in order, until the socket returns — even across a restart. Without one, the app refuses sends while offline and keeps the draft in the composer (\"You're offline, so this hasn't been sent. It's still here.\"); a send already in flight when the connection drops becomes failed.",
    },
    {
      title: "Edited or deleted on another device",
      platforms: ["web", "desktop", "mobile"],
      handling: "The edit lands live with \"(edited)\"; a message being read is replaced in place without moving the scroll. Deletion removes the row from the timeline for everyone, unless it has thread replies, in which case the tombstone stays so the thread is reachable.",
    },
    {
      title: "Your own message from your other device",
      platforms: ["web", "desktop", "mobile"],
      handling: "A message you sent from the phone arrives on the desktop as sent, with no local echo and no unread wash — your own messages are never unread, and never counted in the badge.",
    },
    {
      title: "Suspended or deactivated author",
      platforms: ["web", "desktop", "mobile"],
      handling: "History stays exactly where it was. The name dims to text.muted, the face falls back to the ink colour, and the hover card says the account is suspended. A DM with them shows the suspended notice instead of a composer.",
      example: {
        name: "Suspended author",
        props: {
          author: "Former Member",
          identity: "ink",
          body: "Handing over the on-call rota to Daniel from Monday.",
          reactions: [],
        },
        width: 600,
      },
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "Name, time and body grow to the 1.3× cap; the header wraps the time under the name rather than truncating it, and the avatar column stays 40pt wide so continuations still line up.",
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "The gutter moves to the right and the actions bar to the left; the mention edge and the cursor bar sit on the inline-start side. Mixed-direction messages are isolated per paragraph (dir=auto).",
    },
    {
      title: "Dark mode",
      platforms: ["web", "desktop", "mobile"],
      handling: "The unread wash is 5% coral on dark (3% on light) so it survives the darker surface; the mention and cursor bars keep full-strength coral edges.",
    },
  ],
  related: ["message-divider", "typing-indicator", "composer", "rich-text", "context-menu", "thread-panel"],
  flows: [
    {
      id: "sending-then-sent",
      title: "Your message shows at once, then the server confirms it",
      description: "The phone draws your message the moment you press Send, dimmed until the server answers. The POST's answer and the socket's copy of the same message fold into one row.",
      platforms: ["web", "desktop", "mobile"],
      width: 600,
      steps: [
        {
          kind: "data",
          title: "Sending adds a local echo to the timeline",
          detail: "Rows come from the message window, which the device cache, the server and the socket fill. The send mutation appends your message to the newest page with an id that starts local:, before the request leaves.",
          code: "const echo = { ...localEcho({ channelId, authorId, text }), id: input.localId }; setMessages((m) => [...m, echo])",
          platforms: ["mobile"],
        },
        {
          kind: "data",
          title: "The app adds the row when the answer arrives",
          detail: "An app that does not echo adds the row when the POST answers, unless the socket's chat.message.created added it first. Drawing it as sending in between, as the phone does, is the kit's way.",
          code: "if (!messages.some((m) => m.id === sent.id)) setMessages((m) => [...m, sent])",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The channel query gets an optimistic row",
          detail: "The send mutation's onMutate adds the message to the channel's TanStack Query cache with a client id, and the same id rides the POST so a retry can't post it twice.",
          code: "queryClient.setQueryData(messagesKey(channelId), (pages) => appendToPages(pages, echo))",
          platforms: ["web"],
        },
        {
          kind: "state",
          title: "It's drawn as sending",
          detail: "Dimmed, with a clock and \"Sending…\". It has no server id yet, so long-press does nothing and its reactions ignore taps.",
          code: "const pending = isLocalId(m.id)  // opacity: pending ? 0.55 : 1",
        },
        {
          kind: "trigger",
          title: "The answer arrives, twice",
          lane: "system",
          detail: "The POST resolves with the stored message, and the socket delivers chat.message.created for the same message. Either can come first.",
        },
        {
          kind: "state",
          title: "The echo is swapped for the real row",
          detail: "onSuccess puts the server's row where the echo was. The socket's copy adds nothing, because the window store's append checks the id. The device cache gets the complete copy.",
          code: "setMessages((m) => replaceLocal(m, input.localId, real))",
          platforms: ["web", "mobile"],
        },
        {
          kind: "state",
          title: "A row the socket drew first is upgraded, not doubled",
          detail: "The socket's event carries no attachments, so when it lands first the POST's complete copy fills in what it lacks instead of adding a second row.",
          code: "const at = existing.findIndex((m) => m.id === sent.id); if (at !== -1) next[at] = { ...existing[at], ...complete }",
          platforms: ["desktop"],
        },
        {
          kind: "motion",
          title: "The dim lifts in place",
          detail: "Opacity goes to full and \"Sending…\" goes. Nothing moves, so the reader keeps their place in the timeline.",
        },
        {
          kind: "result",
          title: "Sent",
          detail: "Full ink, reactions and, on web and desktop, the actions bar on hover. Everyone else got it through the socket. Your other devices show it as sent, with no unread wash.",
        },
      ],
      replay: [
        {
          step: 3,
          hold: 1500,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            status: "sending",
            reactions: [],
          },
        },
        {
          step: 7,
          hold: 1400,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            reactions: [],
          },
        },
        {
          step: 8,
          hold: 1800,
          platforms: ["web", "desktop"],
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            reactions: [],
            hovered: true,
          },
        },
      ],
    },
    {
      id: "send-fails",
      title: "A send that doesn't go through",
      description: "A failed message stays in the timeline with Retry and Delete, and on the desktop a message written offline is held as queued. An app that draws no row for a failure can put the words back in the composer instead.",
      platforms: ["web", "desktop", "mobile"],
      width: 600,
      steps: [
        {
          kind: "trigger",
          title: "The POST fails",
          detail: "Nothing answered (status 0: the network went while the send was in flight), or the server refused it.",
        },
        {
          kind: "state",
          title: "An app may put the words back into the box",
          detail: "An app that drew no row for a failed send can put the text and the files back in the composer and say what happened. A send nothing answered gets the offline sentence.",
          code: "restoreDraft(text, files); showToast(error.status === 0 ? offlineSentence : plainFailure(error), 'error')",
          platforms: ["desktop"],
        },
        {
          kind: "state",
          title: "An app may remove the echo and bring the draft back",
          detail: "onError removes the local echo, the screen shows the server's own sentence above the composer, and the files go back on the tray.",
          code: "replaceLocal(pages, input.localId, null)  ·  surface(error); attachments.restore(sentFiles)",
          platforms: ["mobile"],
        },
        {
          kind: "state",
          title: "The spec keeps the row: Couldn't send",
          detail: "status becomes failed. The row stays where it was written with \"Couldn't send · Retry · Delete\" in crimson, announced once as an alert. No actions bar and no reactions: it has no server id.",
        },
        {
          kind: "trigger",
          title: "Retry is pressed",
          detail: "A second press while it's sending does nothing.",
        },
        {
          kind: "event",
          title: "onRetry() fires",
          detail: "The caller posts again with the same client id. The phone already sends its local id as client_message_id, so a send that reached the server before the timeout isn't posted twice.",
          code: "onRetry?.()  // postMessage(channelId, text, mentions, attachmentIds, input.localId)",
        },
        {
          kind: "state",
          title: "Back to sending, in place",
          detail: "The app answers with status: sending. The row doesn't move to the bottom. It goes back to dimmed with \"Sending…\" where it was; until that answer, Retry is busy and the row still says it didn't send.",
        },
        {
          kind: "result",
          title: "Sent",
          detail: "The answer comes back and the row is an ordinary message. Delete would have removed only this unsent copy: nothing reached anybody.",
        },
        {
          kind: "state",
          title: "Written offline on the desktop: queued",
          detail: "The outbox: with the socket down, the message is kept in the app's cache as queued, \"Not sent — you're offline. It's still here.\", and survives a restart. An app with no outbox refuses the send and leaves the draft in the box.",
          code: "if (connectivity === 'offline') { enqueue(message); return }",
          platforms: ["desktop"],
        },
        {
          kind: "result",
          title: "Back online, the queue drains in order",
          detail: "Each queued message goes to sending, then sent, oldest first, so the conversation reads in the order it was written.",
          platforms: ["desktop"],
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            status: "sending",
            reactions: [],
          },
        },
        {
          step: 3,
          hold: 1700,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            status: "failed",
            reactions: [],
          },
        },
        {
          step: 4,
          press: "Retry sending this message",
          hold: 900,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            status: "failed",
            reactions: [],
          },
        },
        {
          step: 6,
          hold: 1300,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            status: "sending",
            reactions: [],
          },
        },
        {
          step: 7,
          hold: 1500,
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:44 AM",
            body: "On it — running the Android smoke suite now.",
            reactions: [],
          },
        },
        {
          step: 8,
          hold: 1800,
          platforms: ["desktop"],
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:51 AM",
            body: "Landing in 10 — will pick this up from the train.",
            status: "queued",
            reactions: [],
          },
        },
        {
          step: 9,
          hold: 1600,
          platforms: ["desktop"],
          props: {
            author: "Aisha Bello",
            identity: "ochre",
            time: "10:51 AM",
            body: "Landing in 10 — will pick this up from the train.",
            reactions: [],
          },
        },
      ],
    },
  ],
};

export default docs;
