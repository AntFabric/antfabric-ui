import type { VariantSpec } from "../../variants";

/**
 * FileViewer: a large dialog that previews a file a conversation holds: an image, a PDF, or, for anything else (and an image that failed to
 * load), a no-preview panel with a download. Drawn from the kit's Dialog (its panel, title, description and close), Button and Empty.
 *
 * - `file-viewer`: the Dialog's panel, over its own, at a viewer's width (800, never past the window).
 * - `file-viewer-header`: the strip over the file, under a hairline: the name and the line under it, download and the ✕.
 * - `file-viewer-heading`: the name over the line under it, taking the room the buttons leave.
 * - `file-viewer-title`: the file's name (the DialogTitle), on one line. `file-viewer-meta`: the type, the size and who shared it when (the
 *   DialogDescription), on one line.
 * - `file-viewer-download`, `file-viewer-close`: icon Buttons.
 * - `file-viewer-stage`: where the file is drawn, on the recessed fill, 480 tall, the file centred in it.
 * - `file-viewer-image`: the image, fitted inside the stage whole. `file-viewer-frame`: the PDF, in the browser's own viewer, across the stage.
 * - `file-viewer-empty`: the no-preview panel (an Empty) in the stage.
 */
export const fileViewerSpec = {
  slots: {
    "file-viewer": "w-200",
    "file-viewer-header": "flex flex-row items-center box-border min-w-0 gap-1 ps-4 pe-2 py-3 border-0 border-b border-solid border-border",
    "file-viewer-heading": "flex flex-col flex-1 box-border min-w-0",
    "file-viewer-title": "text-title font-semibold tracking-normal",
    "file-viewer-meta": "mt-0.5",
    "file-viewer-download": "shrink-0",
    "file-viewer-close": "shrink-0",
    "file-viewer-stage": "flex flex-col items-center justify-center box-border min-w-0 h-120 mobile:h-auto p-4 bg-recessed overflow-hidden",
    "file-viewer-image": "block min-w-0 max-w-full max-h-full object-contain rounded-control",
    "file-viewer-frame": "block box-border w-full h-full mobile:h-auto border border-solid border-border rounded-control bg-card",
    "file-viewer-empty": "self-stretch",
  },
} as const satisfies VariantSpec;
