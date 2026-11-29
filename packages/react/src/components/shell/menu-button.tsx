import { type CSSProperties, type MouseEvent, type Ref } from "react";
import { Icon, type IconName } from "../../lib/icon";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";

/**
 * The ⋯ and ☰ buttons of the app frame: an icon `Button` that is a menu button (WAI-ARIA APG), so it says it opens a menu (`aria-haspopup`) and
 * whether that menu is open (`aria-expanded`, `aria-controls`), which also lights it while it is. Internal to the shell: it is not exported.
 */
export interface MenuButtonProps {
  icon: IconName;
  /** The accessible name and the tooltip. */
  label: string;
  /** The menu it opens is open. */
  open: boolean;
  /** The id of the element that holds the menu while it is open. */
  controls?: string;
  shape?: "circle" | "square";
  size?: "sm" | "md";
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The button element, for returning focus to it when the menu closes. */
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  style?: CSSProperties;
}

export function MenuButton({ icon, label, open, controls, shape = "circle", size = "md", onClick, ref, className, style }: MenuButtonProps) {
  return (
    <Button
      ref={ref}
      size={size === "sm" ? "icon-sm" : "icon"}
      variant="ghost"
      className={cn(shape === "square" && "rounded-control", className)}
      aria-label={label}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      onClick={(event) => onClick(event)}
      style={style}
    >
      <Icon name={icon} />
    </Button>
  );
}
