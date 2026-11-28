import { Platform, Text, View, type ViewProps, type ViewStyle } from "react-native";
import { defineVariants, messageDividerPhone, useStrings, type KitStrings } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { withClassNames } from "../../lib/class-names";
import { useTheme } from "../../theme";

export type MessageDividerKind = "date" | "new";

/** The part names a `classNames` entry is keyed by. */
export type MessageDividerSlot = keyof typeof messageDividerPhone.slots;

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and the phone's own classes. */
const phone = defineVariants(messageDividerPhone, { merge: nativeClasses });

export interface MessageDividerProps extends RootProps, Pick<ViewProps, "children"> {
  /** date marks a day boundary; new marks the first message you have not read. */
  kind?: MessageDividerKind;
  /** "Today", "Yesterday", "Monday", "Monday, 27 October" — in the reader's locale and time zone. Ignored for new. Empty reads strings `today`. */
  label?: string;
  /** The translucent day pill shown over the list while it scrolls. Not a button on the phone. */
  sticky?: boolean;
  /** This divider's built-in text ("Today", "New messages", the pill's name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["message-divider"]>;
  /** Classes per part (`message-divider-rule`, `message-divider-label`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<MessageDividerSlot, string>>;
  /** Classes over the row, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** React Native has no backdrop blur of its own; the overlay colour is nearly opaque on a phone. React Native Web has the filter. */
const blur: ViewStyle | undefined = Platform.OS === "web" ? ({ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" } as ViewStyle) : undefined;

/** The web's MessageDivider, drawn from the same spec through Uniwind: a day or the coral "New messages" line, or the translucent day pill over the list. */
export function MessageDivider({ kind = "date", label = "", sticky = false, strings, classNames, className, style, testID, ...rest }: MessageDividerProps) {
  const { t } = useTheme();
  const str = useStrings("message-divider", strings);
  const own = withClassNames(phone({ kind, sticky }), classNames);
  const date = kind === "date";
  const isNew = kind === "new";
  const shown = label || str("today");
  const rule = <View testID={partId(testID, "message-divider", "rule")} {...slotProps("message-divider-rule")} className={own["message-divider-rule"]} />;
  const text = (
    <Text testID={partId(testID, "message-divider", "label")} {...slotProps("message-divider-label")} maxFontSizeMultiplier={fontScale.chrome} numberOfLines={1} className={own["message-divider-label"]}>
      {shown}
    </Text>
  );
  return (
    <View
      accessible={!sticky || date}
      accessibilityRole={date && !sticky ? "header" : undefined}
      role={isNew ? "separator" : undefined}
      accessibilityLabel={isNew ? str("newMessages") : sticky ? str("showing", { label: shown }) : shown}
      {...rootProps(rest)}
      testID={partId(testID, "message-divider", "root")}
      {...slotProps("message-divider")}
      className={nativeClasses(own["message-divider"], className)}
      style={style}
    >
      {!sticky ? rule : null}
      {date && !sticky ? text : null}
      {date && sticky ? (
        <View testID={partId(testID, "message-divider", "stickyPill")} {...slotProps("message-divider-sticky-pill")} className={own["message-divider-sticky-pill"]} style={[shadowStyle(t, "card"), blur]}>
          {text}
        </View>
      ) : null}
      {isNew ? (
        <Text
          testID={partId(testID, "message-divider", "newLabel")}
          {...slotProps("message-divider-new-label")}
          maxFontSizeMultiplier={fontScale.chrome}
          numberOfLines={1}
          className={own["message-divider-new-label"]}
          style={{ letterSpacing: t.font.size.caption * 0.02 }}
        >
          {str("newMessages")}
        </Text>
      ) : null}
      {!sticky ? rule : null}
    </View>
  );
}
