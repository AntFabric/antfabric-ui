import type { ComponentProps, CSSProperties, MouseEventHandler } from "react";
import { avatarStackPressable, avatarStackSpec, defineVariants, useForcedState, useStrings, type KitStrings, type Person } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { Avatar } from "./avatar";

export type AvatarStackSize = "xs" | "sm" | "md";
export type AvatarStackGround = "default" | "sidebar" | "recessed" | "selected";

const avatarStack = defineVariants(avatarStackSpec, { merge: cn });
const pressable = defineVariants(avatarStackPressable, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" } as const;

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AvatarStackSlot = "avatar-stack-face" | "avatar-stack-more" | "avatar-stack-count";

export interface AvatarStackProps extends Omit<ComponentProps<"div">, "onClick"> {
  /** Resolved people, in order. The first is the lead (the thread's author, the meeting's host) and is drawn on top. */
  people: Person[];
  /** Faces drawn before the rest collapse into +N. */
  max?: 2 | 3 | 4 | 5;
  /** Everyone in the group when `people` is only a preview. 0 means `people` is everyone. */
  total?: number;
  size?: AvatarStackSize;
  /** The surface the stack sits on: each face's ring is cut in that colour. */
  ground?: AvatarStackGround;
  /** Makes the stack a button (a header's member stack that opens the members list). Left out, it is a plain group. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Classes over the root, merged over the stack's own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own: every face, the +N chip and its digits. */
  classNames?: Partial<Record<AvatarStackSlot, string>>;
  /** Built-in text (the stack's accessible names) for this instance. */
  strings?: Partial<KitStrings["avatar-stack"]>;
  style?: CSSProperties;
}

/** +237 stays legible as the chip grows; past four digits it reads +10k. */
const short = (n: number) => (n > 9999 ? `${Math.floor(n / 1000)}k` : String(n));

/**
 * Overlapping faces for the people in a channel, a thread or a meeting, with a +N chip for the ones that do not fit: `Avatar`s ringed in the colour of
 * the ground they sit on, each overlapping the one before by a third. Give it `onClick` and it is one button that opens the people.
 *
 *   <AvatarStack people={members} max={4} total={240} ground="sidebar" onClick={openMembers} />
 */
export function AvatarStack({ people, max = 3, total = 0, size = "sm", ground = "default", onClick, className, classNames, strings, style, ...rest }: AvatarStackProps) {
  const s = useStrings("avatar-stack", strings);
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: a pressable stack writes it on itself.
  const forced = useForcedState();
  // Nobody draws nothing: no ghost discs.
  if (people.length === 0) return null;
  const classes = avatarStack({ size, ground });
  const { "avatar-stack": rootClass, "avatar-stack-face": faceClass, "avatar-stack-more": moreClass, "avatar-stack-count": countClass } = classes;
  const { "avatar-stack-face": faceExtra, "avatar-stack-more": moreExtra, "avatar-stack-count": countExtra } = classNames ?? {};
  const count = Math.max(total, people.length);
  // +N is everyone the faces do not show: a preview shorter than `max` draws fewer faces, and the rest are hidden.
  const hidden = count - Math.min(max, people.length);
  const faces = people.slice(0, max).map((p, i) => (
    // No presence and no agent sparkle at stack sizes: they would cover the next face. The face is the stack's part, so it draws the stack's slot.
    <Avatar key={i} data-slot="avatar-stack-face" name={p.name} identity={p.identity} src={p.src} size={size} className={cn(faceClass, faceExtra)} style={{ zIndex: 6 - i }} />
  ));
  const chip = hidden > 0 && (
    <span data-slot="avatar-stack-more" role="img" aria-label={s("more", { hidden })} className={cn(moreClass, moreExtra)}>
      <span aria-hidden data-slot="avatar-stack-count" className={cn(countClass, countExtra)}>
        +{short(hidden)}
      </span>
    </span>
  );
  // A stack that opens something is one button named by the count; the faces inside are presentational to a screen reader, as a button's children are.
  if (onClick)
    return (
      <button
        type="button"
        data-slot="avatar-stack"
        data-af-press
        data-af-force={forced ? FORCE[forced] : undefined}
        aria-label={s("people", { count })}
        {...(rest as ComponentProps<"button">)}
        onClick={(event) => onClick(event)}
        className={cn(pressable()["avatar-stack"], rootClass, className)}
        style={style}
      >
        {faces}
        {chip}
      </button>
    );
  return (
    <div data-slot="avatar-stack" role="group" aria-label={s("people", { count })} {...rest} className={cn(rootClass, className)} style={style}>
      {faces}
      {chip}
    </div>
  );
}
