import type { ComponentDocs, PartDocs } from "../../types";

const web = ["web", "desktop"] as ("web" | "desktop")[];

const internal = (slot: string, element: string, description: string): PartDocs => ({ slot, element, internal: true, description, props: {} });

/** A screenshot a person shared in #design-crit, drawn as a picture (no network). */
const SCREEN =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 600'><rect width='960' height='600' fill='%23f3efe9'/><rect x='40' y='40' width='880' height='56' rx='12' fill='%23ffffff'/><rect x='64' y='60' width='160' height='16' rx='8' fill='%23fe4632'/><rect x='40' y='120' width='400' height='440' rx='16' fill='%23ffffff'/><rect x='464' y='120' width='456' height='200' rx='16' fill='%239fa6ff'/><rect x='464' y='344' width='456' height='216' rx='16' fill='%23ffffff'/><rect x='72' y='160' width='260' height='18' rx='9' fill='%230e1828'/><rect x='72' y='196' width='320' height='12' rx='6' fill='%23c9c4bd'/><rect x='72' y='220' width='290' height='12' rx='6' fill='%23c9c4bd'/></svg>";

const image = { key: "f-1", kind: "image", fileType: "image", name: "checkout-flow-v4.png", typeLabel: "PNG", size: "2.4 MB", src: SCREEN, sharedBy: "Priya Raman", sharedAt: "yesterday at 4:12 PM" };
const design = { key: "f-2", kind: "file", fileType: "other", name: "onboarding-v4.fig", typeLabel: "Figma file", size: "18.2 MB", sharedBy: "Tomás Ortega", sharedAt: "Monday" };

