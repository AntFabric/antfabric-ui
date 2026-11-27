import { Children, isValidElement, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, toasterSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { OverlayLayer, useLayerHost } from "../../lib/layer";
import { cn } from "../../lib/utils";

export type ToasterSide = "top" | "bottom";
export type ToasterAlign = "start" | "center" | "end";

const toaster = defineVariants(toasterSpec, { merge: cn });

export interface ToasterProps extends ComponentProps<"section"> {
  /** The toasts, oldest first, each with its own React `key` (each a Toast, which keeps its own timer, pause and dismissal). */
  children?: ReactNode;
  /** Which edge of the window the toasts stack on. */
  side?: ToasterSide;
  /** Where along that edge: start, the middle, or end. */
  align?: ToasterAlign;
  /** The most toasts shown at once; the newest are kept. */
  max?: number;
  /** Classes over the region, merged over its own. */
  className?: string;
  style?: CSSProperties;
  /** This region's built-in text (its landmark name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toaster"]>;
}

/**
 * Where the app's toasts appear: stacked at one edge of the window, the newest nearest it, above dialogs and sheets, and never in the
 * way: the space between and around the toasts lets presses through to the page. It is drawn in the overlay layer of its AntFabricRoot;
 * on the server and in the catalogue's pictures it is drawn in place, in a stage. A press on a toast is not a press outside an open
 * dialog or popover.
 */
export function Toaster({ side = "bottom", align = "center", max = 3, children, className, strings, style, ...props }: ToasterProps) {
  const s = useStrings("toaster", strings);
  const marker = useRef<HTMLSpanElement | null>(null);
  const layer = useLayerHost(marker, true);
  const floating = !layer.inPlace && !!layer.host;
  const shown = Children.toArray(children).slice(-Math.max(1, max));

  const drawn = (
    <section
      data-slot="toaster"
      data-af-layer-passive=""
      aria-label={s("label")}
      {...props}
      // Floating it fills the layer; drawn in place (the catalogue's pictures) it is a small window the toasts stack in.
      className={cn(toaster({ side, align }).toaster, "pointer-events-none", floating ? "flex-1 self-stretch" : "self-start w-140 h-60", className)}
      style={style}
    >
      {shown.map((toast, i) => (
        // Keyed by the toast's own key (Children.toArray keeps it), so a toast leaving or arriving never remounts the ones after it: their
        // timers, announcements and focus stay. A toast with no key falls back to its place.
        <div key={isValidElement(toast) && toast.key !== null ? toast.key : i} className="pointer-events-auto max-w-full">
          {toast}
        </div>
      ))}
    </section>
  );
  return (
    <>
      <span ref={marker} hidden />
      {floating && layer.host ? (
        <OverlayLayer host={layer.host} zIndex={t.zIndex.toast} modal={false} near={marker}>
          {drawn}
        </OverlayLayer>
      ) : (
        drawn
      )}
    </>
  );
}
