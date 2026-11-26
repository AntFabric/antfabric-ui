/**
 * How a 2.0 component styles the parts an app passes it as children (an `<Icon>` in a Button, a `<Kbd>` for its shortcut): it names the slot
 * each draws and the classes it takes from the component's spec, and the child reads them here. A child outside such a component reads
 * nothing and draws as it always did.
 *
 *   <PartClasses.Provider value={{ icon: { slot: "button-icon", className: s["button-icon"] } }}>{children}</PartClasses.Provider>
 */
import { createContext, useContext } from "react";

export interface ChildPart {
  /** The `data-slot` the child draws. */
  slot: string;
  /** The classes the component's spec gives that slot. */
  className: string;
}

export interface ChildParts {
  icon?: ChildPart;
  spinner?: ChildPart;
  kbd?: ChildPart;
}

export const PartClasses = createContext<ChildParts>({});

/** The part a child of this kind is, inside a 2.0 component; undefined anywhere else. */
export function useChildPart(kind: keyof ChildParts): ChildPart | undefined {
  return useContext(PartClasses)[kind];
}
