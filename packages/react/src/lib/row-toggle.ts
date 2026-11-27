import { createContext, useContext, type MouseEvent, type MutableRefObject } from "react";

/**
 * The box a list row presses when the row is pressed: an `Item` provides the ref, a `Checkbox` inside it puts its element there. A row is the
 * target of a selection (as a horizontal Field's row is its control's), so a press on the row's words toggles the box.
 */
export const RowBox = createContext<MutableRefObject<HTMLElement | null> | null>(null);

/** The row's box, when this control sits in an `Item`. */
export function useRowBox(): MutableRefObject<HTMLElement | null> | null {
  return useContext(RowBox);
}

const OWN_PRESS = "a[href], button, input, select, textarea, summary, label, [role=button], [role=checkbox], [role=switch], [role=radio], [role=menuitem], [data-af-press]";

/**
 * A press on a row's pressed element (`onClick`): clicks the row's box, unless the press was the box's own or another control's inside the row, or the
 * element is a `<label>` (the browser already presses the box it holds).
 */
export function pressRowBox(event: MouseEvent<HTMLElement>, box: HTMLElement | null) {
  const row = event.currentTarget;
  if (!box || event.defaultPrevented || row.tagName === "LABEL" || box.contains(event.target as Node)) return;
  const hit = (event.target as Element).closest(OWN_PRESS);
  if (hit && hit !== row && row.contains(hit)) return;
  box.click();
}
