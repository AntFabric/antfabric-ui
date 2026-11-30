import { createContext, useContext, type MutableRefObject } from "react";

/**
 * What a press on a list row does to its box: an `Item` provides the ref, a `Checkbox` inside it puts its own toggle there. A row is the target of
 * a selection (as a horizontal Field's row is its control's), so a press on the row's words toggles the box.
 */
export const RowToggle = createContext<MutableRefObject<(() => void) | null> | null>(null);

/** The row's toggle, when this control sits in an `Item`. */
export function useRowToggle(): MutableRefObject<(() => void) | null> | null {
  return useContext(RowToggle);
}
