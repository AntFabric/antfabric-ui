import type { VariantSpec } from "../../variants";

/**
 * FileTrigger: the app's own control (a Button) that opens the system's file picker, and the kit's file input it opens. Web and desktop only:
 * on the phone an app opens its platform's picker itself.
 *
 * - `file-trigger`: the root, a <span> that takes no box of its own (`contents`), so the control inside lays out as if it stood alone in its
 *   row, toolbar or field.
 * - `file-trigger-input`: the `<input type="file">`, never drawn (`hidden`): out of the layout, the tab order and the accessibility tree. The
 *   control's press opens it.
 */
export const fileTriggerSpec = {
  slots: {
    "file-trigger": "contents",
    "file-trigger-input": "hidden",
  },
} as const satisfies VariantSpec;
