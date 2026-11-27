import { Pressable, Text, View, type ViewStyle } from "react-native";
import { recipes, type MenuItem } from "@antfabric/ui-core";
import { createStyles, useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { usePress } from "../../lib/press";
import { partStyle, useRecipe, type PartStyles } from "../../lib/recipe";
import { partId, rootProps, type RootProps } from "../../lib/root-props";

export interface MenuRowsProps extends RootProps {
  /** The rows' accessibility label. */
  label?: string;
  items?: MenuItem[];
  /** A row was chosen. For a toggle row the caller flips its `checked`. */
  onSelect?: (item: MenuItem) => void;
  onClose?: () => void;
  /** Per-part styles over the theme. */
  styles?: PartStyles<"context-menu">;
  style?: ViewStyle;
}

/** The layout no token decides; what the tokens decide is the recipe's. */
const useStyles = createStyles((t) => ({
  root: { alignItems: "flex-end", gap: t.space["2xs"] },
  panel: { maxWidth: "100%", padding: t.space.xs },
  bare: { width: "100%", padding: 0, borderWidth: 0, borderRadius: 0, boxShadow: "none" },
  separator: { marginVertical: t.space["2xs"] },
  section: { paddingHorizontal: t.space.md, paddingTop: t.space.xs, paddingBottom: t.space["2xs"] },
  row: { flexDirection: "row", gap: t.space.md, paddingHorizontal: t.space.md, paddingVertical: t.space.smMd },
  rowText: { flex: 1, minWidth: 0 },
  count: { fontVariant: ["tabular-nums"] },
  tickBox: { alignItems: "center", justifyContent: "center" },
}));

/** An icon's size is its width and height (`size`); what else a part's style sets goes on the glyph. */
const glyphBox = (view: ViewStyle) => {
  const { width, height: _h, ...rest } = view;
  return { size: width as number, rest: Object.keys(rest).length ? rest : undefined };
};

/** "Files, None" · "Mute channel, No badges unless someone @mentions you" */
const spoken = (item: MenuItem) => `${item.label ?? ""}${item.count != null ? `, ${item.count}` : ""}${item.sublabel ? `, ${item.sublabel}` : ""}`;

function MenuRow({ item, checked, testID, styles, onPress }: { item: MenuItem; checked: boolean; testID?: string; styles?: PartStyles<"context-menu">; onPress: () => void }) {
  const { t } = useTheme();
  const s = useStyles();
  const press = usePress({ disabled: item.disabled });
  const toggle = typeof item.checked === "boolean";
  const part = item.tone === "danger" ? "rowDanger" : "row";
  // A phone has no hover, so there is none here.
  const r = useRecipe(recipes["context-menu"], { state: { pressed: press.pressed, focus: press.focused, disabled: press.disabled, on: checked }, styles });
  const fg = r[part].text.color;
  const icon = partStyle(r, "rowIcon", { view: { marginTop: item.sublabel ? 1 : 0 }, text: { color: fg } });
  const iconGlyph = glyphBox(icon.view);
  const label = partStyle(r, "rowLabel", { text: { color: fg } });
  const tickIcon = glyphBox(r.rowTickIcon.view);
  return (
    <Pressable
      testID={partId(testID, "context-menu", part)}
      accessibilityRole={toggle ? "checkbox" : "menuitem"}
      accessibilityLabel={spoken(item)}
      accessibilityState={{ disabled: press.disabled, checked: toggle ? checked : undefined }}
      disabled={press.disabled}
      onPress={() => onPress()}
      {...press.handlers}
      style={[s.row, partStyle(r, part, { view: { alignItems: item.sublabel ? "flex-start" : "center" } }).view]}
    >
      {item.icon ? <Icon testID={partId(testID, "context-menu", "rowIcon")} name={item.icon} size={iconGlyph.size} color={icon.text.color} style={iconGlyph.rest} /> : null}
      <View testID={partId(testID, "context-menu", "rowText")} style={[s.rowText, r.rowText.view]}>
        <Text testID={partId(testID, "context-menu", "rowLabel")} numberOfLines={1} style={[label.view, label.text]}>
          {item.label}
        </Text>
        {item.sublabel ? (
          <Text testID={partId(testID, "context-menu", "rowSublabel")} numberOfLines={1} style={[r.rowSublabel.view, r.rowSublabel.text]}>
            {item.sublabel}
          </Text>
        ) : null}
      </View>
      {item.count != null ? (
        <Text testID={partId(testID, "context-menu", "rowCount")} numberOfLines={1} accessibilityElementsHidden importantForAccessibility="no" style={[s.count, r.rowCount.view, r.rowCount.text]}>
          {item.count}
        </Text>
      ) : null}
      {toggle ? (
        <View testID={partId(testID, "context-menu", "rowTick")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.tickBox, r.rowTick.view]}>
          {checked ? (
            <Enter motion="pop">
              <Icon testID={partId(testID, "context-menu", "rowTickIcon")} name="check" size={tickIcon.size} strokeWidth={t.size.stroke.tick} color={r.rowTickIcon.text.color ?? r.rowTick.text.color} style={tickIcon.rest} />
            </Enter>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

/**
 * ContextMenu's rows, as 1.2's Menu drew them with `bare`: rows only, on the surface (the long-press sheet) that already is one. Kept until
 * ContextMenu converts to parts.
 */
export function MenuRows({ label, items = [], onSelect, styles, style, testID, ...rest }: MenuRowsProps) {
  const s = useStyles();
  const r = useRecipe(recipes["context-menu"], { styles });
  return (
    <View style={[s.root, { alignSelf: "stretch" }, style]}>
      {/* The rows inside a sheet arrive with the sheet. */}
      <Enter testID={partId(testID, "context-menu", "rows")} motion={null} accessibilityRole="menu" accessibilityLabel={label} {...rootProps(rest)} style={[s.panel, partStyle(r, "rows", { view: s.bare }).view]}>
        {items.map((item, i) => {
          if (item.type === "separator") return <View key={i} testID={partId(testID, "context-menu", "rowsSeparator")} style={[s.separator, r.rowsSeparator.view]} />;
          if (item.type === "label")
            return (
              <Text key={i} testID={partId(testID, "context-menu", "rowsSection")} numberOfLines={1} style={[s.section, r.rowsSection.view, r.rowsSection.text]}>
                {item.label}
              </Text>
            );
          return <MenuRow key={i} item={item} checked={!!item.checked} testID={testID} styles={styles} onPress={() => onSelect?.(item)} />;
        })}
      </Enter>
    </View>
  );
}
