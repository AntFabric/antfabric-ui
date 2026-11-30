import { createContext, useContext, type ReactNode } from "react";
import { Text, View, type TextStyle, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { ART, ART_PART, defineVariants, emptySpec, type ArtPart, type ArtShape } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle } from "../../lib/utils";

export type EmptyArt = "messages" | "tasks" | "notifications" | "mail" | "files" | "projects";
export type EmptyMediaVariant = "default" | "icon";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's entrance, which the phone does with `Enter`). */
const empty = defineVariants(emptySpec, { merge: nativeClasses });

/** The entrance: an Animated view Uniwind reads `className` on. */
const Enter = withUniwind(Entering);

/** The parts' classes, which no variant changes. */
const { "empty-header": HEADER_CLASS, "empty-content": CONTENT_CLASS, "empty-media-icon": ICON_CLASS, "empty-title": TITLE_CLASS, "empty-description": DESCRIPTION_CLASS } = empty();

/** The root's id, for the parts' test ids. */
const EmptyId = createContext<string | undefined>(undefined);

export interface EmptyProps extends RootProps {
  /** The parts, in order: an `EmptyHeader` (media, title, description) and an `EmptyContent` for the action. */
  children?: ReactNode;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** What a surface shows when there is nothing in it, or nothing it can show you. The same parts and names as the web's. */
export function Empty({ className, style, testID, children, ...rest }: EmptyProps) {
  const { empty: rootClass } = empty();
  return (
    <EmptyId.Provider value={testID}>
      <Enter motion="fade" {...rootProps(rest)} testID={partId(testID, "empty", "root")} {...slotProps("empty")} className={nativeClasses(rootClass, className)} style={style}>
        {children}
      </Enter>
    </EmptyId.Provider>
  );
}

export interface EmptyHeaderProps extends RootProps {
  /** The `EmptyMedia`, the `EmptyTitle` and the `EmptyDescription`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The media over the title over the description. */
export function EmptyHeader({ className, style, testID, children, ...rest }: EmptyHeaderProps) {
  const rootId = useContext(EmptyId);
  return (
    <View testID={testID ?? partId(rootId, "empty", "header")} {...slotProps("empty-header")} {...rootProps(rest)} className={nativeClasses(HEADER_CLASS, className)} style={style}>
      {children}
    </View>
  );
}

/** What each art part carries by itself, from `art.ts`: its corner radius, the dot's side. How it is painted is the spec's. */
const GEOMETRY: Partial<Record<ArtPart, ViewStyle>> = {
  frame: { borderRadius: ART_PART.frame.radius, overflow: "hidden" },
  card: { borderRadius: ART_PART.card.radius },
  dot: { width: ART_PART.dot.size, height: ART_PART.dot.size },
  bubble: { borderRadius: ART_PART.bubble.radius },
  tick: { borderRadius: ART_PART.tick.radius },
  box: { borderRadius: ART_PART.box.radius },
  edge: { borderRadius: ART_PART.edge.radius },
  tag: { borderRadius: ART_PART.tag.radius },
};

/** An art part's slot: `barStrong` is `empty-art-bar-strong`. */
const slotOf = (part: ArtPart) => `empty-art-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

const SLOTS = empty();

function Drawing({ shapes, testID }: { shapes: ArtShape[]; testID?: string }) {
  const { t } = useTheme();
  return (
    <>
      {shapes.map((d, i) => {
        const slot = slotOf(d.p) as keyof typeof SLOTS;
        const shadowed = d.p === "frame" || d.p === "card" || d.p === "bubble";
        return (
          <View
            key={i}
            testID={partId(testID, "empty", `art-${d.p}`)}
            {...slotProps(slot)}
            className={SLOTS[slot]}
            style={[
              { left: d.x, top: d.y, width: d.w, height: d.h, right: d.r },
              GEOMETRY[d.p],
              d.radius !== undefined && { borderRadius: d.radius },
              d.opacity !== undefined && { opacity: d.opacity },
              d.rotate !== undefined && { transform: [{ rotate: `${d.rotate}deg` }, { translateX: d.tx ?? 0 }, { translateY: d.ty ?? 0 }] },
              // The page-corner fold, a lower-left triangle drawn with borders: React Native has no clip-path. Its colour is the faint ink.
              d.p === "fold" && { width: 0, height: 0, borderLeftWidth: ART_PART.fold.leg, borderTopWidth: ART_PART.fold.leg, borderLeftColor: t.color.text.faint, borderTopColor: "transparent" },
              shadowed ? shadowStyle(t, "card") : undefined,
            ]}
          >
            {d.c ? <Drawing shapes={d.c} testID={testID} /> : null}
          </View>
        );
      })}
    </>
  );
}

export interface EmptyMediaProps extends RootProps {
  /** default is the canvas a drawing (or the app's own picture) sits on; icon is a disc holding one `<Icon>`, for a failure, a lock, sign-in or search. */
  variant?: EmptyMediaVariant;
  /** One of 1.2's drawings, for a data surface: the shape you will see once there is something here. Never a mascot; an error or a refusal takes an icon. */
  art?: EmptyArt;
  /** The disc's `<Icon>`, or the app's own picture on the canvas. Ignored when `art` is set. */
  children?: ReactNode;
  /** Classes over the media, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The picture: a drawing for a data surface, or a glyph in a disc for a failure, a lock, sign-in or search. Decoration, hidden from VoiceOver and TalkBack. */
export function EmptyMedia({ variant = "default", art, className, style, testID, children, ...rest }: EmptyMediaProps) {
  const rootId = useContext(EmptyId);
  const { "empty-media": mediaClass } = empty({ variant: art ? "default" : variant });
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      testID={testID ?? partId(rootId, "empty", "media")}
      {...slotProps("empty-media")}
      {...rootProps(rest)}
      className={nativeClasses(mediaClass, className)}
      style={style}
    >
      {art ? (
        <Drawing shapes={ART[art]} testID={rootId} />
      ) : (
        <PartClasses.Provider value={{ icon: { slot: "empty-media-icon", className: ICON_CLASS, colorClassName: "text-foreground-faint", testID: partId(rootId, "empty", "media-icon") } }}>{children}</PartClasses.Provider>
      )}
    </View>
  );
}

export interface EmptyTitleProps extends RootProps {
  /** What is not here. A noun phrase, not a sentence. */
  children?: ReactNode;
  /** Classes over the title, merged over its own. */
  className?: string;
  style?: TextStyle;
}

/** What is not here, a header for VoiceOver and TalkBack. */
export function EmptyTitle({ className, style, testID, children, ...rest }: EmptyTitleProps) {
  const rootId = useContext(EmptyId);
  return (
    <Text testID={testID ?? partId(rootId, "empty", "title")} {...slotProps("empty-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} {...rootProps(rest)} className={nativeClasses(TITLE_CLASS, className)} style={style}>
      {children}
    </Text>
  );
}

export interface EmptyDescriptionProps extends RootProps {
  /** What will be here and how it gets here. One sentence; never narrates a button that is already visible. */
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
  style?: TextStyle;
}

/** What will be here and how it gets here. */
export function EmptyDescription({ className, style, testID, children, ...rest }: EmptyDescriptionProps) {
  const rootId = useContext(EmptyId);
  return (
    <Text testID={testID ?? partId(rootId, "empty", "description")} {...slotProps("empty-description")} maxFontSizeMultiplier={fontScale.content} {...rootProps(rest)} className={nativeClasses(DESCRIPTION_CLASS, className)} style={style}>
      {children}
    </Text>
  );
}

export interface EmptyContentProps extends RootProps {
  /** The offered next step: a Button, only where the thing is actually made. */
  children?: ReactNode;
  /** Classes over the content, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The offered next step. Leave it out where the surface cannot make the thing. */
export function EmptyContent({ className, style, testID, children, ...rest }: EmptyContentProps) {
  const rootId = useContext(EmptyId);
  return (
    <View testID={testID ?? partId(rootId, "empty", "content")} {...slotProps("empty-content")} {...rootProps(rest)} className={nativeClasses(CONTENT_CLASS, className)} style={style}>
      {children}
    </View>
  );
}
