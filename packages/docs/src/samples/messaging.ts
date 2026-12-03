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
 * PDF (inline too, so the iframe has something to show), a deck the viewer cannot preview, and a spreadsheet. `size` is in bytes.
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
/** Several files from one message, to step through. */
export const fileViewerFiles = [fileViewerImage, fileViewerPdf, fileViewerDeck, fileViewerSheet];
