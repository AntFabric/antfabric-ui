/**
 * What the phone's Dialog and AlertDialog share: the bottom sheet 1.2's Dialog drew, cut into its parts. Internal to the kit.
 *
 * - The root is the vendored primitive's state without a View (`RootProvider`); the words the sheet owns (the handle's and the close
 *   button's names, the keyboard stand-in) come from the component's strings through `SheetWords`.
 * - The content draws the scrim, the lift (a form's sheet rises above the keyboard), the sheet with its handle, the home inset and the
 *   keyboard stand-in, as 1.2 did. Into the vendored `PortalHost` when a `ThemeProvider portalHost` is above, full screen with a backdrop
 *   that closes it; else in place in a phone-sized frame (a picture, the catalogue, the check).
 * - Android's back, the screen reader's escape gesture, the handle and the backdrop close it (`onOpenChange(false)`), unless it must be
 *   answered (`dismissible={false}`). The footer draws the action first and Cancel under it, where the thumb rests, each full width.
 */
import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useRef, type ReactElement, type ReactNode } from "react";
import { AccessibilityInfo, KeyboardAvoidingView, Platform, Pressable, Text, View, findNodeHandle, type ViewStyle } from "react-native";
import { recipes } from "@antfabric/ui-core";
import { createStyles, PortalHostContext, useTheme } from "../theme";
import { Portal, useRootContext } from "../primitives/dialog";
import { announce, useBackHandler } from "./a11y";
import { Icon } from "./icon";
import { Enter } from "./motion";
import { slotProps } from "./part-classes";
import { useRecipe } from "./recipe";
import { partId } from "./root-props";
import { stretch } from "./layout";
import { IconButton } from "../components/actions/icon-button";

export interface SheetWords {
  close: string;
  dismiss: string;
  keyboard: string;
}
export const SheetWordsContext = createContext<SheetWords>({ close: "Close", dismiss: "Dismiss", keyboard: "Keyboard" });

/** What names the dialog, passed to its root and drawn on the sheet (the dialog element): `nativeID` and the accessibility label. */
export interface SheetNaming {
  nativeID?: string;
  accessibilityLabel?: string;
}
export const SheetNamingContext = createContext<SheetNaming>({});

/** The component the parts belong to (`dialog`, `alert-dialog`): their testIDs and slots. */
export const SheetIdContext = createContext<"dialog" | "alert-dialog">("dialog");
/** Inside a header: a dialog's description there is the web's subtitle, which the phone's sheet title stands without. */
export const InHeaderContext = createContext(false);
/** Whether the content may be dismissed, for the parts that close it. */
const DismissContext = createContext(true);

const IS_TITLE = Symbol.for("antfabric.sheet.title");
const IS_DESCRIPTION = Symbol.for("antfabric.sheet.description");
export const markTitle = <T extends object>(c: T): T => Object.assign(c, { [IS_TITLE]: true });
export const markDescription = <T extends object>(c: T): T => Object.assign(c, { [IS_DESCRIPTION]: true });
const isPart = (el: unknown, mark: symbol): el is ReactElement<{ children?: ReactNode }> => isValidElement(el) && typeof el.type !== "string" && !!(el.type as unknown as Record<symbol, boolean>)[mark];

