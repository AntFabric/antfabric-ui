import type { ComponentProps, ReactNode } from "react";
import { aspectRatioSpec, defineVariants } from "@antfabric/ui-core";
import { AspectRatio as AspectRatioPrimitive } from "../../primitives/aspect-ratio";
import { cn } from "../../lib/utils";

const aspectRatio = defineVariants(aspectRatioSpec, { merge: cn });

export interface AspectRatioProps extends Omit<ComponentProps<"div">, "children"> {
  /** What fills the box: an image, a video, a map. */
  children?: ReactNode;
  /** Width over height: 16 / 9, 4 / 3, 1 for a square. */
  ratio?: number;
  /** Classes over the box, merged over its own. */
  className?: string;
}

/**
 * A box that keeps a ratio of width to height and fills the width it is given; what it holds fills the box. The root is the box that takes the
 * width and your props; Radix's ratio wrapper is inside it.
 *
 *   <AspectRatio ratio={16 / 9}><img src={cover} alt="" className="size-full object-cover" /></AspectRatio>
 */
export function AspectRatio({ ratio = 1, className, children, ...props }: AspectRatioProps) {
  const { "aspect-ratio": rootClass } = aspectRatio();
  return (
    <div data-slot="aspect-ratio" {...props} className={cn(rootClass, className)}>
      <AspectRatioPrimitive.Root ratio={ratio}>{children}</AspectRatioPrimitive.Root>
    </div>
  );
}
