import { useEffect, useMemo, useRef } from "react";
import { AccessibilityInfo, Animated, PanResponder, Platform, Text, View, findNodeHandle, type ViewStyle } from "react-native";
import { defineVariants, updateBannerPhone, useControllable, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { useTheme } from "../../theme";
import { announce, useBackHandler } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { Button } from "../actions/button";
import { stretch } from "../../lib/layout";

/** The phone's own geometry (`updateBannerPhone`), over the web's slots, through Uniwind. */
const updateBanner = defineVariants(updateBannerPhone, { merge: nativeClasses });

/** The restart sheet is an Animated view Uniwind reads `className` on. */
const Sheet = withUniwind(Animated.View);

export type UpdateBannerStage = "available" | "downloading" | "installing" | "ready" | "failed" | "checking" | "latest" | "store-required";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type UpdateBannerSlot = Exclude<keyof typeof updateBannerPhone.slots, "update-banner">;

export interface UpdateBannerProps extends RootProps {
  /** The phone: checking → downloading → ready, or latest, failed, or store-required for a native change. */
  stage?: UpdateBannerStage;
  version: string;
  /** The updater's own sentence, verbatim. Default: the `errorDefault` string. */
  error?: string;
  /** The running bundle's version (expoConfig.version). */
  appVersion: string;
  /** The Restart to apply? sheet is open. */
  confirm?: boolean;
  /** Reports the request Check again makes (checking). The card waits for the app to pass the new `stage`; it never moves it. */
  onStageChange?: (stage: UpdateBannerStage) => void;
  /** Open the store for a store-required version. */
  onApply?: () => void;
  /** Restart now: reload onto the downloaded update. */
  onRestart?: () => void;
  /** Check again: the button spins until the app answers with `stage` or `error`, or the promise settles. */
  onCheck?: () => void | Promise<unknown>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<UpdateBannerSlot, string>>;
  /** This card's built-in text (the version line, the notes, the buttons, the restart sheet) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["update-banner"]>;
  style?: ViewStyle;
}

/** A drag down past this far (or a flick) puts the sheet away, as Later does. */
const DISMISS = 80;

/** The sheet follows a downward drag and puts itself away past DISMISS, or springs back. */
function useSwipeDown(onDismiss: () => void) {
  const y = useRef(new Animated.Value(0)).current;
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const pan = useMemo(() => {
    const native = Platform.OS !== "web";
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx),
      onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS || g.vy > 0.8) dismiss.current();
        Animated.spring(y, { toValue: 0, useNativeDriver: native, bounciness: 0 }).start();
      },
      onPanResponderTerminate: () => Animated.spring(y, { toValue: 0, useNativeDriver: native, bounciness: 0 }).start(),
    });
  }, [y]);
  return { y, handlers: pan.panHandlers };
}

/**
 * What the app says about a new release, on the phone: a card with the version row, the failure or the note and the buttons (Check again, Restart to apply,
 * the store), and the "Restart to apply?" sheet (a grabber that drags it away, Android's back button, the screen reader's escape). `updateBannerPhone`
 * draws it through Uniwind, composed with the kit's Button.
 */
