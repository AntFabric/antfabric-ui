import { textFieldAtRest } from "../field-scenes";
import type { Scene } from "../types";

/** The app's quick reactions, in order: ContextMenu's `quickReactions`, which also double as "frequently used" at the top of the phone's emoji panel. None is yours yet (`picked` is empty). */
export const QUICK_REACTIONS: string[] = ["👍", "❤️", "😂", "🎉", "👀", "✅"];

/** What AntFabric's ContextMenu says about itself: the reactions, the rows' name and (phone) the sheet's title. A screen spreads it. */
export const CONTEXT_MENU_SAMPLE = { quickReactions: QUICK_REACTIONS, label: "Message actions", title: "Message" };

/** CommandPalette's filters under the field: AntFabric's kinds of result. `All` is the resting state. */
export const COMMAND_PALETTE_FILTERS = ["All", "People", "Channels", "Projects", "Meetings"];

/* ---------- Dialog and AlertDialog, as part scenes ---------- */

/** What a 1.2 Dialog said, as the words and choices a 2.0 composition draws: the samples and examples of both dialogs are written in it. */
export interface DialogWords {
  title: string;
  /** A form's line under its title (DialogDescription). */
  subtitle?: string;
  /** What will be lost (AlertDialogDescription). */
  body?: string;
  /** The AlertDialogMedia glyph; "" draws no tile. */
  icon?: string;
  /** danger: the destructive action; primary: the brand fill. */
  tone?: "danger" | "primary";
  confirmLabel: string;
  cancelLabel?: string;
  /** The action spins (its `loading`). */
  loading?: boolean;
  /** An error line above the footer. */
  error?: string;
  /** Fields, between the description and the footer. */
  children?: Scene[];
  /** The phone's keyboard is up (the content's `keyboard`, a stand-in in the catalogue). */
  keyboard?: boolean;
  /** The action's shortcut, a Kbd after its words (the web's `Mod+Enter`; the phone has no Kbd). */
  shortcut?: boolean;
}

const part = (use: string, props: Record<string, unknown> = {}, children?: Scene[]): Scene => ({ el: "component", use, props, ...(children ? { children } : {}) });

/** The confirm 1.2 drew with `kind="confirm"`, as AlertDialog parts: the root's `children`. */
export function alertDialogScene(w: DialogWords): Scene[] {
  const { icon = "trash-2", tone = "danger", cancelLabel = "Cancel" } = w;
  return [
    part("alert-dialog.content", { accessibilityLabel: w.title, ...(w.keyboard ? { keyboard: true } : {}) }, [
      part("alert-dialog.header", {}, [...(icon ? [part("alert-dialog.media", {}, [{ el: "icon", icon }])] : []), part("alert-dialog.title", { children: w.title })]),
      part("alert-dialog.body", {}, [...(w.body ? [part("alert-dialog.description", { children: w.body })] : []), ...(w.children ?? [])]),
      ...(w.error ? [part("alert-dialog.error", { children: w.error })] : []),
      part("alert-dialog.footer", {}, [
        part("alert-dialog.cancel", { children: cancelLabel }),
        part("alert-dialog.action", { variant: tone, children: w.confirmLabel, ...(w.loading ? { loading: true } : {}) }),
      ]),
    ]),
  ];
}

/** The form 1.2 drew with `kind="form"`, as Dialog parts: the root's `children`. The action is the app's Button, its `Mod+Enter` hint a Kbd. */
export function dialogScene(w: DialogWords): Scene[] {
  const { tone = "primary", cancelLabel = "Cancel" } = w;
  return [
    part("dialog.content", { accessibilityLabel: w.title }, [
      part("dialog.header", {}, [part("dialog.title", { children: w.title }), ...(w.subtitle ? [part("dialog.description", { children: w.subtitle })] : [])]),
      part("dialog.body", {}, w.children ?? []),
      ...(w.error ? [part("dialog.error", { children: w.error })] : []),
      part("dialog.footer", {}, [
        part("dialog.close", { asChild: true }, [{ el: "component", use: "button", props: { variant: "secondary", size: "lg", children: cancelLabel } }]),
        { el: "component", use: "button", props: { variant: tone, size: "lg", ...(w.loading ? { loading: true } : {}), children: w.shortcut ? [w.confirmLabel, { el: "component", use: "kbd", props: { keys: "Mod+Enter" } }] : w.confirmLabel } },
      ]),
    ]),
  ];
}

/** The confirm both dialogs' samples ask: a task, deleted with everything on it. */
export const DELETE_TASK: DialogWords = {
  title: "Delete this task?",
  body: "“Ship push opt-in for Android 14” and everything on it (subtasks, comments, attachments) will be removed. This can’t be undone.",
  confirmLabel: "Delete task",
};

/** The form dialog's sample: a channel's topic and description. */
export const EDIT_CHANNEL: DialogWords = {
  title: "Edit channel",
  subtitle: "#release-train · Atlas Mobile",
  confirmLabel: "Save changes",
  children: [
    // Each in a scene box of its own (`style`), as 1.2's `children` scenes were drawn.
    { ...textFieldAtRest({ label: "Topic", value: "4.12 ships Thursday — blockers in thread", helper: "" }), style: {} },
    { ...textFieldAtRest({ label: "Description", value: "Where the mobile release is cut, smoke-tested and shipped. Release captain rotates weekly.", helper: "" }), style: {} },
  ],
};
