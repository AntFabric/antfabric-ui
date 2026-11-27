import { useId, type ComponentProps, type CSSProperties } from "react";
import { defineVariants, progressSpec, useDirection, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Progress as Primitive } from "../../primitives/progress";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

export type ProgressTone = "brand" | "neutral" | "success" | "danger";
export type ProgressAction = "none" | "cancel" | "retry";

const progress = defineVariants(progressSpec, { merge: cn });

export interface ProgressProps extends ComponentProps<"div"> {
  /** 0–100, clamped. Left out (or NaN), the bar is indeterminate: no percent is drawn or announced until there is one. */
  value?: number;
  /** The size is not known yet. No value is announced. */
  indeterminate?: boolean;
  /** Accessible name of the bar. Left out, the bar is named by its `title` when it has one, else "Progress". */
  label?: string;
  /** brand while it moves; success when done; danger when it stopped and needs you; neutral for a quiet measure. */
  tone?: ProgressTone;
  /** Turns the bar into an upload row: the file or job name, one line. */
  title?: string;
  /** How much has moved, in units a person reads: "2.1 of 5.3 MB". */
  detail?: string;
  /** The row's one control: Cancel while it moves, Retry once it has failed. */
  action?: ProgressAction;
  onCancel?: () => void;
  onRetry?: () => void;
  /** Classes over the root, merged over the progress's own. */
  className?: string;
  style?: CSSProperties;
  /** This bar's built-in text (the default name, the Cancel and Retry labels) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["progress"]>;
}

/**
 * A thin fill for work with a known size, or an indeterminate segment when it is not known; with a `title`, an upload row (the file, how much
 * has moved, Cancel or Retry). Radix's Progress is the bar (`role="progressbar"`, its value and max); the fill slides by transform, so no layout
 * runs while it moves and its rounded end keeps its shape. A change is not announced: a screen reader reads the value when the bar is reached.
 *
 *   <Progress value={40} title="Q4 roadmap.pdf" detail="2.1 of 5.3 MB" action="cancel" onCancel={stop} />
 */
export function Progress({ value, indeterminate = false, label, tone = "brand", title = "", detail = "", action = "none", onCancel, onRetry, className, strings, style, ...props }: ProgressProps) {
  const s = useStrings("progress", strings);
  // No value yet (a NaN too) is an unknown size, drawn moving, never a made-up percent.
  const unknown = indeterminate || value === undefined || Number.isNaN(value);
  const pct = unknown ? 0 : Math.min(100, Math.max(0, value));
  const classes = progress({ tone, indeterminate: unknown });
  const { "progress-header": headerClass, "progress-title": titleClass, "progress-detail": detailClass, "progress-track": trackClass, "progress-indicator": indicatorClass } = classes;
  const dir = useDirection();
  const titleId = useId();
  // A bar in a list of uploads is named by its file, and says its detail ("2.1 of 5.3 MB") as the value's text.
  const named = label === undefined && title ? { "aria-labelledby": titleId } : { "aria-label": label ?? s("label") };
  return (
    <div data-slot="progress" {...props} className={cn(classes.progress, className)} style={style}>
      {title && (
        <div data-slot="progress-header" className={headerClass}>
          <span id={titleId} data-slot="progress-title" className={titleClass}>
            {title}
          </span>
          {detail && (
            <span data-slot="progress-detail" className={detailClass}>
              {detail}
            </span>
          )}
          {action === "cancel" && <Button
            size="icon-sm"
            variant="ghost"
            aria-label={s("cancelUpload", { name: title })}
            onClick={() => onCancel?.()}
            style={{ marginInlineEnd: -4 }}
          >
            <Icon name="x" />
          </Button>}
          {action === "retry" && <Button
            size="icon-sm"
            variant="ghost"
            aria-label={s("retryUpload", { name: title })}
            onClick={() => onRetry?.()}
            style={{ marginInlineEnd: -4 }}
          >
            <Icon name="rotate-ccw" />
          </Button>}
        </div>
      )}
      <Primitive.Root
        data-slot="progress-track"
        value={unknown ? null : pct}
        max={100}
        {...named}
        aria-valuetext={!unknown && detail ? detail : undefined}
        aria-busy={unknown || (pct < 100 && tone !== "danger")}
        className={trackClass}
      >
        <Primitive.Indicator
          data-slot="progress-indicator"
          className={indicatorClass}
          // A transform, not a width: the fill slides out from under the track's clip, so no layout runs while it moves.
          style={unknown ? { width: "32%" } : { transform: `translateX(${dir === "rtl" ? "" : "-"}${100 - pct}%)` }}
        />
      </Primitive.Root>
    </div>
  );
}
