import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, paneSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";
import { ScrollArea, type ScrollAreaAxis, type ScrollAreaScrollbar } from "./scroll-area";

const pane = defineVariants(paneSpec, { merge: cn });
const { pane: rootClass, "pane-main": mainClass, "pane-body": bodyClass, "pane-footer": footerClass, "pane-aside": asideClass } = pane();

export interface PaneProps extends ComponentProps<"div"> {
  /** A PaneMain and, optionally, a PaneAside. */
  children?: ReactNode;
  /** Draws the pane on its one child instead of a `<div>` of its own. */
  asChild?: boolean;
  /** Classes over the pane, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A full-height pane, composed from its parts: a `PaneMain` column (a `PaneHeader`, a scrolling `PaneBody`, a pinned `PaneFooter`) and an
 * optional `PaneAside` beside it. The pane fills the height it is given.
 */
export function Pane({ asChild = false, className, ...props }: PaneProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-slot="pane" className={cn(rootClass, className)} {...props} />;
}

export interface PaneMainProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The column that holds the header, the body and the footer. */
export function PaneMain({ className, ...props }: PaneMainProps) {
  return <div data-slot="pane-main" className={cn(mainClass, className)} {...props} />;
}

export interface PaneBodyProps extends ComponentProps<typeof ScrollArea> {
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /** Whose bars it shows: the kit's own (`drawn`, the default) or the platform's (`native`), as ScrollArea's. */
  scrollbar?: ScrollAreaScrollbar;
  /** The body's accessible name, since it is focusable while it scrolls. */
  "aria-label"?: string;
  /** Classes over the body, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The part that scrolls: a ScrollArea that takes the height the header and the footer leave. */
export function PaneBody({ className, ...props }: PaneBodyProps) {
  return <ScrollArea data-slot="pane-body" className={cn(bodyClass, className)} {...props} />;
}

export interface PaneFooterProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** Pinned under the body: a composer, a row of actions. */
export function PaneFooter({ className, ...props }: PaneFooterProps) {
  return <div data-slot="pane-footer" className={cn(footerClass, className)} {...props} />;
}

export interface PaneAsideProps extends ComponentProps<"aside"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A detail column beside the main one, a pane-aside wide, with a hairline on its inner edge. */
export function PaneAside({ className, ...props }: PaneAsideProps) {
  return <aside data-slot="pane-aside" className={cn(asideClass, className)} {...props} />;
}
