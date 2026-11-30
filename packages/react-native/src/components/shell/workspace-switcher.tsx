import { Pressable, Text, View, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import { defineVariants, useControllable, useStrings, workspaceSwitcherPhone, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon, type IconName } from "../../lib/icon";
import { Enter as Entering } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { fontScale } from "../../lib/type";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, shadowStyle } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";
import { Badge } from "../display/badge";

const workspaceSwitcher = defineVariants(workspaceSwitcherPhone, { merge: nativeClasses });

/** The entrance: an Animated view Uniwind reads `className` on. */
const Enter = withUniwind(Entering);

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type WorkspaceSwitcherSlot = keyof typeof workspaceSwitcherPhone.slots;
type Classes = Record<WorkspaceSwitcherSlot, string>;

export interface WorkspaceSwitcherWorkspace {
  /** What `current` matches and the list is keyed by. */
  key: string;
  name: string;
  host: string;
  identity?: AvatarIdentity;
  current?: boolean;
  /** Mentions waiting there: a coral count. */
  mentions?: number;
  /** New messages nobody asked you about: a quiet dot. */
  activity?: boolean;
  signedIn?: boolean;
  src?: string;
}

export interface WorkspaceSwitcherProps extends RootProps {
  /** Every workspace this device has signed into, in the person's own order. */
  workspaces?: WorkspaceSwitcherWorkspace[];
  /** The key of the workspace this app is in. Empty falls back to each workspace's own `current`. */
  current?: string;
  /** The add row's name. Default: the `add` string. */
  addLabel?: string;
  /** A workspace was picked: its key. A signed-out workspace fires it too, so the app can start its sign-in; `current` then stays where it is. */
  onCurrentChange?: (current: string) => void;
  onAdd?: () => void;
  /** Classes over the sheet's root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<WorkspaceSwitcherSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["workspace-switcher"]>;
  style?: ViewStyle;
}

interface Shared {
  p: Classes;
  testID?: string;
  strings?: Partial<KitStrings["workspace-switcher"]>;
}

/** An icon drawn as one of the sheet's parts: its size and ink are read from the part's classes. */
function Glyph({ name, slot, part, p, testID }: { name: IconName; slot: WorkspaceSwitcherSlot; part: string; p: Classes; testID?: string }) {
  return (
    <PartClasses.Provider value={{ icon: { slot, className: p[slot], colorClassName: p[slot], testID: partId(testID, "workspace-switcher", part) } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );
}

function Row({ ws, on, onPress, p, strings, testID }: Shared & { ws: WorkspaceSwitcherWorkspace; on: boolean; onPress: () => void }) {
  const { t } = useTheme();
  const str = useStrings("workspace-switcher", strings);
  const press = usePress();
  const live = !!ws.signedIn;
  const mentions = live && (ws.mentions ?? 0) > 0 ? ws.mentions! : 0;
  // The activity dot is said too, as on the desktop tile: it is not only a dot.
  const activity = live && !!ws.activity && !mentions && !on;
  const said = [on ? str("currentWorkspace") : "", mentions ? str("mentions", { count: mentions }) : "", activity ? str("newMessages") : "", live ? "" : str("signedOut")]
    .filter(Boolean)
    .reduce((label, detail) => str("withDetail", { label, detail }), ws.name);
  return (
    <Pressable
      testID={partId(testID, "workspace-switcher", "row")}
      {...slotProps("workspace-switcher-row")}
      accessibilityRole="button"
      accessibilityLabel={said}
      accessibilityState={{ selected: on }}
      onPress={() => onPress()}
      {...press.handlers}
      className={p["workspace-switcher-row"]}
      data-af-force={press.pressed ? "active" : undefined}
      style={press.focused ? shadowStyle(t, "focus") : undefined}
    >
      <Avatar name={ws.name} src={ws.src ?? ""} shape="square" size="md" identity={ws.identity ?? "ink"} />
      <View {...slotProps("workspace-switcher-text")} className={p["workspace-switcher-text"]}>
        <Text testID={partId(testID, "workspace-switcher", "name")} {...slotProps("workspace-switcher-name")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p["workspace-switcher-name"]}>
          {ws.name}
        </Text>
        <Text testID={partId(testID, "workspace-switcher", "host")} {...slotProps("workspace-switcher-host")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p["workspace-switcher-host"]}>
          {live ? ws.host : str("signedOutHost", { host: ws.host })}
        </Text>
      </View>
      {mentions && !on ? <Badge count={mentions} label={str("mentionsBadge")} className="self-center" /> : null}
      {activity ? <Badge dot variant="neutral" className="self-center" /> : null}
      {on ? (
        <Enter motion="pop">
          <Glyph name="check" slot="workspace-switcher-check" part="check" p={p} testID={testID} />
        </Enter>
      ) : null}
    </Pressable>
  );
}

function AddRow({ label, onPress, p, testID }: Shared & { label: string; onPress: () => void }) {
  const { t } = useTheme();
  const press = usePress();
  return (
    <Pressable
      testID={partId(testID, "workspace-switcher", "row")}
      {...slotProps("workspace-switcher-row")}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onPress()}
      {...press.handlers}
      className={p["workspace-switcher-row"]}
      data-af-force={press.pressed ? "active" : undefined}
      style={press.focused ? shadowStyle(t, "focus") : undefined}
    >
      <View testID={partId(testID, "workspace-switcher", "plus")} {...slotProps("workspace-switcher-plus")} className={p["workspace-switcher-plus"]}>
        <Glyph name="plus" slot="workspace-switcher-plus-icon" part="plusIcon" p={p} testID={testID} />
      </View>
      <View {...slotProps("workspace-switcher-text")} className={p["workspace-switcher-text"]}>
        <Text testID={partId(testID, "workspace-switcher", "name")} {...slotProps("workspace-switcher-name")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p["workspace-switcher-name"]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** The sheet the header photo opens on a long-press: every workspace, the current one ticked. */
export function WorkspaceSwitcher({ workspaces = [], current, addLabel = "", onCurrentChange, onAdd, className, classNames, strings, style, testID, ...rest }: WorkspaceSwitcherProps) {
  const { t } = useTheme();
  const str = useStrings("workspace-switcher", strings);
  const c = workspaceSwitcher({});
  /** Each part's classes with the product's over them. */
  const p = Object.fromEntries((Object.keys(c) as WorkspaceSwitcherSlot[]).map((slot) => [slot, nativeClasses(c[slot], classNames?.[slot])])) as Classes;
  // Controlled when the app passes both: it confirms the switch first, then moves `current` itself.
  const [active = "", setCurrent] = useControllable(current, onCurrentChange);
  const pick = (ws: WorkspaceSwitcherWorkspace) => {
    // A signed-out workspace starts sign-in instead: the app hears of it, and nothing changes here.
    if (ws.signedIn) setCurrent(ws.key);
    else onCurrentChange?.(ws.key);
  };
  return (
    <Enter
      testID={partId(testID, "workspace-switcher", "root")}
      {...slotProps("workspace-switcher")}
      motion="slide-up"
      accessibilityViewIsModal
      accessibilityLabel={str("workspaces")}
      {...rootProps(rest)}
      className={nativeClasses(p["workspace-switcher"], className)}
      style={[shadowStyle(t, "modal"), style]}
    >
      <View testID={partId(testID, "workspace-switcher", "grabber")} {...slotProps("workspace-switcher-grabber")} className={p["workspace-switcher-grabber"]} />
      <Text testID={partId(testID, "workspace-switcher", "title")} {...slotProps("workspace-switcher-title")} accessibilityRole="header" maxFontSizeMultiplier={fontScale.content} className={p["workspace-switcher-title"]}>
        {str("workspaces")}
      </Text>
      {workspaces.map((ws) => (
        <Row key={ws.key} testID={testID} ws={ws} on={active ? ws.key === active : !!ws.current} onPress={() => pick(ws)} p={p} strings={strings} />
      ))}
      <AddRow testID={testID} label={addLabel || str("add")} onPress={() => onAdd?.()} p={p} />
    </Enter>
  );
}
