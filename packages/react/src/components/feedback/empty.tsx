import { createContext, useContext, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { ART, ART_PART, defineVariants, emptySpec, type ArtPart, type ArtShape } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type EmptyArt = "messages" | "tasks" | "notifications" | "mail" | "files" | "projects";
export type EmptyMediaVariant = "default" | "icon";

const empty = defineVariants(emptySpec, { merge: cn });

/** The parts' classes, which no variant changes. */
const { "empty-header": HEADER_CLASS, "empty-content": CONTENT_CLASS, "empty-media-icon": ICON_CLASS } = empty();

/** What the title and the description read from the root: whether it is `compact`. */
const EmptyContext = createContext({ compact: false });

export interface EmptyProps extends ComponentProps<"div"> {
  /** The parts, in order: an `EmptyHeader` (media, title, description) and an `EmptyContent` for the action. */
  children?: ReactNode;
  /** The ~248px rails and the sidebar: less padding and a narrower measure. Same drawing, same type ramp. */
  compact?: boolean;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/**
 * What a surface shows when there is nothing in it, or nothing it can show you: a picture of what will be here, a short title, one line on what happens
 * next and at most one offered action. Compose it from its parts:
 *
 *   <Empty>
 *     <EmptyHeader>
 *       <EmptyMedia art="messages" />
 *       <EmptyTitle>No conversations yet</EmptyTitle>
 *       <EmptyDescription>Public channels and the direct messages you start will appear here.</EmptyDescription>
 *     </EmptyHeader>
 *     <EmptyContent><Button variant="secondary" size="lg">New message</Button></EmptyContent>
 *   </Empty>
 */
export function Empty({ compact = false, className, children, ...props }: EmptyProps) {
  const { empty: rootClass } = empty({ compact });
  return (
    <EmptyContext.Provider value={{ compact }}>
      <div data-slot="empty" {...props} className={cn(rootClass, className)}>
        {children}
      </div>
    </EmptyContext.Provider>
  );
}

export interface EmptyHeaderProps extends ComponentProps<"div"> {
  /** The `EmptyMedia`, the `EmptyTitle` and the `EmptyDescription`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own. */
  className?: string;
}

/** The media over the title over the description. */
export function EmptyHeader({ className, children, ...props }: EmptyHeaderProps) {
  return (
    <div data-slot="empty-header" {...props} className={cn(HEADER_CLASS, className)}>
      {children}
    </div>
  );
}

/** What each art part carries by itself, from `art.ts`: its corner radius, the dot's side, the clip of the fold. How it is painted is the spec's. */
const GEOMETRY: Partial<Record<ArtPart, CSSProperties>> = {
  frame: { borderRadius: ART_PART.frame.radius, overflow: "hidden" },
  card: { borderRadius: ART_PART.card.radius },
  dot: { width: ART_PART.dot.size, height: ART_PART.dot.size },
  bubble: { borderRadius: ART_PART.bubble.radius },
  tick: { borderRadius: ART_PART.tick.radius },
  box: { borderRadius: ART_PART.box.radius },
  edge: { borderRadius: ART_PART.edge.radius },
  fold: { clipPath: "polygon(0 0, 100% 100%, 0 100%)" },
  tag: { borderRadius: ART_PART.tag.radius },
};

/** An art part's slot: `barStrong` is `empty-art-bar-strong`. */
const slotOf = (part: ArtPart) => `empty-art-${part.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

const SLOTS = empty();

function Drawing({ shapes }: { shapes: ArtShape[] }) {
  return (
    <>
      {shapes.map((s, i) => {
        const slot = slotOf(s.p) as keyof typeof SLOTS;
        return (
          <div
            key={i}
            data-slot={slot}
            className={SLOTS[slot]}
            style={{
              left: s.x,
              top: s.y,
              width: s.w,
              height: s.h,
              right: s.r,
              ...GEOMETRY[s.p],
              ...(s.radius !== undefined && { borderRadius: s.radius }),
              ...(s.opacity !== undefined && { opacity: s.opacity }),
              ...(s.rotate !== undefined && { transform: `rotate(${s.rotate}deg) translate(${s.tx ?? 0}px, ${s.ty ?? 0}px)` }),
            }}
          >
            {s.c && <Drawing shapes={s.c} />}
          </div>
        );
      })}
    </>
  );
}

export interface EmptyMediaProps extends Omit<ComponentProps<"div">, "children"> {
  /** default is the canvas a drawing (or the app's own picture) sits on; icon is a disc holding one `<Icon>`, for a failure, a lock, sign-in or search. */
  variant?: EmptyMediaVariant;
  /** One of 1.2's drawings, for a data surface: the shape you will see once there is something here. Never a mascot; an error or a refusal takes an icon. */
  art?: EmptyArt;
  /** The disc's `<Icon>`, or the app's own picture on the canvas. Ignored when `art` is set. */
  children?: ReactNode;
  /** Classes over the media, merged over its own. */
  className?: string;
}

/** The picture: a drawing for a data surface, or a glyph in a disc for a failure, a lock, sign-in or search. Decoration, hidden from assistive technology. */
export function EmptyMedia({ variant = "default", art, className, children, ...props }: EmptyMediaProps) {
  const { "empty-media": mediaClass } = empty({ variant: art ? "default" : variant });
  return (
    <div aria-hidden data-slot="empty-media" {...props} className={cn(mediaClass, className)}>
      {art ? (
        <Drawing shapes={ART[art]} />
      ) : (
        <PartClasses.Provider value={{ icon: { slot: "empty-media-icon", className: ICON_CLASS } }}>{children}</PartClasses.Provider>
      )}
    </div>
  );
}

export interface EmptyTitleProps extends ComponentProps<"h2"> {
  /** What is not here. A noun phrase, not a sentence. */
  children?: ReactNode;
  /** The heading level, 1 to 6, so it keeps the page's heading order: an empty pane under the page's h1 is an h2, an empty section inside an h2 an h3. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** What is not here, a heading. */
export function EmptyTitle({ headingLevel = 2, className, children, ...props }: EmptyTitleProps) {
  const { compact } = useContext(EmptyContext);
  const Title = `h${headingLevel}` as "h2";
  const { "empty-title": titleClass } = empty({ compact });
  return (
    <Title data-slot="empty-title" {...props} className={cn(titleClass, className)}>
      {children}
    </Title>
  );
}

export interface EmptyDescriptionProps extends ComponentProps<"p"> {
  /** What will be here and how it gets here. One sentence; never narrates a button that is already visible. */
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** What will be here and how it gets here. */
export function EmptyDescription({ className, children, ...props }: EmptyDescriptionProps) {
  const { compact } = useContext(EmptyContext);
  const { "empty-description": descriptionClass } = empty({ compact });
  return (
    <p data-slot="empty-description" {...props} className={cn(descriptionClass, className)}>
      {children}
    </p>
  );
}

export interface EmptyContentProps extends ComponentProps<"div"> {
  /** The offered next step: a Button, only where the thing is actually made. */
  children?: ReactNode;
  /** Classes over the content, merged over its own. */
  className?: string;
}

/** The offered next step. Leave it out where the surface cannot make the thing. */
export function EmptyContent({ className, children, ...props }: EmptyContentProps) {
  return (
    <div data-slot="empty-content" {...props} className={cn(CONTENT_CLASS, className)}>
      {children}
    </div>
  );
}
