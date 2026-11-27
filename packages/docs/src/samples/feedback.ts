import type { Scene } from "../types";

const part = (use: string, props: Record<string, unknown> = {}): Scene => ({ el: "component", use, props });

/** What a 1.2 InlineBanner said, as the words and choices an Alert composes. */
export interface AlertWords {
  /** The bold first line (AlertTitle); left out or empty draws none. */
  title?: string;
  /** The words (AlertDescription). */
  message: string;
  /** The one action's label (AlertAction); left out or empty draws none. */
  actionLabel?: string;
  /** primary only when the alert holds the view's one primary action. */
  actionVariant?: "secondary" | "primary";
}

/** An Alert's `children`: its title, its description and its action, as the parts the kits export. */
export function alertScene(w: AlertWords): Scene[] {
  return [
    ...(w.title ? [part("alert.title", { children: w.title })] : []),
    part("alert.description", { children: w.message }),
    ...(w.actionLabel ? [part("alert.action", { ...(w.actionVariant && w.actionVariant !== "secondary" ? { variant: w.actionVariant } : {}), children: w.actionLabel })] : []),
  ];
}

/**
 * What a 1.2 InlineBanner took as props, as the Alert root's props: `tone` is `variant`, `icon`, `dismissible` and `dismissed` stay, and the
 * words are the composition (`alertScene`).
 */
export function alertProps(p: AlertWords & { tone?: "neutral" | "brand" | "warning" | "danger"; icon?: string; dismissible?: boolean; dismissed?: boolean }) {
  const { tone, icon, dismissible, dismissed, ...words } = p;
  return {
    ...(tone ? { variant: tone } : {}),
    ...(icon !== undefined ? { icon } : {}),
    ...(dismissible ? { dismissible } : {}),
    ...(dismissed ? { dismissed } : {}),
    children: alertScene(words),
  };
}

/** The alert the catalogue draws first (and the matrix draws in every variant): the offline notice. */
export const OFFLINE_ALERT: AlertWords = {
  title: "You're offline",
  message: "Showing what's on this device. New messages arrive when you reconnect.",
};

/** What a 1.2 Toast said, as the words and choices a Toast composes. */
export interface ToastWords {
  /** The message (ToastTitle). */
  message: string;
  /** A second, quieter line under it (ToastDescription); left out or empty draws none. */
  description?: string;
  /** The one action's label (ToastAction); left out or empty draws none. */
  actionLabel?: string;
}

/** A Toast's `children`: its title, its description and its action, as the parts the kits export. */
export function toastScene(w: ToastWords): Scene[] {
  return [
    part("toast.title", { children: w.message }),
    ...(w.description ? [part("toast.description", { children: w.description })] : []),
    ...(w.actionLabel ? [part("toast.action", { children: w.actionLabel })] : []),
  ];
}

/**
 * What a 1.2 Toast took as props, as the Toast root's props: `tone` is `variant` (and `error` is `danger`), `dismissible`, `dismissed`
 * and `duration` stay, and the words are the composition (`toastScene`).
 */
export function toastProps(p: ToastWords & { tone?: "success" | "error" | "info"; dismissible?: boolean; dismissed?: boolean; duration?: number }) {
  const { tone, dismissible, dismissed, duration, ...words } = p;
  return {
    ...(tone ? { variant: tone === "error" ? "danger" : tone } : {}),
    ...(dismissible !== undefined ? { dismissible } : {}),
    ...(dismissed ? { dismissed } : {}),
    ...(duration ? { duration } : {}),
    children: toastScene(words),
  };
}
