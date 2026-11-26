import type { ComponentProps, ReactNode } from "react";
import { defineVariants, separatorSpec } from "@antfabric/ui-core";
import { Separator as SeparatorPrimitive } from "../../primitives/separator";
import { cn } from "../../lib/utils";

export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorInset = "none" | "sm" | "md";

const separator = defineVariants(separatorSpec, { merge: cn });

export interface SeparatorProps extends ComponentProps<typeof SeparatorPrimitive.Root> {
  /** horizontal runs across its container; vertical takes the height of its row, at least an icon tall, and draws no label. */
  orientation?: SeparatorOrientation;
  /** A rule that only decorates is left out of the accessibility tree (`role="none"`). Default: it is a separator. */
  decorative?: boolean;
  /** Space left around the rule so it stops short of its neighbours. none runs edge to edge. */
  inset?: SeparatorInset;
  /** Words centred on a horizontal rule, such as "Today"; they also name it. */
  children?: ReactNode;
  /** Classes over the root, merged over the separator's own. */
  className?: string;
}

/**
 * A hairline rule that separates content, horizontal or vertical. Text children are a label centred on a horizontal rule (`<Separator>Today</Separator>`),
 * which also names it. Not a section heading, and not the day line in a message timeline (that is MessageDivider).
 */
export function Separator({ orientation = "horizontal", decorative = false, inset = "none", className, children, ...props }: SeparatorProps) {
  const vertical = orientation === "vertical";
  const { separator: rootClass, "separator-rule": ruleClass, "separator-label": labelClass } = separator({ orientation, inset });
  const label = !vertical && children !== undefined && children !== null && children !== "" ? children : null;
  const rule = (key: string) => <div key={key} data-slot="separator-rule" className={ruleClass} />;
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      aria-label={typeof label === "string" ? label : undefined}
      className={cn(rootClass, className)}
      {...props}
    >
      {label === null ? (
        rule("rule")
      ) : (
        <>
          {rule("start")}
          <span data-slot="separator-label" className={labelClass}>
            {label}
          </span>
          {rule("end")}
        </>
      )}
    </SeparatorPrimitive.Root>
  );
}
