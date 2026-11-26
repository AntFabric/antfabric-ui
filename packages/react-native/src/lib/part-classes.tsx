/**
 * How a 2.0 component draws the parts an app passes it as children (an `<Icon>` in a Button): the slot each names, and what the component
 * decides for it: its spec's classes for the slot (an icon reads its size from them), the classes that carry its ink (a Button's label
 * type: the icon takes their `color`, as the web's `currentColor` does), the state its control is in (`data-af-force`, so `active:` ink
 * follows a press) and its test id. The child reads them here; outside such a component it reads nothing and draws as it always did. The web
 * kit's twin is `packages/react/src/lib/part-classes.tsx`.
 */
import { createContext, useContext } from "react";
import { Platform, type ViewStyle } from "react-native";

export interface ChildPart {
  /** The `data-slot` the child names (drawn on the web build, where the catalogue reads it). */
  slot: string;
  /** The classes the component's spec gives that slot: an icon's or a spinner's size is their width. */
  className?: string;
  /** The classes whose `color` is the part's ink (a Button's label type, `active:` and all). */
  colorClassName?: string;
  /** The state of the control the part is in, as `data-af-force` (`active` while pressed): what its `active:` / `disabled:` classes match. */
  force?: string;
  size?: number;
  color?: string;
  testID?: string;
  style?: ViewStyle;
}

export interface ChildParts {
  icon?: ChildPart;
  spinner?: ChildPart;
}

export const PartClasses = createContext<ChildParts>({});

/** The part a child of this kind is, inside a 2.0 component; undefined anywhere else. */
export function useChildPart(kind: keyof ChildParts): ChildPart | undefined {
  return useContext(PartClasses)[kind];
}

/** `data-slot` as React Native Web draws it (`dataSet`); nothing on a phone, which has no DOM to name. */
export function slotProps(slot: string | undefined): object {
  return slot && Platform.OS === "web" ? { dataSet: { slot } } : {};
}
