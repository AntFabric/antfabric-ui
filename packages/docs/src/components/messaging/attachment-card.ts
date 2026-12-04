import { attachmentPdfPage, attachmentVideoPoster, toastProps } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "attachment-card",
  name: "Attachment card",
  category: "messaging",
  level: "molecule",
  status: "beta",
  description: "What a message carries besides words: a file with its type and size (or a picture of it, such as a PDF's first page or a video's poster), an image thumbnail, a link preview, or a voice note. Uploading, paused and failed states live on the card itself, and compact is the staged chip inside the composer.",
  props: {},
  kind: "pattern",
  parts: {
    root: {
      slot: "attachment-card",
      element: "div",
      description: "The card's root: it holds one of the five cards (a file, an image, a link preview, a voice note, or the compact chip) at its own width. Composed from Button (download, cancel, retry, remove, play) and Icon; every other part is its own data-slot (attachment-card-file-card, -file-open, -badge, -file-name, -meta, -track, -fill, -image-card, -image, -scrim, -failed-overlay, -thumbnail, -thumbnail-badge, -thumbnail-caption, -poster-scrim, -poster-play, -poster-duration, -link-card, -link-open, -link-thumb, -voice-card, -wave, -bar, -chip, \u2026).",
      required: true,
      props: {
        kind: {
          type: "enum",
          options: ["file", "image", "link", "voice"],
          default: "file",
        },
        name: {
          type: "string",
          default: "",
          sample: "Q4-release-checklist.pdf",
          description: "File name as uploaded. Also the accessible name's subject.",
        },
        fileType: {
          type: "enum",
          options: ["pdf", "doc", "sheet", "deck", "image", "video", "audio", "archive", "code", "other"],
          default: "other",
          sample: "pdf",
          description: "The family, from content type then extension. Picks the badge colours (desktop/web letters) and the glyph (mobile).",
        },
        badge: {
          type: "string",
          default: "",
          sample: "PDF",
          description: "Up to five letters on the desktop/web badge: PDF, DOCX, XLSX, KEY, ZIP, TS.",
        },
        badgeIcon: {
          type: "boolean",
          default: false,
          description: "The desktop/web badge draws the family's icon (attachmentGlyph[fileType] from @antfabric/ui-core, in attachment-card-badge-icon) instead of the letters, in the same family colours; on the file card and the staged chip. The phone's badge always draws the icon, so it accepts this and draws the same either way.",
        },
        typeLabel: {
          type: "string",
          default: "",
          sample: "PDF document",
          description: "Human type name for the meta line.",
        },
        size: {
          type: "string",
          default: "",
          sample: "2.4 MB",
          description: "Formatted size. Empty while the metadata is still loading.",
        },
        status: {
          type: "enum",
          options: ["ready", "uploading", "paused", "failed"],
          default: "ready",
          description: "uploading shows progress; paused is a stalled upload (offline or backgrounded) that resumes on its own; failed shows the error and, when the card has a handler (onRetry or onStatusChange), Retry.",
        },
        progress: {
          type: "number",
          default: 0,
          sample: 64,
          description: "Upload percent, 0–100.",
        },
        error: {
          type: "string",
          default: "",
          description: "Shown when status is failed: the upload's own reason, as the app words it (the file card's line, its name and the announcement). Empty reads strings `error`. The staged chip (compact) shows it in place of \"Didn't upload\", clamped to its two lines, with the whole reason as the line's tooltip (web) or label (mobile); without it the chip says \"Didn't upload\". Message and Composer pass an attachment's `error`.",
        },
        src: {
          type: "string",
          default: "",
          sample: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 400'><rect width='640' height='400' fill='%23f3efe9'/><rect x='32' y='32' width='576' height='44' rx='10' fill='%23ffffff'/><rect x='48' y='48' width='120' height='12' rx='6' fill='%23fe4632'/><rect x='32' y='96' width='272' height='272' rx='14' fill='%23ffffff'/><rect x='336' y='96' width='272' height='128' rx='14' fill='%239fa6ff'/><rect x='336' y='240' width='272' height='128' rx='14' fill='%23ffffff'/><rect x='56' y='124' width='180' height='14' rx='7' fill='%230e1828'/><rect x='56' y='150' width='220' height='10' rx='5' fill='%23c9c4bd'/><rect x='56' y='170' width='200' height='10' rx='5' fill='%23c9c4bd'/></svg>",
          description: "Image thumbnail, or the link preview's image. A server-rendered thumbnail, never the full file. A file's own picture (a PDF's first page, a video's poster) is `thumbnail`.",
        },
        thumbnail: {
          type: "string",
          default: "",
          description: "A picture of a file that is not an image, as a server renders it: a PDF's or a document's first page, a video's poster frame. With it, a ready file card is drawn in the image card's frame (its attachment-card-image-card, -image-open and -image parts, so the classes that size an image card size it too): the picture, the file's badge on its top corner (attachment-card-thumbnail-badge), and the name with the type and size under it (attachment-card-thumbnail-caption). The whole card is one press that calls onOpen, named \"Preview <name>\" (desktop/web) or \"<name>, <size> · <badge>. Open\" (mobile). With fileType video it is a poster: a round play disc on a scrim in the middle (attachment-card-poster-scrim, -poster-play) and `duration` on the bottom corner (attachment-card-poster-duration), and the press is named \"Play <name>, <duration>\". A file still uploading, paused or failed, a picture that will not load, and the staged chip (compact) draw as they do without it. Pass PNG, JPEG or WebP: the phone's Image does not draw SVG.",
        },
        title: {
          type: "string",
          default: "",
          sample: "Release train: Q4 cut-over plan",
          description: "Link preview title (og:title).",
        },
        domain: {
          type: "string",
          default: "",
          sample: "github.com",
          description: "Link preview site, shown above the title so a reader sees where the link goes before the page's own claim.",
        },
        description: {
          type: "string",
          default: "",
          sample: "Freeze on 12 November, staging soak for 48 hours, then the mobile and desktop builds ship together.",
          description: "Link preview description (og:description), two lines at most.",
        },
        url: {
          type: "string",
          default: "",
          sample: "https://github.com/antfabric/platform/pull/4127",
        },
        duration: {
          type: "string",
          default: "",
          sample: "0:42",
          description: "Voice note length, or a video's: drawn on the corner of its `thumbnail` poster and added to the press's name.",
        },
        waveform: {
          type: "array",
          default: [],
          sample: [
            8,
            14,
            20,
            12,
            24,
            18,
            10,
            16,
            26,
            20,
            12,
            8,
            18,
            22,
            14,
            10,
            20,
            24,
            16,
            12,
            8,
            14,
            18,
            10,
            6,
            12,
            16,
            8,
          ],
          description: "Bar heights in px (4–28), sampled to fit the width. Drawn, never announced.",
        },
        played: {
          type: "number",
          default: 0,
          description: "How many waveform bars have played; those are coral.",
        },
        playing: {
          type: "boolean",
          default: false,
          description: "The voice note is playing: Pause shows. Play and Pause report it through onPlayingChange, and the app starts or stops the audio.",
        },
        compact: {
          type: "boolean",
          default: false,
          description: "The staged chip in the composer tray: thumbnail or badge, name, size or progress, and Remove.",
        },
        removable: {
          type: "boolean",
          default: false,
          description: "Link preview only: the sender can remove the preview and keep the link.",
        },
        downloadable: {
          type: "boolean",
          default: false,
          platforms: ["web", "desktop"],
          description: "Image card only, once it is ready, and a file card drawn with its `thumbnail`: a Download Button (secondary, icon-sm) on the picture's top corner. On a mouse it shows when the card is hovered or the button has focus; on a touch screen it is always shown. Pressing it calls `onDownload` and does not open the picture. Not drawn on an uploading, paused or failed image, on the staged chip, or on a plain file, link or voice card (a plain file card always has its Download). Its name is \"Download <name>\".",
        },
        onOpen: {
          type: "event",
          description: "Desktop/web: preview (lightbox or file viewer). Mobile: MediaViewer for images, video and previewable files; Share (iOS) or Save to device (Android) for the rest. A ready staged chip's body and a link card's press call it too (the web still follows the link; the phone opens only an http, https or mailto link itself).",
        },
        onDownload: {
          type: "event",
          platforms: ["web", "desktop"],
          description: "Download was pressed: on a ready file card's button, or on a ready image card's or a file's `thumbnail` card's when it is `downloadable`.",
        },
        onStatusChange: {
          type: "event",
          args: "status: AttachmentCardStatus",
          description: "Retry reports the request: called with uploading. The card never moves `status` itself: Retry spins until the app passes the new `status`, `error` or `progress` (or the promise onRetry returns settles), so a retry that fails again offers Retry again. Given this or onRetry, a failed card draws Retry.",
        },
        onRetry: {
          type: "event",
          description: "Retry was pressed on a failed upload: the app starts it again and answers with `status`. Retry spins until it does, or until the promise the handler returns settles. Retry is drawn only when this or onStatusChange is given: with neither, a failed card shows its error and no Retry, since a press would do nothing. Message and Composer pass one only with onAttachmentRetry, and not for an attachment that is `retryable: false`.",
        },
        onPlayingChange: {
          type: "event",
          args: "playing: boolean",
          changes: "playing",
          description: "Called with `playing` as Play or Pause leaves it: the app starts or stops the voice note. Given `playing` too, the button is controlled; on its own it flips itself.",
        },
        onCancel: {
          type: "event",
          description: "Cancel an upload in progress, remove a staged file, or remove a link's preview (Remove preview, web and desktop).",
        },
        className: {
          type: "string",
          description: "Classes over the card's root, merged over its own. A width on it (`w-40`) narrows the card, whose own width is its kind's (file 320, image 360, link 480, voice 300, chip 260; the phone's are smaller). On the phone, through Uniwind.",
        },
        classNames: {
          type: "object",
          description: "Classes per part, by data-slot, merged over each part's own: { attachment-card-file-card, attachment-card-file-open, attachment-card-badge, attachment-card-meta, attachment-card-track, attachment-card-fill, attachment-card-image-card, attachment-card-image-open, attachment-card-image, attachment-card-thumbnail, attachment-card-thumbnail-badge, attachment-card-thumbnail-caption, attachment-card-poster-scrim, attachment-card-poster-play, attachment-card-poster-play-icon, attachment-card-poster-duration, … }. `attachment-card-image-download` is merged onto the image card's Download Button (when `downloadable`), which keeps its own `data-slot=\"button\"`. `attachment-card-image` sizes the picture: the image card's height is a class on it (`h-25` for a 100pt preview), 1.2 fixed it at 225. A file drawn with its `thumbnail` uses the image card's parts, so the same classes size it.",
        },
    },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Drawn from its spec (packages/core/src/variants/messaging/attachment-card.ts): the open target is a <button> (an <a href target=_blank> for a link), hover and focus are CSS variants; Download / Cancel / Retry are the kit's icon Button and Button. The lightbox is the app's, from onOpen.",
      import: "import { AttachmentCard } from \"@antfabric/ui-react\"",
      notes: [
        "Download is a real link to a short-lived signed URL with Content-Disposition: attachment, so the browser's own download UI and ⌘-click both work.",
        "Images lazy-load with explicit width and height so the timeline never reflows when a thumbnail arrives.",
        "Upload progress belongs to the tab: closing the tab mid-upload asks \"Leave site? Changes you made may not be saved.\" via beforeunload.",
      ],
      keyboard: [
        {
          keys: "Enter / Space",
          action: "Opens the preview",
        },
        {
          keys: "Tab",
          action: "Moves from the card to Download / Cancel / Retry",
        },
        {
          keys: "Escape",
          action: "Closes the lightbox and returns focus to the card",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same file as web (one component, desktop density tokens): the 40px letter badge, the middle-truncated name and the kit's icon Button / Button; the preview is the app's, from onOpen.",
      import: "import { AttachmentCard } from \"@antfabric/ui-react\"",
      notes: [
        "The FileRow shape: 40px letter badge in the family colour, name in 13 SemiBold, \"PDF document · 2.4 MB\", a 26px Download. 320 wide, 100% on narrow panes.",
        "Downloads go to the OS Downloads folder through Tauri's dialog/fs plugins and announce themselves with a native notification when the window is not focused.",
        "Files already opened are kept in the app data cache, so they reopen offline; uncached files show \"You're offline. This file will download when you're back.\"",
        "In the catalogue, Retry on a failed upload spins until the app answers (the flows pass `status`), and the voice note's play button toggles `playing` and reports it through onPlayingChange.",
      ],
      keyboard: [
        {
          keys: "Enter / Space",
          action: "Opens the preview",
        },
        {
          keys: "Mod+S",
          action: "In the preview: saves the file (Download)",
        },
        {
          keys: "Escape",
          action: "Closes the preview",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "Pressable + View, the web's spec through Uniwind; React Native <Image> for thumbnails, Linking for a link, the name truncated in the middle with ellipsizeMode; MediaViewer is the app's, from onOpen.",
      import: "import { AttachmentCard } from \"@antfabric/ui-react-native\"",
      notes: [
        "Files: a 40pt recessed squircle with the family glyph tinted (PDF red, sheet green), \"2.4 MB · PDF\" faint.",
        "Images: a 220 × 165 tile. Tap opens MediaViewer with swipe between this message's images and videos, pinch to zoom, swipe down to close.",
        "A ready file's `thumbnail` draws in the same 220-wide frame: the picture with the family glyph on its corner and the name and \"2.4 MB · PDF\" under it; a video's poster adds the play disc and its length. Pass PNG, JPEG or WebP: Image does not draw SVG.",
        "`downloadable` is not applicable on the phone: the image tile draws no button, and pressing the picture opens the viewer, which has Download (Save image).",
        "A file the phone can preview opens in MediaViewer; anything else is Share on iOS and Save to device on Android, and the label says which.",
        "The composer tray chip shows the picture during the upload, not after, so you can still change your mind about the right file.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Opens MediaViewer (images, video, previewable files) or Share / Save to device",
        },
        {
          gesture: "Long press",
          action: "Message actions sheet (with Save image for photos)",
        },
        {
          gesture: "Swipe down in MediaViewer",
          action: "Closes it back to the message",
        },
      ],
    },
  },
  a11y: {
    notes: [
      "File: \"Preview Q4-release-checklist.pdf\" (desktop/web) or \"Q4-release-checklist.pdf, 2.4 MB · PDF. Open\" (mobile): the action is part of the name.",
      "While it is not ready the file card's name carries the state, since a button's children are not read: \"Q4-release-checklist.pdf, uploading, 64%\", \"…upload paused at 64%\", \"…. Upload failed. Check your connection and try again.\" A progressbar sibling (web) or the stop's value (phone) exposes the percent.",
      "A stall or a failure is announced when it happens (assertive for a failure); the percent is not read on every change.",
      "Image: \"Photo, <name>, <size>. Open\". Thumbnails are decorative because the label already names them. A waveform is hidden and the play button carries the duration.",
      "A file drawn with its `thumbnail` keeps its file card's name (\"Preview Q4-release-checklist.pdf\" on desktop/web, \"Q4-release-checklist.pdf, 2.4 MB · PDF. Open\" on the phone); the picture, its badge, the play disc and the length are decorative. A video's poster is one button named for playing it, with its length when `duration` is given: \"Play design-crit-recording.mp4, 12:40\" (the `playName` string, then `duration` as a detail).",
    ],
  },
  examples: [
    {
      name: "File",
      props: {},
    },
    {
      name: "Spreadsheet",
      props: {
        name: "Sprint 42 capacity.xlsx",
        fileType: "sheet",
        badge: "XLSX",
        typeLabel: "Excel spreadsheet",
        size: "86 KB",
      },
    },
    {
      name: "Uploading",
      props: {
        name: "design-crit-recording.mp4",
        fileType: "video",
        badge: "MP4",
        typeLabel: "Video",
        size: "184 MB",
        status: "uploading",
        progress: 64,
      },
    },
    {
      name: "Upload failed",
      props: {
        name: "brand-refresh-v3.key",
        fileType: "deck",
        badge: "KEY",
        typeLabel: "Keynote",
        size: "48 MB",
        status: "failed",
        onRetry: true,
      },
    },
    {
      name: "Image",
      props: {
        kind: "image",
        name: "onboarding-flow.png",
        size: "1.1 MB",
      },
    },
    {
      name: "Image uploading",
      props: {
        kind: "image",
        name: "staging-dashboard.png",
        size: "2.3 MB",
        status: "uploading",
        progress: 72,
      },
    },
    {
      name: "Image upload failed",
      props: {
        kind: "image",
        name: "crash-report-screen.png",
        size: "3.8 MB",
        status: "failed",
        onRetry: true,
      },
    },
    {
      name: "Link preview",
      props: {
        kind: "link",
        removable: true,
      },
    },
    {
      name: "Link without an image",
      props: {
        kind: "link",
        src: "",
        domain: "linear.app",
        title: "PLAT-2291 Composer drops the draft when the socket reconnects",
        description: "",
      },
    },
    {
      name: "Voice note",
      props: {
        kind: "voice",
      },
    },
    {
      name: "Voice note playing",
      props: {
        kind: "voice",
        playing: true,
        played: 11,
        duration: "0:17",
      },
    },
    {
      name: "Staged in the composer",
      props: {
        compact: true,
        name: "release-notes-draft.docx",
        fileType: "doc",
        badge: "DOCX",
        size: "220 KB",
        status: "uploading",
        progress: 38,
      },
    },
    {
      name: "Staged image",
      props: {
        compact: true,
        kind: "image",
        name: "crash-screenshot.png",
        size: "640 KB",
      },
    },
    {
      name: "Icon badge",
      description: "badgeIcon draws the family's icon on the badge instead of its letters, as the phone always does.",
      props: {
        name: "Sprint 42 capacity.xlsx",
        fileType: "sheet",
        badge: "XLSX",
        badgeIcon: true,
        typeLabel: "Excel spreadsheet",
        size: "86 KB",
      },
    },
    {
      name: "Image with download",
      description: "downloadable draws a Download button on a ready image's corner, shown on hover or focus with a mouse and always on a touch screen. It calls onDownload and does not open the picture.",
      platforms: ["web", "desktop"],
      props: {
        kind: "image",
        name: "crash-screenshot.png",
        size: "640 KB",
        downloadable: true,
      },
    },
    {
      name: "File with a thumbnail",
      description: "thumbnail draws a ready file's own picture in the image card's frame, here a PDF's first page: the badge sits on its corner, the name, type and size under it, and the whole card opens the preview.",
      props: {
        thumbnail: attachmentPdfPage,
      },
    },
    {
      name: "Video poster",
      description: "With fileType video the thumbnail is a poster: a play disc on a scrim in the middle and duration on its corner. The card is one press, named \"Play design-crit-recording.mp4, 12:40\".",
      props: {
        name: "design-crit-recording.mp4",
        fileType: "video",
        badge: "MP4",
        typeLabel: "Video",
        size: "184 MB",
        duration: "12:40",
        thumbnail: attachmentVideoPoster,
      },
    },
  ],
  matrix: [
    {
      prop: "kind",
    },
    {
      prop: "status",
      cases: [
        { name: "ready", props: { status: "ready" } },
        { name: "uploading", props: { status: "uploading" } },
        { name: "paused", props: { status: "paused" } },
        { name: "failed", props: { status: "failed", onRetry: true } },
      ],
    },
  ],
  edgeCases: [
    {
      title: "A smaller image in a message",
      platforms: ["web", "desktop", "mobile"],
      handling: "The image card's picture is its own part (data-slot attachment-card-image), sized by a class on it: classNames={{ \"attachment-card-image\": \"h-25\" }} with className=\"w-40\" on the card draws a 160 by 100 preview. 1.2 fixed the picture at 360 by 225, which a message could not change. The image fills the card's width and crops to cover.",
    },
    {
      title: "A very long file name",
      platforms: ["web", "desktop", "mobile"],
      handling: "One line. The kit truncates in the middle so the extension survives (\"platform-eng-incident-…-final-v12.pdf\"). The full name is the title tooltip and part of the accessible name.",
      example: {
        name: "Long name",
        props: {
          name: "platform-eng-incident-postmortem-2026-10-27-database-failover-final-v12.pdf",
        },
        width: 320,
      },
    },
    {
      title: "Offline mid-upload",
      platforms: ["web", "desktop", "mobile"],
      handling: "The upload pauses rather than fails: the bar turns amber, the line says it will resume on its own, and it does when the socket returns (resumable chunks). Send stays disabled until it finishes, and the draft is kept.",
      example: {
        name: "Paused",
        props: {
          status: "paused",
          progress: 41,
          name: "q4-roadmap.pdf",
          size: "12 MB",
        },
      },
    },
    {
      title: "Slow upload",
      platforms: ["web", "desktop", "mobile"],
      handling: "The percentage keeps moving. After 8 s without progress the line reads \"Still uploading… 64% of 184 MB\" and Cancel stays available. A large file goes up on pick, not on send, so Enter never feels broken.",
    },
    {
      title: "Retry after a failure",
      platforms: ["web", "desktop", "mobile"],
      handling: "Retry resumes from the last confirmed chunk and turns the card back to uploading in the same place; it cannot create a second copy because the upload id is reused. Pressing Retry twice is ignored while the first attempt is starting.",
    },
    {
      title: "A failure that retrying cannot fix",
      platforms: ["web", "desktop", "mobile"],
      handling: "Retry is drawn only when the card has a handler (onRetry or onStatusChange): a button that did nothing is never shown. Message and Composer pass one only when the app gives onAttachmentRetry and the attachment is not `retryable: false`, which the app sets when trying again cannot help (a file type the server refuses). The failed state is otherwise the same: the file card shows the app's `error` and carries it in its name, the image's overlay its title, and the staged chip the app's `error` in place of \"Didn't upload\" (here, as the composer's tray draws it), with its ×, so the file can still be removed and the sender sees why.",
      example: {
        name: "Staged, failed, nothing to retry",
        props: {
          compact: true,
          name: "android-release-4.12.apk",
          fileType: "archive",
          badge: "APK",
          typeLabel: "Android package",
          size: "86 MB",
          status: "failed",
          error: "This file type can't be shared here. Send a link to it instead.",
        },
      },
    },
    {
      title: "File refused before it starts",
      platforms: ["web", "desktop", "mobile"],
      handling: "Over the workspace's size limit, or a blocked type: the file is refused at pick time with a toast that names the limit, and no card is created. Nothing is half-uploaded.",
    },
    {
      title: "Image will not load",
      platforms: ["web", "desktop", "mobile"],
      handling: "A thumbnail that 404s or fails to decode falls back to the file card with the image badge, so the file can still be downloaded. A file's own `thumbnail` that will not load draws its file card, as it would without one. A deleted or no-longer-shared file shows \"This file is no longer available\" with no actions.",
    },
    {
      title: "A file with a thumbnail that is still uploading",
      platforms: ["web", "desktop", "mobile"],
      handling: "The picture is drawn only once the file is ready. While it uploads, is paused or failed, the card is the file card with its bar, Cancel and Retry, as without a thumbnail; the staged chip in the composer never draws it.",
      example: {
        name: "Uploading, with a thumbnail",
        props: {
          thumbnail: attachmentPdfPage,
          status: "uploading",
          progress: 64,
        },
      },
    },
    {
      title: "A staged file is pressed",
      platforms: ["web", "desktop", "mobile"],
      handling: "Once a staged chip is ready, its thumbnail or badge and name are one button that calls onOpen, so the sender can check the file before sending. While it uploads, is paused or failed, the body is not a button: Cancel (Remove once it has failed) and, with a retry handler, Retry are the chip's controls.",
      example: {
        name: "Staged and ready",
        props: { compact: true, name: "q3-roadmap.pdf", fileType: "pdf", badge: "PDF", size: "2.4 MB", status: "ready" },
      },
    },
    {
      title: "A link that is not a web or mail link",
      platforms: ["mobile"],
      handling: "A press on a link card calls onOpen; the card opens the link itself only for http, https and mailto, so a message carrying another scheme (an app deep link, tel:, a file path) opens nothing unless the app does it from onOpen.",
    },
    {
      title: "Link preview from an untrusted page",
      platforms: ["web", "desktop", "mobile"],
      handling: "The domain is printed first and is the real destination (after redirects), not the page's claimed site. Previews are fetched server-side, images are proxied, and nothing autoplays. If the fetch fails there is no card, only the link in the text.",
    },
    {
      title: "Voice note while the phone is locked",
      platforms: ["mobile"],
      handling: "Playback continues with the screen locked and shows on the lock screen's now-playing controls; it pauses when headphones are unplugged. Recording needs the microphone permission — see composer.",
    },
    {
      title: "Dark mode",
      platforms: ["web", "desktop", "mobile"],
      handling: "Badge colours switch to their dark soft pairs; a pale screenshot on a dark card keeps its hairline edge so it does not read as a hole in the surface.",
    },
  ],
  related: ["message", "composer", "file-viewer"],
  flows: [
    {
      id: "upload-before-send",
      title: "Attach a file: it uploads before you send",
      description: "A file starts uploading the moment it is picked, so Send is usually instant by the time the words are typed. The chip in the composer shows how far it has got, a dropped connection pauses it rather than failing it, and Retry carries on from where it stopped.",
      platforms: ["web", "desktop", "mobile"],
      steps: [
        {
          kind: "trigger",
          title: "A file is picked",
          detail: "Attach files, a paste or a drop on web and desktop; on the phone, + opens Add to your message (Upload File, Upload Image, Take Photo). A file over the size limit, or of a blocked type, is refused at once and no chip is made.",
        },
        {
          kind: "effect",
          title: "Each file starts uploading at once",
          detail: "attachFiles starts a resumable upload per file and keeps a row for it in the store. chUploading counts the rows still going, and that is what holds Send.",
          code: "backend.channels.uploadAssetResumable(input.file, { onChange, onDone }, { type: 'channel', id: channelId }, 'chat_attachment')",
          platforms: ["desktop"],
        },
        {
          kind: "effect",
          title: "Each file starts uploading at once",
          detail: "useAttachmentDraft adds a tray item per file and uploads it straight away. Send carries only the asset ids that landed.",
          code: "void uploadChannelAttachment({ uri, filename, contentType, channelId, onProgress: (fraction) => patch(item.key, { progress: fraction }) })",
          platforms: ["mobile"],
        },
        {
          kind: "effect",
          title: "Each file starts uploading at once",
          detail: "A resumable upload per file, its progress held beside the draft. Closing the tab mid-upload asks first, through beforeunload.",
          code: "const upload = useMutation({ mutationFn: (file) => uploadResumable(file, { onProgress }) })",
          platforms: ["web"],
        },
        {
          kind: "state",
          title: "The chip counts up, and Send waits",
          detail: "\"38% of 220 KB\" over a coral bar. It never says 100% until the server has the whole file. Send stays dim, and the line under the box says Waiting for the upload to finish.",
          code: "percentOf(row)  // Math.min(99, Math.floor((row.sentBytes / row.sizeBytes) * 100)) until done",
        },
        {
          kind: "state",
          title: "The connection drops: paused, not failed",
          detail: "A transport failure stops at the last confirmed chunk and says \"Internet connection lost. Upload paused.\" The bar turns amber, and the upload carries on by itself when the connection comes back.",
          code: "this.emit('paused', OFFLINE_MESSAGE, this.confirmedBytes)",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "A refusal fails it",
          detail: "The chip turns crimson, Didn't upload, and the reason is said once in a sentence. Send holds until it is retried or removed, and the line under the box says \"Remove or retry the file that couldn't upload\": the message never goes without it. The other files stay staged.",
          code: "this.emit('failed', refusalSentence(thrown, this.file.name), this.confirmedBytes)  ·  patch(item.key, { status: 'failed' })",
        },
        {
          kind: "trigger",
          title: "Retry is pressed",
          detail: "A second press while it is starting is ignored.",
        },
        {
          kind: "event",
          title: "onRetry() fires",
          detail: "The upload resumes from the last chunk the server confirmed, under the same upload id, so it can't make a second copy.",
          code: "onRetry?.()  // a.resumeUpload(uploadId) → handleFor(uploadId)?.resume()",
        },
        {
          kind: "state",
          title: "Uploading again, from where it stopped",
          detail: "The chip goes back to its bar in the same place; nothing is uploaded twice.",
        },
        {
          kind: "result",
          title: "Ready: the size shows, and Send lights up",
          detail: "The asset id is staged on the draft, and the message carries it when it is sent. A draft can be files and no words.",
          code: "onDone: (asset) => input.stage(asset)  // chFiles[key] = [...files, { asset_id: asset.asset_id }]",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                },
              },
            ],
          },
        },
        {
          step: 4,
          hold: 1500,
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  attachmentsLoading: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "uploading",
                      progress: 38,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1600,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  attachmentsLoading: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "paused",
                      progress: 41,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 6,
          hold: 1600,
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  onAttachmentRetry: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "failed",
                      progress: 41,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 7,
          press: "Retry release-notes-4.12.docx",
          hold: 900,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  onAttachmentRetry: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "failed",
                      progress: 41,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 7,
          press: "Retry release-notes-4.12.docx",
          hold: 900,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  onAttachmentRetry: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "failed",
                      progress: 41,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 9,
          hold: 1400,
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  attachmentsLoading: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "uploading",
                      progress: 72,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 10,
          hold: 1800,
          scene: {
            el: "view",
            style: {
              width: 640,
            },
            children: [
              {
                el: "component",
                use: "composer",
                props: {
                  value: "Release notes for 4.12 — comments by Thursday, please.",
                  focused: true,
                  attachments: [
                    {
                      kind: "file",
                      name: "release-notes-4.12.docx",
                      fileType: "doc",
                      badge: "DOCX",
                      size: "220 KB",
                      status: "ready",
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: "download-a-file",
      title: "Download a file from a message",
      description: "Download saves the file without opening it, and a toast says where it went. Pressing the card itself opens the preview instead.",
      platforms: ["web", "desktop"],
      steps: [
        {
          kind: "data",
          title: "The card reads the asset's details",
          detail: "Name, type and size come from the asset record, read once per asset and kept in the store, so a channel full of files doesn't ask twice.",
          code: "backend.channels.asset(assetId).then((asset) => set((s) => ({ assets: { ...s.assets, [assetId]: asset } })))",
        },
        {
          kind: "trigger",
          title: "Download is pressed",
          detail: "Or Mod+S in the preview.",
        },
        {
          kind: "event",
          title: "onDownload() fires",
          code: "onDownload?.()  // const download = (): void => a.downloadAttachment(assetId)",
        },
        {
          kind: "effect",
          title: "The file is fetched and saved",
          detail: "The desktop writes it to Downloads through the OS. The web links to a short-lived signed URL with Content-Disposition: attachment, so the browser's own download bar shows it.",
          code: "backend.channels.assetBlob(assetId).then((blob) => deliverDownload(blob, name))",
        },
        {
          kind: "motion",
          title: "A toast rises at the bottom",
          enter: "rise",
        },
        {
          kind: "result",
          title: "Saved “Q4-release-checklist.pdf” to Downloads",
          detail: "If it can't be fetched, the toast says \"That file could not be downloaded.\", or the server's own reason when there is one.",
          code: "showToast(`Saved “${name}” to Downloads`)",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 460,
              minHeight: 220,
              padding: "$space.lg",
            },
            children: [
              {
                el: "component",
                use: "attachment-card",
                props: {},
              },
            ],
          },
        },
        {
          step: 1,
          press: "Download Q4-release-checklist.pdf",
          hold: 900,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 460,
              minHeight: 220,
              padding: "$space.lg",
            },
            children: [
              {
                el: "component",
                use: "attachment-card",
                props: {},
              },
            ],
          },
        },
        {
          step: 4,
          hold: 1900,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 460,
              minHeight: 220,
              padding: "$space.lg",
            },
            children: [
              {
                el: "component",
                use: "attachment-card",
                props: {},
              },
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  bottom: 16,
                  alignSelf: "center",
                },
                props: toastProps({
                  message: "Saved “Q4-release-checklist.pdf” to Downloads",
                  tone: "success",
                  dismissible: false,
                }),
              },
            ],
          },
        },
      ],
    },
  ],
};

export default docs;
