import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { defineVariants, paneSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";
import { ScrollArea, type ScrollAreaAxis } from "./scroll-area";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const pane = defineVariants(paneSpec, { merge: nativeClasses });
const { pane: rootClass, "pane-main": mainClass, "pane-body": bodyClass, "pane-footer": footerClass, "pane-aside": asideClass } = pane();

export interface PaneProps extends RootProps {
  /** A PaneMain and, optionally, a PaneAside. */
  children?: ReactNode;
  /** Draws the pane on its one child (a `View`) instead of a view of its own. */
  asChild?: boolean;
  /** Classes over the pane, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A full-height pane, composed from its parts: a `PaneMain` column (a `PaneHeader`, a scrolling `PaneBody`, a pinned `PaneFooter`) and an optional `PaneAside`. */
export function Pane({ asChild = false, className, style, testID, children, ...rest }: PaneProps) {
  const Root = asChild ? (Slot as unknown as typeof View) : View;
  return (
    <Root testID={partId(testID, "pane", "root")} {...slotProps("pane")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={style}>
      {children}
    </Root>
  );
}

export interface PaneMainProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The column that holds the header, the body and the footer. */
export function PaneMain({ className, style, testID, children, ...rest }: PaneMainProps) {
  return (
    <View testID={partId(testID, "pane", "main")} {...slotProps("pane-main")} {...rootProps(rest)} className={nativeClasses(mainClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface PaneBodyProps extends RootProps {
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /** Classes over the body, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The part that scrolls: a ScrollArea that takes the height the header and the footer leave. */
export function PaneBody({ axis, className, style, testID, children, ...rest }: PaneBodyProps) {
  return (
    <View testID={partId(testID, "pane", "body")} {...slotProps("pane-body")} className={nativeClasses(bodyClass, className)} style={style}>
      <ScrollArea axis={axis} className="flex-1" {...rest}>
        {children}
      </ScrollArea>
    </View>
  );
}

export interface PaneFooterProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** Pinned under the body: a composer, a row of actions. */
export function PaneFooter({ className, style, testID, children, ...rest }: PaneFooterProps) {
  return (
    <View testID={partId(testID, "pane", "footer")} {...slotProps("pane-footer")} {...rootProps(rest)} className={nativeClasses(footerClass, className)} style={style}>
      {children}
    </View>
  );
}

export interface PaneAsideProps extends RootProps {
  children?: ReactNode;
  /** Classes over the part, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A detail column beside the main one, with a hairline on its inner edge. */
export function PaneAside({ className, style, testID, children, ...rest }: PaneAsideProps) {
  return (
    <View testID={partId(testID, "pane", "aside")} {...slotProps("pane-aside")} {...rootProps(rest)} className={nativeClasses(asideClass, className)} style={style}>
      {children}
    </View>
  );
}
