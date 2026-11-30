import type { ReactNode } from "react";
import { Text, View, type TextStyle, type ViewStyle } from "react-native";
import { defineVariants, paneHeaderSpec } from "@antfabric/ui-core";
import { fontScale } from "../../lib/type";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, splitType } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). `truncate` is `numberOfLines` here. */
const header = defineVariants(paneHeaderSpec, { merge: (...c) => nativeClasses(...c).split(" ").filter((k) => k !== "truncate").join(" ") });
const { "pane-header": rootClass, "pane-header-leading": leadingClass, "pane-header-heading": headingClass, "pane-header-title": titleClass, "pane-header-description": descriptionClass, "pane-header-actions": actionsClass, "pane-header-below": belowClass } = header();
const titleText = splitType(titleClass).text;
const descriptionText = splitType(descriptionClass).text;

export interface PaneHeaderProps extends RootProps {
  /** The parts, in order. */
  children?: ReactNode;
  /** Draws the header on its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the strip, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The strip every pane starts with, composed from its parts (`PaneHeaderLeading`, `PaneHeaderHeading`, `PaneHeaderTitle`, `PaneHeaderDescription`, `PaneHeaderActions`, `PaneHeaderBelow`). */
export function PaneHeader({ asChild = false, className, style, testID, children, ...rest }: PaneHeaderProps) {
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root testID={partId(testID, "pane-header", "root")} {...slotProps("pane-header")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={style}>
      {children}
    </Root>
  );
}

export interface PaneHeaderLeadingProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A mark or a back button before the heading. */
export function PaneHeaderLeading({ className, style, testID, children, ...rest }: PaneHeaderLeadingProps) {
  return (
    <View testID={partId(testID, "pane-header", "leading")} {...slotProps("pane-header-leading")} {...rootProps(rest)} className={nativeClasses(leadingClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface PaneHeaderHeadingProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** Groups the title and its description; it takes the room the leading and the actions leave. */
export function PaneHeaderHeading({ className, style, testID, children, ...rest }: PaneHeaderHeadingProps) {
  return (
    <View testID={partId(testID, "pane-header", "heading")} {...slotProps("pane-header-heading")} {...rootProps(rest)} className={nativeClasses(headingClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface PaneHeaderTitleProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: TextStyle;
}

/** The pane's name, on one line. */
export function PaneHeaderTitle({ className, style, testID, children, ...rest }: PaneHeaderTitleProps) {
  return (
    <Text testID={partId(testID, "pane-header", "title")} {...slotProps("pane-header-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.chrome} numberOfLines={1} {...rootProps(rest)} className={nativeClasses(titleText, className)} style={style}>
      {children}
    </Text>
  );
}

export interface PaneHeaderDescriptionProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: TextStyle;
}

/** A line under the title: a count, a topic. */
export function PaneHeaderDescription({ className, style, testID, children, ...rest }: PaneHeaderDescriptionProps) {
  return (
    <Text testID={partId(testID, "pane-header", "description")} {...slotProps("pane-header-description")} maxFontSizeMultiplier={fontScale.chrome} numberOfLines={1} {...rootProps(rest)} className={nativeClasses(descriptionText, className)} style={style}>
      {children}
    </Text>
  );
}

export interface PaneHeaderActionsProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The controls at the end of the strip. */
export function PaneHeaderActions({ className, style, testID, children, ...rest }: PaneHeaderActionsProps) {
  return (
    <View testID={partId(testID, "pane-header", "actions")} {...slotProps("pane-header-actions")} {...rootProps(rest)} className={nativeClasses(actionsClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface PaneHeaderBelowProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A second row under the title: tabs or filters. */
export function PaneHeaderBelow({ className, style, testID, children, ...rest }: PaneHeaderBelowProps) {
  return (
    <View testID={partId(testID, "pane-header", "below")} {...slotProps("pane-header-below")} {...rootProps(rest)} className={nativeClasses(belowClass, className)} style={style}>
      {children}
    </View>
  );
}
