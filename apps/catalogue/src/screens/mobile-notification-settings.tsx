import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { withUniwind } from "uniwind";
import { Field, FieldContent, FieldDescription, FieldHeader, FieldLabel, Icon, Item, ItemActions, ItemContent, ItemDetail, ItemMedia, ItemTitle, RadioGroup, RadioGroupItem, Switch, font, useTheme } from "@antfabric/ui-react-native";
import { MobileHeader } from "@antfabric/ui-react-native/shell";

/** Uniwind's Pressable: the one a row's classes land on (`<Item asChild>`). */
const Press = withUniwind(Pressable);

/** A settings row: a tile, the name, the value and a chevron, the whole row one press. */
function SettingsRow({ icon, title, detail }: { icon: string; title: string; detail: string }) {
  const { t } = useTheme();
  return (
    <Item asChild>
      <Press accessibilityRole="button" onPress={() => {}}>
        <ItemMedia variant="tile">
          <Icon name={icon} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ItemDetail>{detail}</ItemDetail>
          <Icon name="chevron-right" size={t.size.icon.default} />
        </ItemActions>
      </Press>
    </Item>
  );
}

function SectionLabel({ children }: { children: string }) {
  const { t } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[
        font("semibold"),
        {
          marginTop: t.space.lg,
          marginBottom: t.space["3xs"],
          paddingHorizontal: t.space["2xs"],
          fontSize: t.font.size.caption,
          lineHeight: t.font.lineHeight.caption,
          letterSpacing: t.font.size.caption * 0.08 /* tracking.caps, 0.08em, in points */,
          textTransform: "uppercase",
          color: t.color.text.faint,
        },
      ]}
    >
      {children}
    </Text>
  );
}

function Group({ children }: { children: ReactNode }) {
  const { t } = useTheme();
  return (
    <View style={{ gap: t.space["2xs"], paddingHorizontal: t.space.md, paddingVertical: t.space["2xs"], borderRadius: t.radius.card, backgroundColor: t.color.background.card }}>
      {children}
    </View>
  );
}

/** One setting: a glyph, its words and the switch at the end, in a horizontal Field that names the switch. */
function SettingSwitch({ label, description, icon }: { label: string; description?: string; icon: string }) {
  const { t } = useTheme();
  return (
    <Field orientation="horizontal" className="items-center">
      <Icon name={icon} size={t.size.icon.default} color={t.color.text.muted} />
      <FieldContent>
        <FieldLabel>{label}</FieldLabel>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </FieldContent>
      <Switch defaultChecked />
    </Field>
  );
}

/** A question and its answers, as a RadioGroup of rings with a FieldLabel for each. The question above is the section's heading, so the group is named without drawing it. */
function Choice({ label, value, options }: { label: string; value: string; options: { key: string; label: string }[] }) {
  return (
    <Field>
      <FieldHeader hideLabel>
        <FieldLabel>{label}</FieldLabel>
      </FieldHeader>
      <RadioGroup defaultValue={value}>
        {options.map((o) => (
          <Field key={o.key} orientation="horizontal">
            <RadioGroupItem value={o.key} />
            <FieldContent>
              <FieldLabel>{o.label}</FieldLabel>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </Field>
  );
}

/** Profile → Notifications: push on this phone, the default level, the desktop hold, and pausing. */
export default function MobileNotificationSettings() {
  const { t } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.background.recessed }}>
      <MobileHeader variant="pushed" title="Notifications" statusBar={false} actions={[]} />

      <ScrollView style={{ flex: 1, minHeight: 0 }} contentContainerStyle={{ gap: t.space.xs, paddingHorizontal: t.space.lg, paddingBottom: t.space.xl }} showsVerticalScrollIndicator={false}>
        <SectionLabel>On this phone</SectionLabel>
        <Group>
          <SettingSwitch label="Push notifications" description="Allowed in iOS Settings" icon="bell" />
          <SettingSwitch label="Show previews" description="Message text on the lock screen" icon="eye" />
          <SettingSwitch label="Sound" icon="volume-2" />
        </Group>

        <SectionLabel>Notify me about</SectionLabel>
        <Group>
          <Choice
            label="Notify me about"
            value="mentions"
            options={[
              { key: "all", label: "Every message" },
              { key: "mentions", label: "Mentions, DMs and threads I follow" },
              { key: "none", label: "Nothing" },
            ]}
          />
        </Group>

        <SectionLabel>When I'm active on desktop</SectionLabel>
        <Group>
          <Choice
            label="When I'm active on desktop"
            value="2"
            options={[
              { key: "0", label: "Send to this phone right away" },
              { key: "2", label: "After 2 minutes, if still unread" },
              { key: "10", label: "After 10 minutes, if still unread" },
            ]}
          />
        </Group>

        <SectionLabel>Pause</SectionLabel>
        <Group>
          <SettingsRow icon="bell-off" title="Pause notifications" detail="Off" />
          <SettingsRow icon="moon" title="Quiet hours" detail="19:00–08:00" />
        </Group>
      </ScrollView>
    </View>
  );
}