/** The title's words, found in the content's tree: the sheet's accessible name, as 1.2 named it. */
function titleOf(children: ReactNode): string | undefined {
  for (const c of Children.toArray(children)) {
    if (isPart(c, IS_TITLE)) return Children.toArray(c.props.children).filter((x) => typeof x === "string" || typeof x === "number").join("");
    if (isValidElement<{ children?: ReactNode }>(c)) {
      const found = titleOf(c.props.children);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

/** The layout no token decides (1.2's Dialog); what the tokens decide is the recipe's. */
const useStyles = createStyles((t) => ({
  scrim: { alignSelf: "flex-start", width: 375, maxWidth: "100%", justifyContent: "flex-end", paddingTop: 160 }, /* structural: stage: a 375pt phone frame and room above the dialog */
  screen: { alignSelf: "stretch", width: "100%", flex: 1, paddingTop: 0 },
  backdrop: { flex: 1 },
  sheet: { paddingTop: t.space.md, paddingBottom: t.space.xl },
  handle: { alignSelf: "center", marginBottom: t.space.lg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.space.sm, marginBottom: t.space.lg },
  title: { flexShrink: 1 },
  content: { gap: t.space.md },
  error: { flexDirection: "row", alignItems: "flex-start", gap: t.space.xs, marginBottom: t.space.md, padding: t.space.sm },
  errorText: { flex: 1 },
  actions: { gap: t.space.sm },
  keyboard: { height: 291, alignItems: "center", justifyContent: "center" }, /* structural: stage: the height of the iPhone keyboard the demo stands in for */
}));

/** An icon's size is its width and height; what else a part's style sets goes on the glyph. */
const glyphBox = (view: ViewStyle) => {
  const { width, height: _h, ...rest } = view;
  return { size: width as number, rest: Object.keys(rest).length ? rest : undefined };
};

export interface SheetContentOptions {
  role: "dialog" | "alertdialog";
  /** A form's sheet rises above the keyboard (KeyboardAvoidingView). */
  lift: boolean;
  dismissible: boolean;
  keyboard: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: ViewStyle;
  className?: string;
  children?: ReactNode;
}

/** The sheet: scrim, lift, sheet, handle, the parts, the home inset; in the host when there is one, else in place. */
export function SheetContent({ role, lift, dismissible, keyboard, accessibilityLabel, testID, style, className, children }: SheetContentOptions) {
  const id = useContext(SheetIdContext);
  const words = useContext(SheetWordsContext);
  const naming = useContext(SheetNamingContext);
  const hosted = useContext(PortalHostContext);
  const { open, onOpenChange, nativeID } = useRootContext();
  const s = useStyles();
  const r = useRecipe(recipes.dialog, {});
  const close = () => onOpenChange(false);
  // Android's back closes it, while it may be dismissed.
  useBackHandler(open && dismissible ? close : undefined);
  if (!open) return null;
  const Lift = lift ? KeyboardAvoidingView : View;
  const drawn = (
    <Enter testID={partId(testID, id, "root")} {...slotProps(`${id}-overlay`)} motion="fade" style={[s.scrim, hosted && s.screen, r.root.view]}>
      {hosted ? <Pressable testID={partId(testID, id, "backdrop")} accessible={false} style={s.backdrop} onPress={() => dismissible && close()} /> : null}
      <Lift {...(lift ? { behavior: Platform.OS === "ios" ? ("padding" as const) : undefined } : null)}>
        <Enter
          testID={partId(testID, id, "sheet")}
          {...slotProps(`${id}-content`)}
          motion="slide-up"
          role={role}
          aria-modal
          accessibilityViewIsModal
          nativeID={naming.nativeID}
          accessibilityLabel={naming.accessibilityLabel ?? accessibilityLabel ?? titleOf(children)}
          onAccessibilityEscape={() => dismissible && close()}
          {...(className ? { className } : null)}
          style={[s.sheet, r.sheet.view, style]}
        >
          <Pressable testID={partId(testID, id, "handle")} accessibilityRole="button" accessibilityLabel={words.dismiss} hitSlop={12} onPress={() => dismissible && close()} style={[s.handle, r.handle.view]} />
          <DismissContext.Provider value={dismissible}>{children}</DismissContext.Provider>
          {keyboard ? null : <View testID={partId(testID, id, "home")} style={r.home.view} />}
        </Enter>
      </Lift>
      {keyboard ? (
        <View testID={partId(testID, id, "keyboard")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.keyboard, r.keyboard.view]}>
          <Text testID={partId(testID, id, "keyboardLabel")} style={[r.keyboardLabel.view, r.keyboardLabel.text]}>{words.keyboard}</Text>
        </View>
      ) : null}
    </Enter>
  );
  return hosted ? <Portal>{drawn}</Portal> : drawn;
}

/** The header: the title, and the close button at its end (the phone's sheet always has one). */
export function SheetHeader({ children, testID }: { children?: ReactNode; testID?: string }) {
  const s = useStyles();
  const words = useContext(SheetWordsContext);
  const { onOpenChange } = useRootContext();
  return (
    <View {...slotProps(`${useContext(SheetIdContext)}-header`)} testID={testID} style={s.header}>
      <InHeaderContext.Provider value>{children}</InHeaderContext.Provider>
      <IconButton icon="x" label={words.close} onPress={() => onOpenChange(false)} />
    </View>
  );
}

/** The title: two lines, then truncated; a screen reader starts here when the sheet opens. */
export function SheetTitle({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const s = useStyles();
  const r = useRecipe(recipes.dialog, {});
  const heading = useRef<Text>(null);
  useEffect(() => {
    const node = Platform.OS === "web" || !heading.current ? null : findNodeHandle(heading.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, []);
  return (
    <Text ref={heading} testID={partId(testID, id, "title")} {...slotProps(`${id}-title`)} accessibilityRole="header" numberOfLines={2} style={[s.title, r.title.view, r.title.text]}>
      {children}
    </Text>
  );
}

/** What will be lost, in words (in a header, a dialog's subtitle: not drawn on the phone). */
export function SheetDescription({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const inHeader = useContext(InHeaderContext);
  const r = useRecipe(recipes.dialog, {});
  if (inHeader) return null;
  return (
    <Text testID={partId(testID, id, "body")} {...slotProps(`${id}-description`)} style={[r.body.view, r.body.text]}>
      {children}
    </Text>
  );
}

/** Between the title and the buttons: the description as it is, then the rest (fields) in one column. */
export function SheetBody({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const s = useStyles();
  const list = Children.toArray(children);
  const said = list.filter((c) => isPart(c, IS_DESCRIPTION));
  const rest = list.filter((c) => !isPart(c, IS_DESCRIPTION));
  return (
    <>
      {said}
      {rest.length ? (
        <View testID={testID} {...slotProps(`${id}-body`)} style={s.content}>
          {rest}
        </View>
      ) : null}
    </>
  );
}

/** Why the last attempt failed: said when it appears or changes (iOS has no live regions). */
export function SheetError({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const s = useStyles();
  const r = useRecipe(recipes.dialog, {});
  const errorIcon = glyphBox(r.errorIcon.view);
  const { t } = useTheme();
  const words = typeof children === "string" ? children : "";
  useEffect(() => {
    if (words) announce(words);
  }, [words]);
  return (
    <View testID={partId(testID, id, "error")} {...slotProps(`${id}-error`)} style={[s.error, r.error.view]}>
      <Icon testID={partId(testID, id, "errorIcon")} name="circle-alert" size={errorIcon.size} color={r.errorIcon.text.color ?? r.error.text.color} style={{ ...errorIcon.rest, marginTop: t.space["3xs"] }} />
      <Text testID={partId(testID, id, "errorText")} style={[s.errorText, r.errorText.view, r.errorText.text]}>
        {children}
      </Text>
    </View>
  );
}

/** The buttons: the action first and Cancel under it (the order the app writes them is the web's), each full width. */
export function SheetFooter({ children, testID }: { children?: ReactNode; testID?: string }) {
  const id = useContext(SheetIdContext);
  const s = useStyles();
  const list = Children.toArray(children).reverse();
  return (
    <View testID={testID} {...slotProps(`${id}-footer`)} style={s.actions}>
      {list.map((c) => (isValidElement<{ style?: unknown }>(c) ? cloneElement(c, { style: c.props.style ?? stretch }) : c))}
    </View>
  );
}

/** Closes the sheet, unless it must be answered (a part that closes it from inside: Cancel, the action once done). */
export function useSheetClose(): () => void {
  const { onOpenChange } = useRootContext();
  return () => onOpenChange(false);
}
export function useSheetDismissible(): boolean {
  return useContext(DismissContext);
}
