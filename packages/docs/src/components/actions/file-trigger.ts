import type { ComponentDocs, Scene } from "../../types";

/** The app's control inside the trigger: a secondary Button with its icon and words. */
const control = (icon: string, words: string, extra: Record<string, unknown> = {}): Scene[] => [
  { el: "component", use: "button", props: { variant: "secondary", ...extra, children: [{ el: "icon", icon }, words] } },
];

const docs: ComponentDocs = {
  id: "file-trigger",
  name: "FileTrigger",
  category: "actions",
  level: "atom",
  status: "draft",
  kind: "primitive",
  description:
    "Opens the system's file picker from the app's own control, a Button: `<FileTrigger accept=\"image/*,.pdf\" multiple onSelect={…}><Button>Attach</Button></FileTrigger>`. It draws the kit's hidden file input beside the control, so an app never writes one; choosing calls onSelect with the files as a list and empties the input, so the same file can be chosen again. Web and desktop.",
  props: {},
  parts: {
    root: {
      slot: "file-trigger",
      element: "span",
      primitive: "radix-ui#Slot.Root",
      required: true,
      description:
        "A <span> that takes no box (`contents`) around the control and the input: the control lays out as if it stood alone. The control gets the press (Radix's Slot adds it to the one child, after the child's own handler) and `disabled`; it keeps its own name, role and focus.",
      props: {
        children: {
          type: "node",
          required: true,
          sample: control("paperclip", "Attach files"),
          description: "The one control that opens the picker, usually a Button (an icon Button needs its aria-label). Its own onClick runs first; calling preventDefault there keeps the picker shut.",
        },
        accept: {
          type: "string",
          sample: "image/*,.pdf",
          description: "The file types the picker offers, as the input's accept: MIME types and extensions (\"image/*,.pdf\"). Left out, any file. The picker only suggests: check the type of what arrives.",
        },
        multiple: {
          type: "boolean",
          default: false,
          description: "More than one file at a time. Off, onSelect still gets a list, of one.",
        },
        directory: {
          type: "boolean",
          default: false,
          description: "A whole folder instead of files (webkitdirectory): every file in it, its subfolders included, each with its webkitRelativePath.",
        },
        disabled: {
          type: "boolean",
          default: false,
          description: "The control is given disabled and the picker does not open.",
        },
        onSelect: {
          type: "event",
          args: "files: File[]",
          platforms: ["web", "desktop"],
          description: "Files were chosen, as a list in the order the picker gave them. Not called when the picker is cancelled. The app reads, uploads or stages them (a Composer's attachments).",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over its own. It takes no box (`contents`): a class that gives it one (`flex`) makes it a box again.",
        },
      },
    },
    input: {
      slot: "file-trigger-input",
      element: "input",
      internal: true,
      description: "The <input type=\"file\"> the control opens: never drawn (`hidden`), out of the tab order and hidden from assistive tech. Emptied after every choice.",
      props: {},
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix's Slot on the app's control and a hidden <input type=\"file\">; classes from the shared spec (packages/core/src/variants/actions/file-trigger.ts)",
      import: "import { FileTrigger } from \"@antfabric/ui-react\"",
      notes: [
        "The picker opens from the control's click, so Enter and Space on a focused Button open it too, and the browser counts it as the person's own gesture.",
        "accept filters the picker but not a drop or a determined person: check each File's type and size before using it.",
      ],
      keyboard: [{ keys: "Enter", action: "On the control: opens the picker" }, { keys: "Space", action: "On the control: opens the picker" }],
    },
    desktop: {
      status: "ready",
      base: "The same Slot and hidden input as web; the webview opens the operating system's own file dialog",
      import: "import { FileTrigger } from \"@antfabric/ui-react\"",
      notes: ["A desktop app that needs paths rather than File objects (to watch a folder, say) calls its shell's dialog API instead."],
    },
    mobile: {
      status: "not-applicable",
      alternative: "A phone app opens its platform's own picker (the photo library, the camera, the Files sheet) from its Button's onPress, through the picker module it uses; the kit draws no file input there.",
    },
  },
  a11y: {
    notes: [
      "The control is what a person reaches and hears: it keeps its own role, name and focus ring. Name an icon-only Button (\"Attach files\").",
      "The file input is display: none, tabindex -1 and aria-hidden, so it is never a second tab stop or a stray \"Choose file\" in the accessibility tree.",
      "What was chosen is the app's to say: show the files (AttachmentCard) or announce how many were added.",
    ],
  },
  examples: [
    {
      name: "A single image",
      description: "A profile photo: one image, any image type.",
      props: { accept: "image/*", children: control("image", "Upload a photo") },
    },
    {
      name: "Several files",
      description: "A message's attachments: images and PDFs, as many as the person picks.",
      props: { accept: "image/*,.pdf", multiple: true, children: control("paperclip", "Attach files") },
    },
    {
      name: "Disabled",
      description: "Offline: the control is disabled and the picker stays shut.",
      props: { multiple: true, disabled: true, children: control("paperclip", "Attach files") },
    },
  ],
  edgeCases: [
    {
      title: "The same file twice",
      platforms: ["web", "desktop"],
      handling: "The input is emptied after each choice, so choosing the file that was just chosen (after removing it from the draft) calls onSelect again instead of nothing.",
    },
    {
      title: "The picker is cancelled",
      platforms: ["web", "desktop"],
      handling: "Nothing is called and nothing changes; focus goes back to the control, as the browser returns it.",
    },
    {
      title: "A whole folder",
      platforms: ["web", "desktop"],
      handling: "With directory the picker chooses a folder and onSelect gets every file in it, subfolders included; each File's webkitRelativePath says where it was. A folder with no files calls nothing.",
      example: { name: "Upload a folder", props: { directory: true, children: control("folder-up", "Upload a folder") } },
    },
    {
      title: "The control keeps the picker shut",
      platforms: ["web", "desktop"],
      handling: "The control's own onClick runs first: calling event.preventDefault() there (a limit already reached, a sign-in needed first) keeps the picker shut.",
    },
  ],
  related: ["button", "composer", "attachment-card"],
};

export default docs;
