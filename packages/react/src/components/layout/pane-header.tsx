import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, paneHeaderSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

const header = defineVariants(paneHeaderSpec, { merge: cn });
const {
  "pane-header": rootClass,
  "pane-header-leading": leadingClass,
  "pane-header-heading": headingClass,
  "pane-header-title": titleClass,
  "pane-header-description": descriptionClass,
  "pane-header-actions": actionsClass,
  "pane-header-below": belowClass,
} = header();

export interface PaneHeaderProps extends ComponentProps<"div"> {
  /** The parts, in order. */
  children?: ReactNode;
  /** Draws the header on its one child instead of a `<div>` of its own: a `<header>`. */
  asChild?: boolean;
  /** Classes over the strip, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The strip every pane starts with, composed from its parts: `PaneHeaderLeading`, a `PaneHeaderHeading` holding the `PaneHeaderTitle` over
 * its `PaneHeaderDescription`, `PaneHeaderActions`, and `PaneHeaderBelow` (tabs or filters) on a row of its own.
 *
 *   <PaneHeader>
 *     <PaneHeaderHeading><PaneHeaderTitle>#platform-eng</PaneHeaderTitle><PaneHeaderDescription>12 members</PaneHeaderDescription></PaneHeaderHeading>
 *     <PaneHeaderActions><Button size="sm">Invite</Button></PaneHeaderActions>
 *   </PaneHeader>
 */
export function PaneHeader({ asChild = false, className, ...props }: PaneHeaderProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-slot="pane-header" className={cn(rootClass, className)} {...props} />;
}

export interface PaneHeaderLeadingProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A mark or a back button before the heading. */
export function PaneHeaderLeading({ className, ...props }: PaneHeaderLeadingProps) {
  return <div data-slot="pane-header-leading" className={cn(leadingClass, className)} {...props} />;
}

export interface PaneHeaderHeadingProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** Groups the title and its description; it takes the room the leading and the actions leave. */
export function PaneHeaderHeading({ className, ...props }: PaneHeaderHeadingProps) {
  return <div data-slot="pane-header-heading" className={cn(headingClass, className)} {...props} />;
}

export interface PaneHeaderTitleProps extends ComponentProps<"h2"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The pane's name, an `<h2>` on one line. */
export function PaneHeaderTitle({ className, ...props }: PaneHeaderTitleProps) {
  return <h2 data-slot="pane-header-title" className={cn(titleClass, className)} {...props} />;
}

export interface PaneHeaderDescriptionProps extends ComponentProps<"p"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A line under the title: a count, a topic. */
export function PaneHeaderDescription({ className, ...props }: PaneHeaderDescriptionProps) {
  return <p data-slot="pane-header-description" className={cn(descriptionClass, className)} {...props} />;
}

export interface PaneHeaderActionsProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The controls at the end of the strip. */
export function PaneHeaderActions({ className, ...props }: PaneHeaderActionsProps) {
  return <div data-slot="pane-header-actions" className={cn(actionsClass, className)} {...props} />;
}

export interface PaneHeaderBelowProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A second row under the title: tabs or filters. */
export function PaneHeaderBelow({ className, ...props }: PaneHeaderBelowProps) {
  return <div data-slot="pane-header-below" className={cn(belowClass, className)} {...props} />;
}
