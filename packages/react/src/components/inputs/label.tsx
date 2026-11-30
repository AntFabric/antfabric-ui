import type { ComponentProps, ReactNode } from "react";
import { defineVariants, labelSpec } from "@antfabric/ui-core";
import { Label as LabelPrimitive } from "../../primitives/label";
import { cn } from "../../lib/utils";

const label = defineVariants(labelSpec, { merge: cn });

/** Every prop of a `<label>` passes through; the ones the docs name are spelt out here. */
export interface LabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /** The words. */
  children?: ReactNode;
  /** The id of the control it names. */
  htmlFor?: string;
  /** Classes over the label, merged over its own. */
  className?: string;
}

/**
 * The name of a field, as a `<label>`: `htmlFor` names the control it labels, and a press on it focuses (or toggles) that control.
 *
 *   <Label htmlFor="channel-name">Channel name</Label>
 */
export function Label({ className, ...props }: LabelProps) {
  return <LabelPrimitive.Root data-slot="label" className={cn(label().label, className)} {...props} />;
}
