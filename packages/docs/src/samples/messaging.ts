/**
 * Sample data for the messaging components (Message, MessageActions, Composer, SwipeRow): `messageBar`, `composerTools` and the SwipeRow buttons
 * their docs' `sample`s and the screens share. AntFabric's copy for them is in `antfabricStrings` (`@antfabric/ui-core/antfabric`).
 */

/**
 * Composer's tools in the catalogue: the formatting toolbar (the phone's Formatting button), Attach, Emoji, Mention and commands, and on the
 * phone the mic. The docs' `sample`s draw the same; a screen spreads this onto its Composer, as a product passes the tools it wires up.
 */
export const composerTools = { formatting: true, attach: true, emoji: true, mention: true, commands: true };
/** The phone's tools: the same, and the mic beside Send (`record` is the phone's own prop). */
export const composerToolsMobile = { ...composerTools, record: true };

/**
 * SwipeRow's buttons in the catalogue's notification list: Mark read (only while the row is unread) and Clear, the destructive one. A screen
 * spreads them onto its SwipeRow; the docs' `sample` and flow frames draw the same.
 */
export const swipeRowActions = [
  { key: "read", label: "Mark {title} read", text: "Mark read", unreadOnly: true },
  { key: "clear", label: "Clear {title}", text: "Clear", tone: "danger" as const },
];

/** SwipeRow's buttons on a chat-history row (`dense`): Rename, and Delete, which asks to confirm. */
export const swipeRowHistory = [
  { key: "rename", label: "Rename {title}", text: "Rename" },
  { key: "delete", label: "Delete {title}", text: "Delete", tone: "danger" as const },
];

/**
 * What Message's actions bar holds in the catalogue: three quick reactions, the add-reaction pill and smile-plus, Reply in thread, Forward and
 * the ⋯. The docs' `sample`s draw the same; a screen spreads this onto each Message, as a product passes the actions it wires up. The phone
 * reads `addReaction` only (its add pill); the rest is the bar on web and desktop.
 */
export const messageBar = { quickReactions: ["👍️", "✅️", "👀"], addReaction: true, replyInThread: true, forward: true, more: true };

/**
 * FileViewer's sample files, generic as AttachmentCard's are: a picture (a small PNG inline, so the catalogue needs no network and a phone's Image draws it), a one-page
 * PDF (inline too, so the iframe has something to show), a deck the viewer cannot preview, a spreadsheet, and a short screen recording (a two-second MP4 inline, with
 * the picture as its poster). `size` is in bytes.
 */
