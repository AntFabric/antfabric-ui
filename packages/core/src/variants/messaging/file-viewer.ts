import type { VariantSpec } from "../../variants";

/**
 * FileViewer: one file opened over the page, on the kit's Dialog. Web and desktop draw the Dialog's scrim and panel (`dialog-overlay`,
 * `dialog-content`), and the parts below over them; the phone draws the Dialog's bottom sheet with the parts inside it.
 *
 * - `file-viewer`: the panel (merged over `dialog-content`), wider than a form dialog: `w-200` (800), capped by `max-w-full` at the portalled scrim's content box (the window less the scrim's `p-6`), so a narrow window never scrolls sideways.
 * - `file-viewer-header`: the strip over the file: its name and meta, the stepper, Download and Close, parted from the body by a hairline.
 * - `detailed` adds, in the header, `file-viewer-icon` (a `size-9` muted tile before the name, the control radius) holding the file family's glyph
 *   `file-viewer-icon-glyph` (`size-4.5`, 18), and, on web and desktop, a labelled Download Button (the same `file-viewer-download` key) followed by
 *   `file-viewer-divider` (a decorative vertical Separator) before Close. Under the empty state's text it adds `file-viewer-empty-hint`.
 * - `file-viewer-titles`: the name over the meta, taking the room the buttons leave.
 * - `file-viewer-name`, `file-viewer-meta`: the file name (merged over `dialog-title`, so it is the dialog's name) and its type and size (over
 *   `dialog-description`), one line each, truncated.
 * - `file-viewer-stepper`, `file-viewer-counter`: with several files, the steps and "2 of 5" between them.
 * - The header's buttons (Previous, Next, Download, Close) are the kit's ghost icon Buttons, which keep their own `data-slot="button"`; a
 *   product's classes reach them through the `classNames` keys `file-viewer-prev`, `-next`, `-download` and `-close`, merged onto the Button,
 *   as Composer's buttons are. A step at either end is `aria-disabled` (it keeps focus) and drawn faded (`fileViewerButtons.step`).
 * - `zoomable` adds, in the header before Download and only while an image is shown (web and desktop), `file-viewer-zoom`: Zoom out, the level
 *   (`file-viewer-zoom-level`, "100%", in tabular figures with room for "400%" so the buttons stay put) and Zoom in, then Fit. They are the
 *   stepper's ghost icon Buttons, reached through the `classNames` keys `file-viewer-zoom-out`, `-zoom-in` and `-fit`; one at its limit is
 *   `aria-disabled` and faded (`fileViewerButtons.step`), and Fit is `aria-pressed` (the Button's toggled-on wash) while the image is fitted.
 * - `file-viewer-body`: the stage the file is drawn on, `h-140` (560) on a muted fill (`mobile:h-90`, 360, rounded, on the phone).
 * - `file-viewer-image`: an image, fitted inside the stage. `file-viewer-frame`: a PDF in an iframe, filling it (web and desktop).
 * - `file-viewer-video`: a video with the browser's own controls, fitted inside the stage as an image is (web and desktop).
 * - `file-viewer-empty`, `file-viewer-empty-icon`, `file-viewer-empty-text`: no preview (a type the viewer does not draw, or one that would
 *   not load): a file glyph, the words, and the Download button under them.
 */
export const fileViewerSpec = {
  slots: {
    "file-viewer": "w-200 max-w-full mobile:w-full",
    "file-viewer-header":
      "flex flex-row items-center box-border min-w-0 relative gap-2 ps-4 pe-2 py-2 border-b border-b-border mobile:ps-0 mobile:pe-0 mobile:pt-0 mobile:pb-3",
    "file-viewer-icon": "flex flex-col items-center justify-center box-border relative shrink-0 size-9 rounded-control bg-muted",
    "file-viewer-icon-glyph": "block shrink-0 size-4.5 text-muted-foreground",
    "file-viewer-divider": "self-center shrink-0 h-5",
    "file-viewer-titles": "flex flex-col box-border min-w-0 relative flex-1",
    "file-viewer-name": "font-sans text-body-sm font-semibold text-foreground-strong",
    "file-viewer-meta": "mt-0.5 text-size-caption text-foreground-subtle",
    "file-viewer-stepper": "flex flex-row items-center box-border min-w-0 shrink-0 gap-0.5",
    "file-viewer-counter": "px-1 text-size-caption font-medium text-muted-foreground",
    "file-viewer-zoom": "flex flex-row items-center box-border min-w-0 shrink-0 gap-0.5",
    "file-viewer-zoom-level": "min-w-10 px-1 text-center text-size-caption font-medium tabular-nums text-muted-foreground",
    "file-viewer-body":
      "flex flex-col items-center justify-center box-border min-w-0 relative h-140 overflow-hidden bg-muted mobile:h-90 mobile:mt-3 mobile:rounded-card",
    "file-viewer-image": "block max-w-full max-h-full object-contain",
    "file-viewer-frame": "block w-full h-140 border-0 bg-card",
    "file-viewer-video": "block max-w-full max-h-full object-contain focus-visible:shadow-focus",
    "file-viewer-empty": "flex flex-col items-center justify-center box-border min-w-0 gap-3 p-6 text-center",
    "file-viewer-empty-icon": "block shrink-0 size-10 text-foreground-faint",
    "file-viewer-empty-text": "block m-0 text-body-sm font-medium text-muted-foreground",
    "file-viewer-empty-hint": "block m-0 -mt-2 text-size-caption text-muted-foreground",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;

/**
 * What the kit's Buttons in the viewer take over their own classes: `center`, because a Button keeps to its start on the cross axis (so it does not
 * stretch in a column) and the header's row and the no-preview column centre theirs; a step at either end, still focusable (`aria-disabled`, which a Button
 * does not draw itself), faded and inert. Web and desktop; the phone's step is `disabled`, which its Button draws.
 */
export const fileViewerButtons = {
  slots: {
    step: "aria-disabled:opacity-disabled aria-disabled:cursor-not-allowed",
    center: "self-center",
  },
} as const satisfies VariantSpec;

/**
 * What a zoomable image's stage and the image take over their own classes (FileViewer `zoomable`, web and desktop), by what the person is
 * doing: the stage keeps the pointer for itself (no browser pan or pinch, no text selection), shows the open hand while the zoomed image can
 * be dragged (`grab`) and the closed one while it is (`grabbing`); the image glides to a level a button or a key picks (`glide`; reduced
 * motion turns it off), and follows a drag, the wheel or a pinch at once.
 */
export const fileViewerZoom = {
  slots: {
    stage: "touch-none select-none",
    grab: "cursor-grab",
    grabbing: "cursor-grabbing",
    glide: "transition-turn",
  },
} as const satisfies VariantSpec;

/**
 * The phone's image, sized to the stage: an Image takes its size, and its fit is the `resizeMode` prop. With `zoomable` on iOS the image sits
 * in a ScrollView of the stage's size (`zoom`), whose pinch the system draws. `center` is for the header's and the no-preview state's Buttons, which
 * would otherwise keep to the start of the cross axis.
 */
export const fileViewerPhone = {
  slots: {
    image: "w-full h-90",
    zoom: "w-full h-90",
    center: "self-center",
  },
} as const satisfies VariantSpec;
