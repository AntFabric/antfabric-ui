import type { ComponentDocs } from "../../types";
import { switchField } from "../../choice-scenes";

const web = ["web", "desktop"] as ("web" | "desktop")[];

const docs: ComponentDocs = {
  id: "switch",
  name: "Switch",
  category: "inputs",
  level: "atom",
  status: "stable",
  kind: "primitive",
  description: "An on/off setting that takes effect the moment it flips — no Save. On is the tenant's brand colour, never green: both states are fine, and a switch reports a choice, not an outcome. On the phone it is the platform's own switch, shaped like iOS on iPhone and like Material on Android. It is the track and thumb alone, on Radix Switch: its label, description and glyph are a horizontal Field around it, which wires the label to the switch and the description to what it says.",
  props: {},
  parts: {
    root: {
      slot: "switch",
      element: "button",
      primitive: "radix-ui#Switch.Root",
      required: true,
      description:
        "The track: a role=switch <button> on the web (every prop of Radix's Switch.Root passes through), a Pressable on the phone (rn-primitives#switch.Root). Name it with a FieldLabel in a horizontal Field, a Label with htmlFor, or aria-label.",
      props: {
        checked: {
          type: "boolean",
          description: "On or off. Pass it with onCheckedChange to control the switch; left out, the switch holds its own (start it with defaultChecked).",
        },
        defaultChecked: { type: "boolean", description: "The starting state of an uncontrolled switch." },
        loading: {
          type: "boolean",
          default: false,
          description: "The app is saving the last change: the switch keeps its place, is dimmed and says it is busy (aria-busy), and presses do nothing until it clears. Controlled, a press is a request: the switch is busy until the app answers with `checked`, or the handler's promise settles, and never shows the result before then.",
        },
        disabled: { type: "boolean", default: false },
        required: { type: "boolean", default: false, description: "A form refuses to submit while the switch is off (the phone reads it after the name)." },
        name: { type: "string", platforms: web, description: "The name a form posts the switch under: a hidden native checkbox inside a <form> carries it." },
        id: { type: "string", platforms: web, description: "The id a Label's htmlFor or a FieldLabel points at. Inside a Field it is the field's." },
        onCheckedChange: {
          type: "event",
          args: "checked: boolean",
          changes: "checked",
          description: "Called with the value the press moves the switch to. Given `checked` too, it reports a request, answered by `checked` changing or the returned promise settling.",
        },
        className: { type: "string", description: "Classes over the track, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "Radix Switch (packages/react/src/primitives/switch.ts): a <button role=\"switch\"> drawn with Tailwind classes from the shared spec (packages/core/src/variants/inputs/switch.ts); on is Radix's data-state, the thumb slides by a transform transition, hover and focus are CSS states",
      import: "import { Switch, Field, FieldContent, FieldLabel, FieldDescription } from \"@antfabric/ui-react\"",
      notes: [
        "Use a switch only where the change applies immediately. In a form with a Save button, the same setting is a checkbox.",
        "Browser notifications: turning \"Show Notifications\" on is the moment to call Notification.requestPermission() — from the click, never on page load. If the browser says denied, the switch returns to off and the description says \"Your browser is blocking notifications for this site.\"",
        "Compose the row: <Field orientation=\"horizontal\" className=\"items-center\"><FieldContent><FieldLabel>…</FieldLabel><FieldDescription>…</FieldDescription></FieldContent><Switch /></Field>; a leading glyph is an <Icon> before the content. The field wires the label (pressing it flips the switch) and the description.",
        "A persisted toggle (a ritual on or off) passes `loading` while it saves, or returns the save's promise from onCheckedChange: the switch stays where it was and is busy until the server answers. MISSING_COMPONENTS §7 (Switch loading).",
        "Pressing toggles `checked` (through Radix, so the catalogue preview is interactive): the thumb slides by transform (track width − padding − thumb) over 180ms and the track colour fades with it.",
      ],
      keyboard: [
        {
          keys: "Space",
          action: "Toggles",
        },
        {
          keys: "Enter",
          action: "Toggles (it is a button)",
        },
      ],
    },
    desktop: {
      status: "partial",
      base: "The same <button role=\"switch\"> as web: a 30×18 track with a 14px thumb that slides 12px",
      import: "import { Switch, Field, FieldContent, FieldLabel, FieldDescription } from \"@antfabric/ui-react\"",
      notes: [
        "Desktop has no switch today. The notification rail's ⚙ menu holds its two settings, Notification sound and Show Notifications, as menuitemcheckbox rows with the square check, and that stays: ARIA has no menu-item switch, and inside a menu the tick IS the control.",
        "This switch is for settings screens and rows outside menus (Preferences → Notifications), where the same two settings appear with the same labels.",
        "While either notification setting is off, the rail's ⚙ button stays loud (surface.muted under text.body) so a mute is never invisible.",
        "Notification sound and Show Notifications are device settings (lib/notify-prefs.ts) — they do not sync to the phone.",
        "Pressing toggles `checked`: the thumb slides 12px by transform while the track fades to the brand colour.",
      ],
      keyboard: [
        {
          keys: "Space / Enter",
          action: "Toggles",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "The vendored rn-primitives Switch (packages/react-native/src/primitives/switch.tsx) drawn with Uniwind from the same spec, each OS's own shape — UISwitch's 51×31 on iOS, Material's 36×14 track under a 20dp thumb on Android — not RN's Switch, so the catalogue and the app match; the thumb slides with Animated.timing; `checked` is the switch's own state unless the app passes it",
      import: "import { Switch, Field, FieldContent, FieldLabel, FieldDescription } from \"@antfabric/ui-react-native\"",
      notes: [
        "On track is colors.primary — the tenant's primary — never a literal, so a white-labelled build keeps its own brand.",
        "Off track is switchTrackOff and the thumb is switchThumb (white in both themes), the nearest roles to UISwitch's own; surfaceSunken vanished on a dark card.",
        "iOS draws a 51×31 UISwitch. Android's RN Switch is Material: the colours apply, the iOS shape does not — the catalogue draws each OS's own shape.",
        "Used as the trailing control of a settings row (Push notifications, Bluetooth proximity); the row's label is the switch's accessibilityLabel.",
        "Tapping toggles `checked`: the thumb slides by transform, 20pt on iOS and 16dp on Android, as the native switches animate it.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Toggles with a light haptic (iOS draws its own)",
        },
        {
          gesture: "Drag the thumb",
          action: "Toggles on release (iOS)",
        },
      ],
    },
  },
  a11y: {
    role: "switch",
    label: "{FieldLabel || aria-label}",
    notes: [
      "role=switch with aria-checked; announced \"Notification sound, switch, on\". The track is hidden: the state is in aria-checked.",
      "The description is the control's aria-describedby (the phone: its accessibilityHint); inside a Field the field's description and error follow it, and on the web and desktop the switch takes its aria-invalid and aria-required.",
      "The thumb travels toward the end edge, so it moves the other way in a right-to-left tree. The on state is brand-coloured against a grey off track, and keyboard focus draws a ring on the track.",
    ],
  },
  examples: [
    { name: "On", props: { defaultChecked: true } },
    { name: "Off", props: { defaultChecked: false } },
    { name: "Saving", description: "The app is persisting the last change: the switch keeps its place, is dimmed and aria-busy, and takes no presses until it clears.", props: { defaultChecked: true, loading: true } },
    { name: "Locked on", props: { defaultChecked: true, disabled: true } },
  ],
  matrix: [
    {
      prop: "checked",
      cases: [
        { name: "true", props: { defaultChecked: true } },
        { name: "false", props: { defaultChecked: false } },
      ],
    },
    { prop: "loading" },
  ],
  states: ["hover", "pressed", "focus", "disabled"],
  edgeCases: [
    {
      title: "The OS has notifications turned off",
      platforms: ["web", "desktop", "mobile"],
      handling: "Turning a notification switch on asks for permission the first time. If permission is denied the switch returns to off and the description names the fix, per OS: iPhone \"Turn them on in Settings → AntFabric → Notifications.\" Android \"Allow notifications for AntFabric in Settings → Apps.\" macOS \"Allow AntFabric in System Settings → Notifications.\" Windows \"Turn on notifications for AntFabric in Settings → System → Notifications.\" Browser \"Your browser is blocking notifications for this site.\" Each with an Open Settings action where the OS allows deep-linking.",
    },
    {
      title: "A server-backed change fails",
      platforms: ["web", "desktop", "mobile"],
      handling: "The thumb moves at once. If the write is refused it moves back and a toast says \"Couldn't change Push notifications. Try again.\" Toggling again while a write is in flight is allowed; writes coalesce and the last value wins. Offline on the phone, account settings refuse with \"You're offline. Try again when you're connected.\" and the switch does not move.",
    },
    {
      title: "Changed on another device",
      platforms: ["web", "desktop", "mobile"],
      handling: "Account settings sync: turning mentions off on the phone moves the desktop's switch in place. Device settings (Notification sound, Show Notifications on desktop, Bluetooth proximity on the phone) never sync — each describes this machine.",
    },
    {
      title: "Switch or checkbox",
      platforms: ["web", "desktop", "mobile"],
      handling: "A switch applies immediately. Anything confirmed by a Save button, or a choice in a list of several, is a checkbox. Inside a menu it is always a checkbox row (menuitemcheckbox) — the desktop ⚙ menu's two settings are exactly that.",
    },
    {
      title: "A muted rail must not look normal",
      platforms: ["desktop"],
      handling: "With Show Notifications off and the window hidden in the tray, nothing tells the person they muted it — so the rail's ⚙ stays visibly loud while either switch is off, and the tray menu shows \"Notifications paused\".",
    },
    {
      title: "Reduced motion",
      platforms: ["web", "desktop", "mobile"],
      handling: "The thumb jumps instead of sliding and the track colour changes without a fade. iOS's own switch honours the system setting itself.",
    },
    {
      title: "Text scaled to 130%",
      platforms: ["mobile"],
      handling: "The label and description wrap; the switch stays the platform size and is centred on the row. The whole row stays the tap target.",
    },
  ],
  related: ["checkbox", "radio-group", "field", "label", "dropdown-menu", "settings-row"],
  flows: [
    {
      id: "push-notifications",
      title: "Turn on push notifications",
      description: "A switch that needs the phone's permission. It only stays on if the OS says yes; otherwise it springs back and says why underneath.",
      platforms: ["mobile"],
      width: 360,
      steps: [
        {
          kind: "data",
          title: "The switch reads the saved setting",
          detail: "The profile screen also re-reads the OS permission whenever the app comes back to the front, so turning notifications off in Settings can't leave the switch claiming on.",
          code: "const pushEnabled = useAppStore((s) => s.pushEnabled)  ·  AppState.addEventListener('change', (next) => { if (next === 'active') void sync() })",
        },
        {
          kind: "trigger",
          title: "The switch is tapped",
          detail: "The switch is the trailing control of the Push notifications row, and takes that label as its accessible name.",
        },
        {
          kind: "event",
          title: "onCheckedChange(true) fires",
          code: "onCheckedChange?.(true)  // onCheckedChange={togglePush}",
        },
        {
          kind: "effect",
          title: "The OS is asked",
          detail: "If iOS will no longer show its prompt, the app opens Settings instead and says Turn on notifications for AntFabric in Settings, then come back here.",
          code: "const result = await requestPushPermission()",
        },
        {
          kind: "state",
          title: "The store keeps what the OS answered",
          detail: "Never what was tapped: the switch is on only when permission was granted.",
          code: "setPushEnabled(result === 'granted')",
        },
        {
          kind: "motion",
          title: "The thumb slides across",
          detail: "20pt on iOS and 16dp on Android, the way the native switches move it, while the track fades to the tenant's primary.",
        },
        {
          kind: "result",
          title: "On, or back off with a reason",
          detail: "Denied springs the switch back and the line under it says Notifications are turned off for AntFabric in iOS Settings. Turn them on there first.",
          code: "setPushNotice(pushPermissionMessage(result))",
        },
      ],
      replay: [
        { step: 0, hold: 1300, scene: switchField({ label: "Push notifications", icon: "bell", description: "Notifications don't show content. Open the app to see it" }, { checked: false }) },
        { step: 1, press: 0, hold: 900, scene: switchField({ label: "Push notifications", icon: "bell", description: "Notifications don't show content. Open the app to see it" }, { checked: false }) },
        { step: 5, hold: 1800, scene: switchField({ label: "Push notifications", icon: "bell", description: "Notifications don't show content. Open the app to see it" }, { checked: true }) },
      ],
    },
    {
      id: "notification-sound",
      title: "Turn off the notification sound",
      description: "A device setting that applies the moment it flips. No Save: the store writes it, and the next notification arrives without a sound.",
      platforms: ["web", "desktop"],
      width: 300,
      steps: [
        {
          kind: "data",
          title: "The setting is a device preference",
          detail: "Loaded from notify-prefs at mount and never synced to the phone. Today the desktop shows it as a ticked row in the notification rail's ⚙ menu; this switch is for Preferences → Notifications, with the same label.",
          code: "checked={s.notifSoundEnabled}",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The setting lives in localStorage",
          detail: "The web app keeps it where the desktop's browser build already does, under antfabric.notifications.prefs.",
          code: "localStorage.getItem('antfabric.notifications.prefs')",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "The switch is pressed",
          detail: "A click, or Space with it focused. The whole row is the target.",
        },
        {
          kind: "event",
          title: "onCheckedChange(false) fires",
          code: "onCheckedChange?.(false)",
        },
        {
          kind: "state",
          title: "The store saves it and applies it",
          detail: "savePrefs writes both switches to this device, and the store flag changes in the same call; the notifier reads soundEnabled from the store when the next one arrives.",
          code: "written = { ...switches(), sound: on }; savePrefs({ ...written }); set({ notifSoundEnabled: on, notifPrefsLoaded: true })",
        },
        {
          kind: "motion",
          title: "The thumb slides 12px",
          detail: "By transform, while the track fades from coral to grey.",
        },
        {
          kind: "result",
          title: "The rail's ⚙ stays loud while it's off",
          detail: "While either notification setting is off, the ⚙ keeps a muted fill, so a mute is never invisible.",
          code: "style={allOn || open ? undefined : { background: t.color.background.muted, color: t.color.text.body }}",
        },
      ],
      replay: [
        { step: 0, hold: 1300, platforms: ["desktop"], scene: switchField({ label: "Notification sound", icon: "volume-2" }, { checked: true }) },
        { step: 1, hold: 1300, platforms: ["web"], scene: switchField({ label: "Notification sound", icon: "volume-2" }, { checked: true }) },
        { step: 2, press: 0, hold: 900, scene: switchField({ label: "Notification sound", icon: "volume-2" }, { checked: true }) },
        { step: 5, hold: 1800, scene: switchField({ label: "Notification sound", icon: "volume-2" }, { checked: false }) },
      ],
    },
  ],
};

export default docs;