export function UpdateBanner({
  stage: current = "available",
  version,
  error,
  appVersion,
  confirm: confirmProp = false,
  onStageChange,
  onApply,
  onRestart,
  onCheck,
  classNames,
  className,
  strings,
  style,
  testID,
  ...rest
}: UpdateBannerProps) {
  const { os, t } = useTheme();
  const str = useStrings("update-banner", strings);
  const c = mergeSlots(updateBanner(), classNames, "update-banner");
  // Check again reports the request and spins until the app answers (the stage is expo-updates'); Restart to apply opens the sheet and
  // Later puts it away, which is the card's own.
  const { pending, run } = usePending([current, error]);
  const [confirm, setConfirm] = useControllable(confirmProp);
  const swipe = useSwipeDown(() => setConfirm(false));
  const busy = current === "checking" || current === "downloading" || current === "available";
  const store = os === "ios" ? str("storeApple") : str("storeGoogle");
  // iOS has no live regions: a failure, the latest-version note and the store notice are spoken when they appear (a failure cuts in).
  const said = current === "failed" ? error || str("errorDefault") : current === "latest" ? str("latest") : current === "store-required" ? str("storeRequired", { version, store }) : "";
  useEffect(() => {
    if (said) announce(said);
  }, [said]);
  // Android's back button puts the restart sheet away, as Later does.
  useBackHandler(() => setConfirm(false), confirm);
  // A screen reader starts at the restart sheet's title when it opens, as it does in a Dialog.
  const sheetTitle = useRef<Text>(null);
  useEffect(() => {
    const node = confirm && Platform.OS !== "web" && sheetTitle.current ? findNodeHandle(sheetTitle.current) : null;
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, [confirm]);
  return (
    <View {...rootProps(rest)} testID={partId(testID, "update-banner", "root")} {...slotProps("update-banner")} className={nativeClasses(c.root, className)} style={style}>
      <View testID={partId(testID, "update-banner", "card")} {...slotProps("update-banner-card")} className={c.card}>
        <View testID={partId(testID, "update-banner", "versionRow")} {...slotProps("update-banner-version-row")} className={c.versionRow}>
          <View testID={partId(testID, "update-banner", "versionTile")} {...slotProps("update-banner-version-tile")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c.versionTile}>
            <PartClasses.Provider value={{ icon: { slot: "update-banner-version-icon", className: c.versionIcon, colorClassName: c.versionIcon, testID: partId(testID, "update-banner", "versionIcon") } }}>
              <Icon name="smartphone" />
            </PartClasses.Provider>
          </View>
          <Text testID={partId(testID, "update-banner", "versionText")} {...slotProps("update-banner-version-text")} maxFontSizeMultiplier={fontScale.content} className={c.versionText}>{str.parts("appVersion", { version: appVersion })}</Text>
        </View>
        {current === "failed" ? (
          <Text testID={partId(testID, "update-banner", "error")} {...slotProps("update-banner-error")} maxFontSizeMultiplier={fontScale.content} className={c.error}>
            {error || str("errorDefault")}
          </Text>
        ) : null}
        {current === "latest" ? (
          <Text testID={partId(testID, "update-banner", "note")} {...slotProps("update-banner-note")} maxFontSizeMultiplier={fontScale.content} className={c.note}>
            {str("latest")}
          </Text>
        ) : null}
        {current === "store-required" ? <Text testID={partId(testID, "update-banner", "note")} {...slotProps("update-banner-note")} maxFontSizeMultiplier={fontScale.content} className={c.note}>{str("storeRequired", { version, store })}</Text> : null}
        {current === "ready" || current === "installing" ? (
          <Button size="lg" loading={current === "installing"} onPress={() => setConfirm(true)} style={stretch}><Icon name="refresh-cw" />{str("restartToApply")}</Button>
        ) : null}
        {busy || current === "latest" || current === "failed" ? (
          <Button
            size="lg"
            variant="secondary"
            loading={busy || pending}
            onPress={() =>
              run(
                onStageChange || onCheck
                  ? () => {
                      onStageChange?.("checking");
                      return onCheck?.();
                    }
                  : undefined,
              )
            }
            style={stretch}
          >
            <Icon name="cloud-download" />
            {str("check")}
          </Button>
        ) : null}
        {current === "store-required" ? (
          <Button size="lg" onPress={() => onApply?.()} style={stretch}>{os === "ios" ? str("openAppStore") : str("openGooglePlay")}<Icon name="external-link" /></Button>
        ) : null}
      </View>
      {confirm ? (
        <Enter motion="slide-up" role="dialog" aria-modal accessibilityLabel={str("confirmTitle")} accessibilityViewIsModal onAccessibilityEscape={() => setConfirm(false)}>
          <Sheet testID={partId(testID, "update-banner", "sheet")} {...slotProps("update-banner-sheet")} {...swipe.handlers} className={c.sheet} style={[shadowStyle(t, "modal"), { transform: [{ translateY: swipe.y }] }]}>
            <View testID={partId(testID, "update-banner", "grabber")} {...slotProps("update-banner-grabber")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c.grabber} />
            <Text ref={sheetTitle} testID={partId(testID, "update-banner", "sheetTitle")} {...slotProps("update-banner-sheet-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={c.sheetTitle}>
              {str("confirmTitle")}
            </Text>
            <Text testID={partId(testID, "update-banner", "sheetBody")} {...slotProps("update-banner-sheet-body")} maxFontSizeMultiplier={fontScale.content} className={c.sheetBody}>
              {str("confirmBody")}
            </Text>
            <Button size="lg" onPress={() => onRestart?.()} style={stretch}>{str("restartNow")}</Button>
            <Button size="lg" variant="ghost" onPress={() => setConfirm(false)} style={stretch}>{str("later")}</Button>
          </Sheet>
        </Enter>
      ) : null}
    </View>
  );
}
