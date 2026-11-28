import { useEffect, useRef } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, permissionPromptSheet, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useResolveClassNames, withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { GlassSurface } from "../../lib/glass";
import { Icon } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, nativeText, shadowStyle, splitType } from "../../lib/utils";
import { Button } from "../actions/button";
import { stretch } from "../../lib/layout";

/** The card and the sheet arrive with an entrance, with Uniwind reading the card's `className`. */
const Enter = withUniwind(Entering);

/** The phone's sheet of classes: the card, the bottom sheet's handle, the tile tinted by `permission`, the larger type. */
const permissionPrompt = defineVariants(permissionPromptSheet, { merge: nativeClasses });

export type PermissionPromptPermission = "default" | "granted" | "denied" | "unsupported";
export type PermissionPromptPresentation = "card" | "sheet";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type PermissionPromptSlot = "permission-prompt-card" | "permission-prompt-handle" | "permission-prompt-tile" | "permission-prompt-tile-icon" | "permission-prompt-title" | "permission-prompt-body" | "permission-prompt-foot";

export interface PermissionPromptProps extends RootProps {
  /** The OS's answer. default = never asked. */
  permission?: PermissionPromptPermission;
  /** card is the prompt on its own. sheet: the prompt IS the bottom sheet — full width, top corners rounded, a grab handle. */
  presentation?: PermissionPromptPresentation;
  /** Runs the OS request, from this tap, never on load. Turn on spins until the app passes the answer as `permission`, or the returned promise settles. */
  onAllow?: () => void | Promise<unknown>;
  onLater?: () => void;
  /** iOS provisional authorisation: deliver quietly to Notification Center without asking. */
  onQuiet?: () => void;
  onOpenSettings?: () => void;
  onTest?: () => void;
  /** Classes over the prompt's root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<PermissionPromptSlot, string>>;
  /** This prompt's built-in text (titles, explanations, buttons) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["permission-prompt"]>;
  style?: ViewStyle;
}

/** What no class says: the sheet's floating inset and glass corners (a token each), and the rows' layout (not parts). */
const useStyles = createStyles((t) => ({
  sheetBox: { alignSelf: "stretch", width: "100%" },
  // Under Liquid Glass the sheet floats: inset from the edges, every corner rounded.
  sheetGlass: { alignSelf: "stretch", marginHorizontal: t.space.sm, marginBottom: t.space.sm },
}));

export function PermissionPrompt({ permission = "default", presentation = "card", onAllow, onLater, onQuiet, onOpenSettings, onTest, className, classNames, strings, style, testID, ...rest }: PermissionPromptProps) {
  const { os, glass, t } = useTheme();
  const s = useStyles();
  const str = useStrings("permission-prompt", strings);
  // Turn on reports the request and spins until the app passes the OS's answer as `permission` (or the promise settles): a dismissed
  // prompt leaves it as it was, and the prompt never says on before the OS does.
  const state = permission;
  const { pending, run } = usePending([permission]);
  const sheet = presentation === "sheet";
  const ios = os === "ios";
  const titleKey = state === "unsupported" ? "titleUnsupportedBuild" : state === "denied" ? "titleOff" : state === "granted" ? "titleOn" : "titleAsk";
  const bodyKey =
    state === "unsupported"
      ? "bodyUnsupportedPhone"
      : state === "denied"
        ? ios
          ? "bodyBlockedIos"
          : "bodyBlockedAndroid"
        : state === "granted"
          ? ios
            ? "bodyOnIos"
            : "bodyOnAndroid"
          : ios
            ? "bodyAskIos"
            : "bodyAskAndroid";
  const c = mergeSlots(permissionPrompt({ permission: state, presentation }), classNames, "permission-prompt");
  const type = splitType(c.root);
  // The tile's ink is its icon's: React Native has no inherited colour.
  const tile = splitType(c.tile);
  // The glass sheet takes the material's surface: its classes as a style (a glass view has no `className`).
  const rootStyle = useResolveClassNames(type.view);
  // Plain objects, like the class-resolved style under them: a registered style would lose to it (React Native Web puts those in classes).
  const glassCorners: ViewStyle = { borderTopLeftRadius: t.sheet.glassRadius, borderTopRightRadius: t.sheet.glassRadius, borderBottomLeftRadius: t.sheet.glassRadius, borderBottomRightRadius: t.sheet.glassRadius, borderTopWidth: 0 };
  // iOS has no live regions: the new answer's title is spoken when it changes.
  const was = useRef(state);
  useEffect(() => {
    if (was.current === state) return;
    was.current = state;
    announce(str(titleKey));
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const content = (
    <>
      {sheet ? <View testID={partId(testID, "permission-prompt", "handle")} {...slotProps("permission-prompt-handle")} accessibilityElementsHidden importantForAccessibility="no" className={c.handle} /> : null}
      <View testID={partId(testID, "permission-prompt", "head")} {...slotProps("permission-prompt-head")} className={c.head}>
        <View testID={partId(testID, "permission-prompt", "tile")} {...slotProps("permission-prompt-tile")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={tile.view}>
          <PartClasses.Provider value={{ icon: { slot: "permission-prompt-tile-icon", className: c.tileIcon, colorClassName: tile.text, testID: partId(testID, "permission-prompt", "tileIcon") } }}>
            <Icon name={state === "granted" ? "bell-ring" : state === "default" ? "bell" : "bell-off"} />
          </PartClasses.Provider>
        </View>
        <Text testID={partId(testID, "permission-prompt", "title")} {...slotProps("permission-prompt-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.title)}>
          {str(titleKey)}
        </Text>
      </View>
      <Text testID={partId(testID, "permission-prompt", "body")} {...slotProps("permission-prompt-body")} maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.body)}>
        {str(bodyKey)}
      </Text>
      {state !== "unsupported" ? (
        <View testID={partId(testID, "permission-prompt", "actions")} {...slotProps("permission-prompt-actions")} className={c.actions}>
          {state === "default" ? (
            <Button
              loading={pending}
              onPress={() => run(onAllow)}
              style={stretch}
            >
              <Icon name="bell" />
              {str("turnOn")}
            </Button>
          ) : null}
          {state === "default" && ios ? <Button variant="ghost" onPress={() => onQuiet?.()} style={stretch}>{str("quiet")}</Button> : null}
          {state === "default" ? <Button variant="ghost" onPress={() => onLater?.()} style={stretch}>{str("notNow")}</Button> : null}
          {state === "granted" ? <Button variant="secondary" onPress={() => onTest?.()} style={stretch}>{str("test")}</Button> : null}
          {state === "denied" ? <Button onPress={() => onOpenSettings?.()} style={stretch}>{str("openSettings")}<Icon name="external-link" /></Button> : null}
        </View>
      ) : null}
      {state === "default" ? (
        <Text testID={partId(testID, "permission-prompt", "foot")} {...slotProps("permission-prompt-foot")} maxFontSizeMultiplier={fontScale.content} className={nativeText(type.text, c.foot)}>
          {str("footPhone")}
        </Text>
      ) : null}
    </>
  );
  return (
    <Enter
      motion={sheet ? "slide-up" : "pop"}
      testID={sheet ? undefined : partId(testID, "permission-prompt", "card")}
      {...(sheet ? null : slotProps("permission-prompt-card"))}
      role="region"
      accessibilityLabel={str("notifications")}
      {...rootProps(rest)}
      className={sheet ? undefined : c.card}
      style={[sheet ? (glass ? s.sheetGlass : s.sheetBox) : null, style]}
    >
      {/* Only the sheet takes glass; the card stays opaque so the explanation reads cleanly wherever it sits. */}
      {sheet ? (
        <GlassSurface testID={partId(testID, "permission-prompt", "root")} slot="permission-prompt" style={[rootStyle, shadowStyle(t, "modal")]} glassStyle={glassCorners}>
          {content}
        </GlassSurface>
      ) : (
        <View testID={partId(testID, "permission-prompt", "root")} {...slotProps("permission-prompt")} className={nativeClasses(type.view, className)} style={shadowStyle(t, "modal")}>
          {content}
        </View>
      )}
    </Enter>
  );
}
