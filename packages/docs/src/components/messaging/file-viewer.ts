import { fileViewerDeck, fileViewerFiles, fileViewerImage, fileViewerPdf } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "file-viewer",
  name: "File viewer",
  category: "messaging",
  level: "organism",
  status: "draft",
  description:
    "One file opened over the page: an image or a PDF previewed, anything else the no-preview state with Download. Its header names the file with its type and size, and holds Download and Close; with several files it steps between them. Built on the kit's Dialog, so it has the Dialog's scrim, focus and Esc. On a phone it is the Dialog's bottom sheet, previewing images only.",
  props: {},
  kind: "pattern",
  parts: {
    root: {
      slot: "file-viewer",
      element: "div",
      required: true,
      description:
        "The Dialog's panel (dialog-content), on the Dialog's scrim (dialog-overlay), wider than a form dialog; on the phone the viewer inside the Dialog's sheet. Composed from the Dialog's parts (the name is its DialogTitle, the meta its DialogDescription), the kit's ghost icon Button (Previous, Next, Download and Close, which keep their own data-slot=\"button\" and take their classes through `classNames`) and Icon; every other part is its own data-slot (file-viewer-header, -titles, -name, -meta, -stepper, -counter, -body, -image, -frame, -empty, -empty-icon, -empty-text), and with `detailed` -icon, -icon-glyph, -divider (a decorative vertical Separator, which takes the key) and -empty-hint.",
      props: {
        open: {
          type: "boolean",
          sample: true,
          description: "Open, when the app holds it (with onOpenChange). Left out, the viewer holds its own, starting closed.",
        },
        onOpenChange: {
          type: "event",
          args: "open: boolean",
          changes: "open",
          description: "Every open and close: the close button, Esc and a press on the scrim (web and desktop); the close button, the handle, Android's back and the screen reader's escape (phone).",
        },
        file: {
          type: "object",
          required: true,
          sample: fileViewerImage,
          description:
            "The file shown, as FileViewerFile { name, url, type, size? }: `type` is its content type, which picks the preview (image/* an image; application/pdf an iframe on web and desktop), and `size` is in bytes, written in the reader's locale (\"2.4 MB\"). With `items`, the file the viewer opens at.",
        },
        onDownload: {
          type: "event",
          args: "file: FileViewerFile",
          description:
            "Download was pressed (the header's, or the no-preview state's), with the file shown: the app saves it its own way. Left out, Download is a plain link to `url` with the download attribute on web and desktop, and hands an http or https URL to the OS on the phone; a URL of any other scheme draws no Download.",
        },
        items: {
          type: "array",
          default: [],
          description: "Several files to step through, as FileViewerFile[]: ← and → (web and desktop), the header's Previous and Next, and \"2 of 5\" between them. Left out, or with one file, the viewer shows `file` alone and no stepper.",
        },
        index: {
          type: "number",
          description: "Which of `items` is shown, when the app holds it (with onIndexChange). Left out, the viewer starts at `file`'s place in `items` (the first when it is not there) and keeps its own.",
        },
        onIndexChange: {
          type: "event",
          args: "index: number",
          changes: "index",
          description: "Called with the index a step leaves: Previous, Next, ← or →. A step past either end does nothing (the button there is drawn faded and stays focusable).",
        },
        detailed: {
          type: "boolean",
          default: false,
          description:
            "The fuller header. An icon tile (file-viewer-icon, 36, muted, the control radius) holds the file family's icon (file-viewer-icon-glyph, 18) before the name: the family is `file.fileType` (pdf, doc, sheet, deck, image, video, audio, archive, code, other, as Attachment's), or read from `file.type` when left out, the generic file icon when unknown. Download becomes a secondary Button with its icon and the `download` word as its label (web and desktop), followed by a divider (file-viewer-divider) before Close. The no-preview state adds a hint line (file-viewer-empty-hint, `noPreviewHint`) under its text when a Download is drawn. The phone draws the tile and the hint only. Default: the plain header, the icon-only Download, no hint.",
        },
        className: {
          type: "string",
          description: "Classes over the panel, merged over its own (`w-200`, 800 wide). On the phone, over the viewer inside the sheet.",
        },
        classNames: {
          type: "object",
          description:
            "Classes per part, by data-slot, merged over each part's own: { file-viewer-header, file-viewer-icon, file-viewer-icon-glyph, file-viewer-divider, file-viewer-empty-hint, file-viewer-name, file-viewer-meta, file-viewer-stepper, file-viewer-counter, file-viewer-body, file-viewer-image, file-viewer-frame, file-viewer-empty, … }, and the header's Buttons by `file-viewer-prev`, `file-viewer-next`, `file-viewer-download` and `file-viewer-close`, merged onto each Button (which keeps `data-slot=\"button\"`), as Composer's buttons take theirs. `file-viewer-body` sizes the stage (`h-140`, 560; the phone's `h-90`).",
        },
        style: {
          type: "object",
          description: "Inline style on the panel (the phone: the viewer).",
        },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "The kit's Dialog (Radix Dialog): its root, its portalled scrim and its panel, with DialogTitle as the name and DialogDescription as the meta; the image is an <img>, the PDF an <iframe> (the browser's own PDF viewer), Download and Close the kit's icon Button. Classes from its spec.",
      import: "import { FileViewer } from \"@antfabric/ui-react/chat\"",
      notes: [
        "Only the given URL is drawn, in an img or an iframe; nothing is fetched or run by the viewer. A URL whose scheme is not http, https, blob or relative (an image's or a PDF's data: URL aside) is not drawn at all: the no-preview state shows instead.",
        "Without onDownload, Download is a link with the download attribute: a browser honours the file name only for a same-origin, blob or data URL, and opens a cross-origin one instead. An app whose files are on another origin passes onDownload (or a URL that answers with Content-Disposition: attachment).",
        "An image that fails to load turns to the no-preview state. An iframe reports no error, so a PDF URL that fails shows the browser's own error page inside the stage.",
      ],
      keyboard: [
        { keys: "← / →", action: "The previous or next file, with several (turned round right to left)" },
        { keys: "Tab", action: "Moves through Previous, Next, Download and Close, inside the viewer" },
        { keys: "Escape", action: "Closes the viewer and gives focus back to the control that opened it" },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same file as web: the kit's Dialog with the image or the webview's PDF viewer in its body.",
      import: "import { FileViewer } from \"@antfabric/ui-react/chat\"",
      notes: ["A desktop app that saves files to a folder of the person's choosing passes onDownload and opens its own save dialog."],
      keyboard: [
        { keys: "← / →", action: "The previous or next file, with several" },
        { keys: "Escape", action: "Closes the viewer" },
      ],
    },
    mobile: {
      status: "partial",
      base: "The kit's Dialog: its bottom sheet with the handle, the scrim and Android's back; React Native <Image> for a picture; Linking for a download without onDownload.",
      import: "import { FileViewer } from \"@antfabric/ui-react-native/chat\"",
      notes: [
        "`detailed` draws the icon tile and the empty-state hint; the labelled Download and the divider are not applicable here (the sheet's header is narrow, and the no-preview state already has a labelled Download).",
        "Images only: a PDF, like any other type, shows the no-preview state with Download. Zoom and swipe between files are not drawn yet; the header's Previous and Next step.",
        "Drawn full screen over the scrim when the app's ThemeProvider sets portalHost, in place otherwise (the Dialog's rule).",
      ],
      gestures: [
        { gesture: "Tap Previous / Next", action: "The previous or next file, with several" },
        { gesture: "Drag the handle down, or tap the scrim", action: "Closes the viewer" },
      ],
    },
  },
  a11y: {
    notes: [
      "The panel is the Dialog's (role dialog, modal): named by the file name (its DialogTitle) and described by the meta line. Focus moves in when it opens, Tab stays inside, Esc closes it and focus goes back to the opener.",
      "The image's alt text is the file name; the iframe's title is the file name. The no-preview state is plain text with a Download button.",
      "Previous, Next, Download and Close are icon buttons named by their strings. At either end a step is aria-disabled, not disabled, so focus never drops to the page.",
      "A step is announced with where it lands (\"Q4-release-checklist.pdf, 2 of 4\"), through the page's announcer; opening is not, as focus moving in reads the name.",
      "`detailed`: the icon tile is decorative (aria-hidden), the labelled Download is named by its visible word, and the divider is decorative, so a screen reader hears no more than before apart from the hint line.",
      "Phone: the sheet's accessible name is the file name, and the screen reader starts at it when the sheet opens.",
    ],
  },
  examples: [
    {
      name: "Image",
      description: "A picture, fitted inside the stage; the header says PNG · 48 kB.",
      props: {},
    },
    {
      name: "PDF",
      description: "A PDF in an iframe, the browser's own viewer (web and desktop). The phone shows the no-preview state for it.",
      platforms: ["web", "desktop"],
      props: { file: fileViewerPdf },
    },
    {
      name: "No preview",
      description: "A deck the viewer cannot draw: the file glyph, \"No preview for this file\" and Download.",
      props: { file: fileViewerDeck },
    },
    {
      name: "Several files",
      description: "Four files from one message, opened at the second: Previous, \"2 of 4\" and Next in the header.",
      props: { file: fileViewerPdf, items: fileViewerFiles },
    },
    {
      name: "Detailed header",
      description: "With `detailed`: the file's icon tile before the name, Download as a labelled button with a divider before Close (web and desktop), and a hint under the no-preview text. The phone draws the tile and the hint; its Download stays in the empty state.",
      props: { file: fileViewerDeck, detailed: true },
    },
  ],
  edgeCases: [
    {
      title: "A broken URL",
      platforms: ["web", "desktop", "mobile"],
      handling:
        "An image that will not load (a 404, an expired signed URL, offline) turns to the no-preview state, so the file can still be downloaded; the next file starts afresh. A URL with a scheme the viewer refuses (javascript:, file:, an app's own) is never drawn: it shows the no-preview state at once, and Download is drawn only when onDownload is given.",
      example: {
        name: "Refused URL",
        props: { file: { name: "whiteboard-photo.jpg", url: "file:///Volumes/shared/whiteboard-photo.jpg", type: "image/jpeg", size: 3100000 } },
      },
    },
    {
      title: "A very long name",
      platforms: ["web", "desktop", "mobile"],
      handling: "The name stays on one line and ends in an ellipsis; the stepper, Download and Close keep their room. The full name is the dialog's accessible name, the image's alt text and the download's file name.",
      example: {
        name: "Very long name",
        props: { file: { ...fileViewerDeck, name: "Platform engineering quarterly planning review, final notes and action items for the release train (approved v7).key" } },
      },
    },
    {
      title: "An unknown size",
      platforms: ["web", "desktop", "mobile"],
      handling: "With no `size` (a file still being scanned, a link from another service) the meta line shows the type alone (\"PDF\"); with no type either it is empty, and nothing reserves room for it.",
      example: {
        name: "Unknown size",
        props: { file: { name: fileViewerDeck.name, url: fileViewerDeck.url, type: fileViewerDeck.type } },
      },
    },
  ],
  related: ["dialog", "attachment-card", "message"],
};

export default docs;