const docs: ComponentDocs = {
  id: "file-viewer",
  name: "FileViewer",
  category: "overlays",
  level: "organism",
  status: "draft",
  kind: "pattern",
  description:
    "A large dialog that previews a file a conversation holds: an image, a PDF in the browser's own viewer, or a no-preview panel with a download for anything else (and for an image that fails to load). Built from the kit's Dialog, Button and Empty. It takes the conversation's Attachment, so a Message's `onAttachmentOpen(attachment)` opens it as it is, and it asks the app to download (`onDownload`).",
  props: {},
  parts: {
    root: {
      slot: "file-viewer",
      element: "div",
      primitive: "radix-ui#Dialog.Content",
      required: true,
      description: "The kit's Dialog: its panel (role dialog, modal) at a viewer's width (800, never past the window) on its scrim, named by the file's name. Escape, the ✕ and a press on the scrim close it, and focus goes back to what opened it.",
      props: {
        open: { type: "boolean", default: false, sample: true, description: "Open, when the app holds it (with `onOpenChange`)." },
        file: {
          type: "object",
          default: {},
          sample: image,
          description:
            "The file, as the conversation's Attachment { key, kind, name, fileType, typeLabel, size, src, url, description } with `sharedBy` and `sharedAt` (the app's own words for when). An image (kind or fileType image) is drawn from `src`; a PDF (fileType pdf) from `src` or `url`; anything else draws the no-preview panel. Only http, https, blob and the app's own paths are loaded (and data: for an image).",
        },
        onOpenChange: { type: "event", args: "open: boolean", changes: "open", description: "Every open and close: the ✕, Escape and a press on the scrim." },
        onDownload: { type: "event", args: "file: FileViewerFile", description: "Download was pressed (the header's button, or the no-preview panel's). The app starts the download." },
        className: { type: "string", description: "Classes over the dialog's panel, merged over its own." },
        classNames: { type: "object", description: "Classes per part, keyed by slot (file-viewer-header, file-viewer-title, file-viewer-meta, file-viewer-stage, file-viewer-image, …), merged over each part's own." },
      },
    },
    header: internal("file-viewer-header", "div", "The strip over the file, under a hairline: the name and the line under it, download and the ✕."),
    heading: internal("file-viewer-heading", "div", "The name over the line under it."),
    title: internal("file-viewer-title", "h2", "The file's name (the DialogTitle, the dialog's name), on one line."),
    meta: internal("file-viewer-meta", "p", "The type, the size and who shared it when (the DialogDescription): \"PNG · 2.4 MB · Shared by Priya Raman, yesterday at 4:12 PM\"."),
    download: internal("file-viewer-download", "button", "An icon Button named \"Download <name>\"."),
    close: internal("file-viewer-close", "button", "An icon Button (✕) that closes the dialog."),
    stage: internal("file-viewer-stage", "div", "Where the file is drawn, on the recessed fill, 480 tall, the file centred in it."),
    image: internal("file-viewer-image", "img", "The image, fitted whole inside the stage, its alternative text the attachment's description or its name."),
    frame: internal("file-viewer-frame", "iframe", "A PDF, in the browser's own viewer, across the stage, titled with the file's name."),
    empty: internal("file-viewer-empty", "div", "The no-preview panel (an Empty): a file mark, \"No preview\", a line saying to download it, and a Download button."),
  },
  platforms: {
    web: {
      status: "ready",
      base: "The kit's Dialog (Radix Dialog) at a viewer's width, with an <img>, an <iframe> for a PDF, or the kit's Empty; classes from the shared spec (packages/core/src/variants/overlays/file-viewer.ts)",
      import: "import { FileViewer } from \"@antfabric/ui-react\"",
      notes: [
        "Open it from a Message's `onAttachmentOpen(attachment)`: the attachment is the file, with `sharedBy` and `sharedAt` added from the message.",
        "Pass the full file's address in `src` (an image) or `src` / `url` (a PDF), not the thumbnail the attachment card drew.",
        "An image that fails to load is drawn with the no-preview panel and its download; the next file is tried afresh.",
        "Addresses are loaded only from http, https, blob and the app's own paths (and data: for an image), never a script.",
      ],
      keyboard: [
        { keys: "Escape", action: "Closes the viewer and gives focus back to what opened it" },
        { keys: "Tab", action: "Moves between download and the ✕ (and the PDF's own controls), staying in the dialog" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same dialog as web, at desktop density",
      import: "import { FileViewer } from \"@antfabric/ui-react\"",
      keyboard: [{ keys: "Escape", action: "Closes the viewer" }],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone opens a file in the system's own viewer (Quick Look on iOS, the share sheet's apps on Android), which previews more kinds of file than an app can.",
    },
  },
  a11y: {
    role: "dialog",
    notes: [
      "The dialog is named by the file's name (its title) and described by the line under it.",
      "Download and close are named icon buttons; the image's alternative text is the attachment's description, else its name; a PDF's frame is titled with its name.",
      "Focus moves into the dialog when it opens, stays inside while it is open, and goes back to what opened it.",
    ],
  },
  examples: [
    { name: "An image", width: 860 },
    { name: "No preview", props: { file: design }, width: 860 },
    { name: "Nothing about who shared it", props: { file: { key: "f-3", kind: "image", fileType: "image", name: "whiteboard.png", src: SCREEN } }, width: 860 },
  ],
  edgeCases: [
    {
      title: "An image that will not load",
      platforms: web,
      handling: "The image's error draws the no-preview panel in its place, with the download; the viewer never shows a broken-image mark.",
    },
    {
      title: "A long name",
      platforms: web,
      handling: "The name and the line under it stay on one line each and are cut with an ellipsis; the full name is the dialog's accessible name.",
      example: { name: "A long name", props: { file: { ...design, name: "2026-11-28-ingest-latency-regression-eu-west-postmortem-final-final.fig" } }, width: 860 },
    },
    {
      title: "An address that is not the web's",
      platforms: web,
      handling: "A `javascript:` or other scheme in `src` or `url` is never loaded: the viewer draws the no-preview panel instead.",
    },
  ],
  related: ["dialog", "attachment-card", "message", "empty"],
};

export default docs;
