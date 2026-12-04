import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent } from "react";
import { cap, defineVariants, reactionPillSpec, useControllable, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { focusNear } from "../../lib/focus";
import { Icon } from "../../lib/icon";
import { useInteraction } from "../../lib/interaction";
import { withClassNames } from "../../lib/class-names";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type ReactionPillVariant = "reaction" | "add";

/** The part names a `classNames` entry is keyed by. */
export type ReactionPillSlot = keyof typeof reactionPillSpec.slots;

const pillClasses = defineVariants(reactionPillSpec, { merge: cn });

export interface ReactionPillProps extends Omit<ComponentProps<"div">, "children" | "onClick"> {
  /** The glyph, or a custom emoji's `:shortcode:` (with `image`): what the pill draws and its accessible name says. */
  emoji: string;
  /** A custom emoji's picture (a URL): drawn in the glyph's place, in the pill and the who-reacted card. If it cannot be drawn, `emoji` is. */
  image?: string;
  /** How many people reacted. Server-owned; a pill at 0 is removed, never drawn. */
  count?: number;
  /** You are one of the reactors: the soft coral fill and edge. Sets aria-pressed. */
  mine?: boolean;
  /** Who reacted, as one sentence ("You, Priya Raman and Marcus Chen reacted"): the hover card and the accessible name. */
  reactors?: string;
  /** add is the smile-plus pill at the end of a reaction row that opens the emoji picker. */
  variant?: ReactionPillVariant;
  /** Draws the who-reacted card open above the pill, as hovering does. */
  showReactors?: boolean;
  /** The message is still sending or failed: no server id to react to. */
  disabled?: boolean;
  /**
   * Called with `mine` as the press leaves it: flipped (a reaction only). Given `mine` too, it reports the request: the pill is busy until
   * the app passes the new `mine` or `count` (or the returned promise settles), and never shows the reaction before then.
   */
  onMineChange?: (mine: boolean) => void | Promise<unknown>;
  /** The pill was pressed: a reaction flips `mine` (through `onMineChange`), add opens the emoji picker. Called with the click, so `currentTarget` is the pill to anchor the picker to. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** This pill's built-in text (its accessible name, the add pill's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["reaction-pill"]>;
  /** Classes per part (`reaction-pill-pill`, `reaction-pill-card`, …), merged over each part's own. */
  classNames?: Partial<Record<ReactionPillSlot, string>>;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The app's tooltip delay: the card waits for a resting pointer, so sweeping across a row does not flash cards. */
const HOVER_DELAY = 500;

/** How long the card stays once the pointer has left the pill, to be reached. */
const CLOSE_DELAY = 150;

/**
 * One emoji reaction under a message and how many people chose it; yours wears the soft coral fill and edge, and pressing it toggles yours. The add
 * variant opens the emoji picker. A resting pointer or focus opens the who-reacted card (hoverable, Esc dismisses it).
 */
export function ReactionPill({
  emoji,
  image,
  count = 1,
  mine: mineProp,
  reactors = "",
  variant = "reaction",
  showReactors = false,
  disabled = false,
  onMineChange,
  onClick,
  strings,
  classNames,
  className,
  style,
  ...props
}: ReactionPillProps) {
  const s = useStrings("reaction-pill", strings);
  const ui = useInteraction({ disabled });
  const [on = false, setOn] = useControllable(mineProp, onMineChange);
  const mine = mineProp ?? false;
  // Controlled, a press is a request: busy until the app answers with `mine` or `count`, which are the truth. Uncontrolled, a press moves
  // the count with `mine` on its own.
  const controlled = mineProp !== undefined && onMineChange !== undefined;
  const { pending, run } = usePending([mineProp, count]);
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    if (!controlled) {
      setOn(!on);
      onClick?.(event);
      return;
    }
    run(() => {
      const out = onMineChange?.(!on);
      onClick?.(event);
      return out;
    });
  };
  const n = count + (on === mine ? 0 : on ? 1 : -1);
  // A sole reaction taken back takes its pill with it: focus, fallen to the page, moves to the nearest control that stays. The pill's own
  // root (`stays`, its parent) is still there to measure from.
  const shown = variant === "add" || n > 0;
  const stays = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!shown) focusNear(stays.current);
  }, [shown]);
  const [rested, setRested] = useState(false);
  // The card is hoverable (the pointer can move onto it to read it) and Escape dismisses it until the pointer or focus leaves.
  const [overCard, setOverCard] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const cardId = useId();
  // A picture that failed to load: the pill falls back to `emoji` (the `:shortcode:`) until it is given another.
  const [broken, setBroken] = useState<string>();
  const picture = image && image !== broken ? image : undefined;
  const near = ui.hovered || overCard;
  useEffect(() => {
    if (!near) {
      // A beat before it closes, so the pointer can cross the gap to the card.
      const id = setTimeout(() => {
        setRested(false);
        setDismissed(false);
      }, CLOSE_DELAY);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setRested(true), HOVER_DELAY);
    return () => clearTimeout(id);
  }, [near]);
  useEffect(() => {
    if (!ui.focused) setDismissed(false);
  }, [ui.focused]);
  const add = variant === "add";
  // Hover and focus open the who-reacted card only when there is someone to name.
  const peek = !add && reactors !== "" && !showReactors && !dismissed && (rested || ui.focused);

  const c = withClassNames(pillClasses({ variant, mine: on && !add, showReactors }), classNames);
  // The states the pill's classes match (`hover:`, `active:`, `focus-visible:`, `disabled:` also match `data-af-force`), as the interaction holds them: a forced state
  // (the catalogue's) and a real one alike.
  const force = ([ui.hovered && "hover", ui.pressed && "active", ui.focused && "focus-visible", ui.disabled && "disabled"] as const).filter(Boolean).join(" ") || undefined;
  // Not a HoverCard: its content is role=group, 260 wide, Popper-placed and portalled, and opens at 360ms; this card is role=tooltip, hugs its text,
  // sits in place above the pill (also drawn open by `showReactors`) and opens at 500ms. Moving onto it would change the look, the role and the timers.
  const reactorCard = (
    <div role="tooltip" id={cardId} data-slot="reaction-pill-card" onPointerEnter={() => setOverCard(true)} onPointerLeave={() => setOverCard(false)} className={c["reaction-pill-card"]}>
      {picture ? (
        <img aria-hidden data-slot="reaction-pill-card-image" src={picture} alt="" draggable={false} onError={() => setBroken(picture)} className={c["reaction-pill-card-image"]} />
      ) : (
        <span aria-hidden data-slot="reaction-pill-card-emoji" className={c["reaction-pill-card-emoji"]} style={{ fontSize: 26, lineHeight: 1 }}>
          {emoji}
        </span>
      )}
      <span className="block box-border m-0 min-w-0 wrap-anywhere">{reactors}</span>
    </div>
  );

  return (
    <div
      data-slot="reaction-pill"
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        if (e.key === "Escape" && peek) {
          e.stopPropagation();
          setDismissed(true);
          setRested(false);
        }
      }}
      className={cn(c["reaction-pill"], className)}
      style={style}
    >
      {!add && (showReactors || peek) && reactorCard}
      {!add && n > 0 && (
        <button
          type="button"
          data-slot="reaction-pill-pill"
          data-af-press
          data-af-force={force}
          aria-label={s("label", { emoji, count: cap(n, 999), reactors: reactors ? s("reactorsSuffix", { reactors }) : "" }).trim()}
          aria-describedby={peek || showReactors ? cardId : undefined}
          aria-pressed={on}
          aria-busy={pending || undefined}
          aria-disabled={pending || undefined}
          disabled={ui.disabled}
          ref={(el) => {
            if (el) stays.current = el.parentElement;
          }}
          onClick={(e) => toggle(e)}
          {...ui.handlers}
          className={cn(c["reaction-pill-pill"], "animate-pop")}
        >
          {picture ? (
            <img aria-hidden data-slot="reaction-pill-image" src={picture} alt="" draggable={false} onError={() => setBroken(picture)} className={c["reaction-pill-image"]} />
          ) : (
            <span aria-hidden data-slot="reaction-pill-emoji" className={c["reaction-pill-emoji"]}>
              {emoji}
            </span>
          )}
          <span aria-hidden data-slot="reaction-pill-count" className={c["reaction-pill-count"]}>
            {cap(n, 999)}
          </span>
        </button>
      )}
      {add && (
        <button
          type="button"
          data-slot="reaction-pill-pill"
          data-af-press
          data-af-force={force}
          aria-label={s("add")}
          title={s("add")}
          disabled={ui.disabled}
          onClick={(e) => onClick?.(e)}
          {...ui.handlers}
          className={c["reaction-pill-pill"]}
        >
          <PartClasses.Provider value={{ icon: { slot: "reaction-pill-icon", className: c["reaction-pill-icon"] } }}>
            <Icon name="smile-plus" />
          </PartClasses.Provider>
        </button>
      )}
    </div>
  );
}
