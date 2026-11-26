import type { ComponentProps, CSSProperties } from "react";
import { defineVariants, spacerSpec } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";

const spacer = defineVariants(spacerSpec, { merge: cn });

export interface SpacerProps extends ComponentProps<"div"> {
  /** Classes over the spacer, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A flex filler: it takes the room a Row or Stack has left, pushing what follows it to the far end. */
export function Spacer({ className, ...props }: SpacerProps) {
  return <div data-slot="spacer" aria-hidden="true" className={cn(spacer().spacer, className)} {...props} />;
}
