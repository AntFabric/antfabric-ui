import { useContext, useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, Platform, ScrollView, Text, View, findNodeHandle, type ViewStyle } from "react-native";
import { defineVariants, sidePanelSheet, sidePanelSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { DrawerFlagsContext, SheetContent as ContentPart, useSheetClose, useSheetDismissible } from "../../lib/modal";
import { Icon } from "../../lib/icon";
import { slotProps } from "../../lib/part-classes";
import { partId, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses } from "../../lib/utils";
import { Button } from "../actions/button";
import { Sheet } from "../overlays/sheet";

const sidePanel = defineVariants(sidePanelSpec, { merge: nativeClasses });
const { heading: headingClass, content: contentClass } = defineVariants(sidePanelSheet, { merge: nativeClasses })();

/** The web's drawings; the phone always draws the full-height Sheet. */
export type SidePanelMode = "auto" | "docked" | "overlay";

/**
 * The parts a product styles through `classNames`, by the `data-slot` each draws (the root takes `className`). `side-panel-back` and
 * `side-panel-close` are the header's ghost icon Buttons, which keep their own `data-slot="button"`: their classes merge onto the Button.
 */
export type SidePanelSlot = Exclude<keyof typeof sidePanelSpec.slots, "side-panel"> | "side-panel-back" | "side-panel-close";

export interface SidePanelProps extends RootProps {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the panel holds its own, starting closed. */
  open?: boolean;
  /** Every open and close the panel asks for: the ✕, the handle, a drag down, the backdrop, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The panel's name, in its header: the sheet's accessible name too. Left out, name it with `accessibilityLabel`. */
  title?: ReactNode;
  /** A line under the title. */
  description?: ReactNode;
  /** Draws a back button before the title, for a step back inside the panel. */
  onBack?: () => void;
  /** The web's drawing; the phone always draws the full-height Sheet. */
  mode?: SidePanelMode;
  /** The web's docking width; the phone always draws the full-height Sheet. */
  dockAt?: number;
  /** What the panel holds, in its body, which scrolls. */
  children?: ReactNode;
  /** Pinned under the body (a reply box), above the home inset; it rises with the keyboard, with the sheet. */
  footer?: ReactNode;
  /** Classes over the sheet, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<SidePanelSlot, string>>;
  style?: ViewStyle;
  /** This panel's built-in text (the close and back buttons' names) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["side-panel"]>;
}

/** The words of a title given as text: the sheet's accessible name. */
const wordsOf = (node: ReactNode): string | undefined => (typeof node === "string" || typeof node === "number" ? String(node) || undefined : undefined);

interface InsideProps {
  title?: ReactNode;
  description?: ReactNode;
  onBack?: () => void;
  slots: ReturnType<typeof slotsOf>;
  classNames?: SidePanelProps["classNames"];
  strings?: SidePanelProps["strings"];
  testID?: string;
  children?: ReactNode;
  footer?: ReactNode;
}

const slotsOf = (classNames: SidePanelProps["classNames"]) => mergeSlots(sidePanel(), classNames, "side-panel");

/** The header (back, the title over its description, close), the body that scrolls and the pinned footer, inside the Sheet. Dragging the header drags the sheet. */
function PanelInside({ title, description, onBack, slots, classNames, strings, testID, children, footer }: InsideProps) {
  const s = useStrings("side-panel", strings);
  const { os } = useTheme();
  const close = useSheetClose();
  const dismissible = useSheetDismissible();
  const { pan } = useContext(DrawerFlagsContext);
  const heading = useRef<Text>(null);
  // A screen reader starts at the title when the panel opens, as at a Sheet's.
  useEffect(() => {
    const node = Platform.OS === "web" || !heading.current ? null : findNodeHandle(heading.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, []);
  const hasTitle = title !== undefined && title !== null && title !== "";
  return (
    <>
      <View testID={partId(testID, "side-panel", "header")} {...slotProps("side-panel-header")} className={slots.header} {...pan}>
        {onBack ? (
          <Button size="icon-sm" variant="ghost" accessibilityLabel={s("back")} onPress={() => onBack()} className={classNames?.["side-panel-back"]}>
            <Icon name={os === "android" ? "arrow-left" : "chevron-left"} />
          </Button>
        ) : null}
        <View className={headingClass}>
          {hasTitle ? (
            <Text ref={heading} testID={partId(testID, "side-panel", "title")} {...slotProps("side-panel-title")} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={slots.title}>
              {title}
            </Text>
          ) : null}
          {description ? (
            <Text testID={partId(testID, "side-panel", "description")} {...slotProps("side-panel-description")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={slots.description}>
              {description}
            </Text>
          ) : null}
        </View>
        {dismissible ? (
          <Button size="icon-sm" variant="ghost" accessibilityLabel={s("close")} onPress={() => close()} className={classNames?.["side-panel-close"]}>
            <Icon name="x" />
          </Button>
        ) : null}
      </View>
      <ScrollView testID={partId(testID, "side-panel", "body")} {...slotProps("side-panel-body")} className={slots.body} contentContainerClassName={contentClass} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? (
        <View testID={partId(testID, "side-panel", "footer")} {...slotProps("side-panel-footer")} className={slots.footer}>
          {footer}
        </View>
      ) : null}
    </>
  );
}

/**
 * The phone's SidePanel: the kit's Sheet, full height (up to the screen's header row), with the panel's own header (back, title, close) and
 * a body that scrolls. It is dragged down, or closed with the handle, the backdrop or Android's back, as any Sheet. `mode` and `dockAt` are
 * the web's: a phone screen has no room to dock a panel beside its content.
 */
export function SidePanel({ open, onOpenChange, title, description, onBack, mode: _mode, dockAt: _dockAt, className, classNames, style, children, footer, strings, testID, nativeID, accessibilityLabel }: SidePanelProps) {
  const [shown = false, setOpen] = useControllable(open, onOpenChange);
  const slots = slotsOf(classNames);
  return (
    <Sheet open={shown} onOpenChange={setOpen} nativeID={nativeID} accessibilityLabel={accessibilityLabel ?? wordsOf(title)}>
      <ContentPart role="dialog" lift tall dismissible keyboard={false} testID={testID} className={nativeClasses(slots.root, className)} style={style}>
        <PanelInside title={title} description={description} onBack={onBack} slots={slots} classNames={classNames} strings={strings} testID={testID} footer={footer}>
          {children}
        </PanelInside>
      </ContentPart>
    </Sheet>
  );
}