export const fileViewerImage = {
  name: "release-dashboard.png",
  url: "data:image/png;base64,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",
  type: "image/png",
  size: 48200,
};
export const fileViewerPdf = {
  name: "Q4-release-checklist.pdf",
  url: "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA2MTIgNzkyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCAxMzUgPj4Kc3RyZWFtCkJUIC9GMSAyOCBUZiA3MiA3MjAgVGQgKFE0IHJlbGVhc2UgY2hlY2tsaXN0KSBUaiBFVApCVCAvRjEgMTQgVGYgNzIgNjkwIFRkIChGcmVlemUgMTIgTm92ZW1iZXIsIDQ4LWhvdXIgc3RhZ2luZyBzb2FrLCB0aGVuIHNoaXAuKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAgbiAKMDAwMDAwMDQyNyAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDYgL1Jvb3QgMSAwIFIgPj4Kc3RhcnR4cmVmCjQ5NwolJUVPRgo=",
  type: "application/pdf",
  size: 2400000,
};
export const fileViewerDeck = { name: "q3-roadmap.key", url: "https://files.example.com/q3-roadmap.key", type: "application/x-iwork-keynote-sffkey", size: 18000000 };
export const fileViewerSheet = { name: "Sprint 42 capacity.xlsx", url: "https://files.example.com/sprint-42-capacity.xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: 86000 };
export const fileViewerVideo = {
  name: "release-dashboard-walkthrough.mp4",
  url: "data:video/mp4;base64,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",
  type: "video/mp4",
  size: 14600000,
  poster: fileViewerImage.url,
};
/** Several files from one message, to step through. */
export const fileViewerFiles = [fileViewerImage, fileViewerPdf, fileViewerDeck, fileViewerSheet];

/**
 * A small square picture as a `data:` URL, so the catalogue needs no network: a custom emoji's sample image. Base64, as React Native Web
 * encodes a `utf8` SVG's address again (its `%23` colours would turn black on the phone tab).
 */
const emojiPicture = (body: string) => `data:image/svg+xml;base64,${btoa(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'>${body}</svg>`)}`;

/**
 * A workspace's own emoji, as an app passes them: each name, without its colons, to its picture. RichText's `emoji` map is this object; a
 * reaction with one carries its picture as `image` and its `:shortcode:` as `emoji`; EmojiPicker lists them as `customEmojiItems` under their own
 * category, `customEmojiCategory`.
 */
export const customEmoji: Readonly<Record<string, string>> = {
  shipit: emojiPicture("<rect width='32' height='32' rx='8' fill='#fe4632'/><path d='M16 5l9 10h-6v12h-6V15H7z' fill='#ffffff'/>"),
  lgtm: emojiPicture("<circle cx='16' cy='16' r='15' fill='#22a06b'/><path d='M9 16.5l4.5 4.5L23 11.5' fill='none' stroke='#ffffff' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'/>"),
  "party-parrot": emojiPicture(
    "<circle cx='15' cy='18' r='11' fill='#33b679'/><circle cx='19' cy='14' r='3' fill='#ffffff'/><circle cx='19.5' cy='14' r='1.4' fill='#111111'/><path d='M25 15l6 3-6 3z' fill='#ffb020'/><path d='M6 29l4-9 5 8z' fill='#e8483f'/><path d='M9 6l3 5 3-6 2 6 4-4' fill='none' stroke='#9fa6ff' stroke-width='2' stroke-linecap='round'/>",
  ),
};

/** The section a workspace's own emoji are listed under in EmojiPicker, ahead of the built-in ones. */
export const customEmojiCategory = { key: "custom", label: "Custom", icon: "smile-plus" };

/** The same emoji as EmojiPicker items: the picture as `image`, the `:shortcode:` as `emoji` (what a pick reports), the name as a shortcode too. */
export const customEmojiItems = Object.entries(customEmoji).map(([name, image]) => ({ emoji: `:${name}:`, name, category: customEmojiCategory.key, image, shortcodes: [name] }));

/** A 640 by 400 picture as a `data:` URL (base64, as `emojiPicture`), so the catalogue needs no network. */
const widePicture = (body: string) => `data:image/svg+xml;base64,${btoa(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 400'>${body}</svg>`)}`;

/**
 * AttachmentCard's `thumbnail` samples, as a server renders them: the first page of `Q4-release-checklist.pdf`, and the poster frame of
 * `design-crit-recording.mp4` (a screen recording of a design review). An app passes PNG, JPEG or WebP: a phone's Image does not draw SVG.
 */
export const attachmentPdfPage = widePicture(
  "<rect width='640' height='400' fill='#e9e6e1'/>" +
    "<rect x='150' y='28' width='340' height='400' rx='6' fill='#ffffff'/>" +
    "<rect x='182' y='60' width='56' height='10' rx='5' fill='#fe4632'/>" +
    "<rect x='182' y='84' width='220' height='18' rx='6' fill='#0e1828'/>" +
    "<rect x='182' y='114' width='180' height='8' rx='4' fill='#c9c4bd'/>" +
    "<rect x='182' y='150' width='276' height='1' fill='#e7e7e7'/>" +
    [174, 214, 254, 294, 334]
      .map(
        (y, i) =>
          `<rect x='182' y='${y}' width='14' height='14' rx='3' fill='${i < 3 ? "#22a06b" : "#ffffff"}' stroke='${i < 3 ? "#22a06b" : "#c9c4bd"}' stroke-width='1.5'/>` +
          `<rect x='208' y='${y + 3}' width='${[200, 168, 236, 150, 190][i]}' height='8' rx='4' fill='${i < 3 ? "#c9c4bd" : "#6b7280"}'/>`,
      )
      .join(""),
);
export const attachmentVideoPoster = widePicture(
  "<rect width='640' height='400' fill='#0e1828'/>" +
    "<rect x='40' y='32' width='560' height='336' rx='10' fill='#1d2738'/>" +
    "<rect x='40' y='32' width='560' height='28' rx='10' fill='#273246'/>" +
    "<circle cx='60' cy='46' r='5' fill='#fe4632'/><circle cx='76' cy='46' r='5' fill='#ffb020'/><circle cx='92' cy='46' r='5' fill='#22a06b'/>" +
    "<rect x='56' y='76' width='120' height='276' rx='8' fill='#273246'/>" +
    "<rect x='192' y='76' width='392' height='160' rx='8' fill='#9fa6ff'/>" +
    "<rect x='192' y='252' width='188' height='100' rx='8' fill='#f3efe9'/>" +
    "<rect x='396' y='252' width='188' height='100' rx='8' fill='#fe4632'/>" +
    "<rect x='72' y='96' width='88' height='10' rx='5' fill='#5b6577'/><rect x='72' y='118' width='64' height='10' rx='5' fill='#5b6577'/><rect x='72' y='140' width='76' height='10' rx='5' fill='#5b6577'/>",
);
