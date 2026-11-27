import { alertProps, drawerProps, OFFLINE_ALERT, alertScene } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "alert",
  name: "Alert",
  category: "feedback",
  level: "molecule",
  status: "stable",
  description: "A notice that sits inside a pane, above the thing it is about, and stays as long as it is true: you are offline, you are previewing a channel, notifications are off, Fabric left you a note. The variant says who it is from — neutral is the state you are in, brand is Fabric. Replaces 1.2's InlineBanner: its title, message and action are the parts AlertTitle, AlertDescription and AlertAction.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "alert",
      element: "div",
      required: true,
      description: "The notice: a <div> (an Animated View on the phone) with the icon, a body (slot alert-body) that holds the title and the description, the action and, when dismissible, the dismiss ×. It fades in where it appears and, dismissed, out and inert. It is not a live region: its words are said through announce() when it appears or they change. The dismiss × is the kit's IconButton, named \"Dismiss\".",
      props: {
        children: {
          type: "node",
          required: true,
          sample: alertScene(OFFLINE_ALERT),
          description: "An AlertTitle, an AlertDescription and an AlertAction. The action sits at the trailing edge on the web and under the words on the phone; at most one, a second belongs on the screen the action opens.",
        },
        variant: {
          type: "enum",
          options: ["neutral", "brand", "warning", "danger"],
          default: "neutral",
          description: "neutral: the state you are in. brand: the product's assistant did this — never use it for an outage, or the outage reads as the agent's. warning: something will go wrong if left (notifications off, storage nearly full). danger: something already failed and needs you.",
        },
        icon: {
          type: "icon",
          sample: "wifi-off",
          description: "The glyph before the words. Left out, the variant's own: info for neutral and brand, triangle-alert for warning, circle-alert for danger; an empty string draws none.",
        },
        dismissible: {
          type: "boolean",
          default: false,
          description: "Tips and announcements can be dismissed; an alert that states a fact (offline, archived, not a member) cannot, because it is true until it is not.",
        },
        dismissed: {
          type: "boolean",
          default: false,
          description: "Dismissed: the alert fades out and goes inert. What the × does in the catalogue; in the app the alert unmounts, the pane closes the gap and onDismiss fires.",
        },
        onDismiss: {
          type: "event",
          description: "The × was pressed.",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over the alert's own. On the phone, through Uniwind.",
        },
      },
    },
    title: {
      slot: "alert-title",
      element: "div",
      description: "The bold first line, in the variant's ink. Footnote alerts on the phone leave it out — a heading turns a footnote into a section.",
      props: {
        children: { type: "node", sample: "You're offline" },
        className: { type: "string", description: "Classes over the title, merged over its own." },
      },
    },
    description: {
      slot: "alert-description",
      element: "div",
      description: "The words: what is true and what to do about it. It wraps; it is never truncated, because the whole point is to be read.",
      props: {
        children: { type: "node", sample: "Showing what's on this device. New messages arrive when you reconnect." },
        className: { type: "string", description: "Classes over the description, merged over its own." },
      },
    },
    action: {
      slot: "alert-action",
      element: "button",
      description: "The one action: the kit's small Button, secondary unless the alert holds the view's one primary action (Join channel).",
      props: {
        variant: {
          type: "enum",
          options: ["secondary", "primary"],
          default: "secondary",
          description: "primary only when the alert holds the view's one primary action (Join channel).",
        },
        children: { type: "node", sample: "Try again" },
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "The press: a click, Enter or Space." },
        onPress: { type: "event", platforms: ["mobile"], description: "The tap." },
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div> (no role: its words go through announce()) that fades in with enter-fade, with the kit's Button (sm) for AlertAction and IconButton for Dismiss; the × keeps `dismissed` inside and fades it out; Tailwind classes from the shared spec (packages/core/src/variants/feedback/alert.ts)",
      import: "import { Alert, AlertTitle, AlertDescription, AlertAction } from \"@antfabric/ui-react\"",
      notes: [
        "A warning's and a danger's rim is their ink at 24%, a color-mix no class can say, so the kit writes it as the border colour.",
        "Browser-permission alerts deep-link nowhere — a browser cannot open its own site settings — so they say where to click: \"Click the lock in the address bar, then Notifications.\"",
      ],
    },
    desktop: {
      status: "ready",
      base: "The same <div> as web, at desktop density",
      import: "import { Alert, AlertTitle, AlertDescription, AlertAction } from \"@antfabric/ui-react\"",
      notes: [
        "Neutral is the WHITE card surface, not recessed (owner, 2026-09-03): on the warm page a cool recessed grey reads as a dirty patch, not a layer.",
        "Its rim is border.subtle, the same as Card's — a heavier rim on the one box that is a notice reads as emphasis nobody asked for.",
        "warning and danger are new in this spec; the desktop has neutral and brand today.",
        "Permission alerts open the OS page directly: x-apple.systempreferences:com.apple.Notifications-Settings on macOS, ms-settings:notifications on Windows.",
        "It fades in where it appears, and the × of a dismissible alert sets `dismissed`, which fades it out.",
      ],
    },
    mobile: {
      status: "ready",
      base: "A View with <Enter motion=\"fade\"> (its words announced with the screen reader's call, no live region); Uniwind classes from the same spec; the action under the words as the kit's Button (sm) and the kit's IconButton for Dismiss; dismissing fades it with Animated.timing",
      import: "import { Alert, AlertTitle, AlertDescription, AlertAction } from \"@antfabric/ui-react-native\"",
      notes: [
        "Today's InfoBanner: a sunken strip (surface.muted), 12 × 8 padding, radius 8, a 16pt faint icon nudged 2pt down against the first line, one sentence and no heading. It has no bottom margin — the next SectionHeader owns the gap.",
        "A title line is allowed for state alerts (ConnectivityBanner has one); footnote alerts leave it out.",
        "The action sits under the description, aligned with the text; a phone is too narrow for text and a button side by side.",
        "It fades in where it appears, and the × of a dismissible alert sets `dismissed`, which fades it out.",
      ],
      gestures: [
        {
          gesture: "Tap the action",
          action: "Runs it; the alert itself is not a button",
        },
      ],
    },
  },
  a11y: {
    notes: [
      "The title and description are spoken when the alert appears or its words change. On the web that goes through the page's own announcer (polite, assertive for danger): the alert is not a live region itself, because one that arrives holding its text is not read. On the phone the screen reader's announcement call speaks it (iOS has no live regions).",
      "Something that failed (danger) is announced at once; the other variants wait for a pause.",
      "Variant is never the only signal — the icon and the words carry it. The dismiss button is named \"Dismiss\", not \"×\". Once dismissed the alert is inert on the web (its buttons leave the tab order) and hidden from the accessibility tree on both.",
      "The announcement is read from the AlertTitle and AlertDescription that are direct children of the alert.",
    ],
  },
  examples: [
    { name: "Offline", props: {}, width: 480 },
    {
      name: "Note from Fabric",
      props: alertProps({ tone: "brand", icon: "sparkles", title: "Fabric drafted a reply", message: "Review it before it goes to #platform-eng.", actionLabel: "Review draft" }),
      width: 480,
    },
    {
      name: "Not in this channel",
      props: alertProps({ icon: "", title: "You're not in this channel", message: "Join it to post and to keep reading.", actionLabel: "Join channel", actionVariant: "primary" }),
      platforms: ["web", "desktop"],
      width: 560,
    },
    {
      name: "Notifications off (macOS)",
      props: alertProps({ tone: "warning", icon: "bell-off", title: "Notifications are off for AntFabric", message: "You won't hear about mentions while the window is closed or hidden.", actionLabel: "Open System Settings" }),
      platforms: ["desktop"],
      os: "mac",
      width: 560,
    },
    {
      name: "Notifications blocked (browser)",
      props: alertProps({ tone: "warning", icon: "bell-off", title: "This browser is blocking notifications", message: "Click the lock in the address bar, then allow Notifications to hear about mentions in a background tab." }),
      platforms: ["web"],
      width: 560,
    },
    {
      name: "Refresh failed",
      props: alertProps({ tone: "danger", icon: "circle-alert", title: "Couldn't refresh conversations", message: "Showing what was on this device at 10:42. Trying again in 30 seconds.", actionLabel: "Try again" }),
      width: 480,
    },
    {
      name: "Tip, dismissible",
      props: alertProps({ tone: "brand", icon: "sparkles", message: "Ask Fabric to summarise any thread — type /summarise.", dismissible: true }),
      width: 480,
    },
    {
      name: "Archived",
      props: alertProps({ icon: "archive", title: "This channel has been archived", message: "You can still read and search it." }),
      width: 480,
    },
    {
      name: "Phone footnote",
      props: alertProps({ icon: "info", message: "Recordings stay on this phone until they finish uploading." }),
      platforms: ["mobile"],
      width: 343,
    },
    {
      name: "Phone, notifications off",
      props: alertProps({ tone: "warning", icon: "bell-off", title: "Notifications are off", message: "Turn them on to hear about mentions and DMs.", actionLabel: "Open Settings" }),
      platforms: ["mobile"],
      width: 343,
    },
  ],
  matrix: [
    {
      prop: "variant",
    },
  ],
  edgeCases: [
    {
      title: "Long message in a narrow pane",
      platforms: ["web", "desktop", "mobile"],
      handling: "The message wraps — it is never truncated, because the whole point is to be read. On the web and desktop the action sits beside the text; the phone always puts it below.",
      example: {
        name: "Narrow",
        props: alertProps({ tone: "danger", icon: "circle-alert", title: "Couldn't send 3 messages", message: "They are saved on this device and will be retried when the connection is stable.", actionLabel: "Retry now" }),
        width: 320,
      },
    },
    {
      title: "More than one alert wants the pane",
      platforms: ["web", "desktop", "mobile"],
      handling: "One alert per pane. The most urgent wins (danger, then warning, then neutral state, then brand); the rest wait. Offline outranks a Fabric tip; a tip never sits on top of an outage.",
    },
    {
      title: "Dismissed on one device",
      platforms: ["web", "desktop", "mobile"],
      handling: "A dismissed tip stays dismissed for that person on every device (stored with their preferences, not only in localStorage). State alerts cannot be dismissed, so there is nothing to sync for them.",
    },
    {
      title: "Back online",
      platforms: ["desktop", "mobile"],
      handling: "The offline alert leaves quietly once the resync lands — no \"You're back online\" toast. If messages were queued, one toast says what happened: \"3 messages sent\".",
    },
    {
      title: "Notifications denied",
      platforms: ["web", "desktop", "mobile"],
      handling: "Desktop and mobile deep-link to the OS settings page (macOS System Settings, Windows ms-settings:notifications, iOS/Android app settings via Linking.openSettings). A browser that has denied permission will never prompt again, so the web alert explains the one manual step instead of offering a button that cannot work.",
    },
    {
      title: "Brand is not a severity",
      platforms: ["web", "desktop", "mobile"],
      handling: "brand means Fabric did this. A brand-coloured alert about a network outage attributes the outage to the agent, so outages, failures and permission problems are neutral, warning or danger — never brand.",
    },
    {
      title: "Screen reader",
      platforms: ["web", "desktop", "mobile"],
      handling: "Announced once when it appears (polite), never again on re-render. An alert whose action is the view's primary action (Join channel) is also reachable as the first control after the pane heading.",
    },
    {
      title: "Dark mode",
      platforms: ["web", "desktop", "mobile"],
      handling: "Each tone uses its theme's soft fill (brand #382525, warning #372e1c, danger #362124) and the rim is mixed from the tone's own ink, so it reads as a layer on charcoal without a bright outline.",
    },
    {
      title: "Right-to-left",
      platforms: ["web", "desktop", "mobile"],
      handling: "The icon leads on the right; the action and the dismiss button sit at the left end.",
    },
  ],
  related: ["toast", "empty-state", "connection-alert", "card"],
  flows: [
    {
      id: "try-again-from-alert",
      title: "A failed read says so, and Try again reads again",
      description: "When a section can't load, a neutral alert takes the list's place with one action. It can't be dismissed, because it is true until the read succeeds.",
      platforms: ["web", "desktop"],
      width: 480,
      steps: [
        {
          kind: "data",
          title: "Settings asks for your saved preferences once",
          detail: "Memory in Settings lists what the assistant has been asked to remember. The read is made once; 'loading' and 'loaded' are never asked again.",
          code: "if (!b || status === 'loading' || status === 'loaded') return",
          platforms: ["desktop"],
        },
        {
          kind: "data",
          title: "The section's query loads them",
          code: "const prefs = useQuery(memoryPreferencesQuery)",
          platforms: ["web"],
        },
        {
          kind: "trigger",
          title: "The read fails",
          detail: "The backend is restarting, or the connection dropped.",
        },
        {
          kind: "state",
          title: "The status becomes error, never an empty list",
          detail: "An unreachable backend must not render Nothing saved yet; that is a different, real state. The alert's sentence is the caller's own plain one.",
          code: "set({ userMemoryPreferences: null, userMemoryPreferencesStatus: 'error', userMemoryPreferencesError: outcomeOf(thrown, 'Your preferences could not be loaded.').message ?? null })",
          platforms: ["desktop"],
        },
        {
          kind: "state",
          title: "The query is in error with no data",
          code: "if (prefs.isError) return <Alert icon=\"\"><AlertDescription>Your preferences could not be loaded.</AlertDescription><AlertAction onClick={() => prefs.refetch()}>Try again</AlertAction></Alert>",
          platforms: ["web"],
        },
        {
          kind: "motion",
          title: "The alert fades in where the list would be",
          detail: "Neutral, because failing to load is the state you're in, not something Fabric did.",
          enter: "fade",
        },
        {
          kind: "trigger",
          title: "Try again is pressed",
        },
        {
          kind: "event",
          title: "The action fires (onClick on the web and desktop, onPress on the phone)",
          code: "onClick?.(event)",
        },
        {
          kind: "effect",
          title: "The same read runs again",
          detail: "'error' is the one status that may be asked again, so the button needs no guard of its own: a second press while it loads does nothing.",
        },
        {
          kind: "result",
          title: "The alert goes and the preferences take its place",
          detail: "A slow read shows three preference rows as a skeleton first, after 300 ms.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1300,
          platforms: ["desktop"],
          scene: {
            el: "view",
            style: {
              gap: "$space.sm",
              width: 480,
            },
            children: [
              {
                el: "text",
                text: "What the assistant remembers",
                style: {
                  fontSize: "$font.size.body",
                  fontWeight: "$font.weight.semibold",
                  color: "$color.text.strong",
                },
              },
              {
                el: "component",
                use: "skeleton",
                props: {
                  shape: "row",
                  lead: "none",
                  lines: 1,
                  label: "Loading your preferences…",
                  rows: [
                    {
                      title: 240,
                      subtitle: 0,
                    },
                    {
                      title: 188,
                      subtitle: 0,
                    },
                    {
                      title: 216,
                      subtitle: 0,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 1,
          hold: 1300,
          platforms: ["web"],
          scene: {
            el: "view",
            style: {
              gap: "$space.sm",
              width: 480,
            },
            children: [
              {
                el: "text",
                text: "What the assistant remembers",
                style: {
                  fontSize: "$font.size.body",
                  fontWeight: "$font.weight.semibold",
                  color: "$color.text.strong",
                },
              },
              {
                el: "component",
                use: "skeleton",
                props: {
                  shape: "row",
                  lead: "none",
                  lines: 1,
                  label: "Loading your preferences…",
                  rows: [
                    {
                      title: 240,
                      subtitle: 0,
                    },
                    {
                      title: 188,
                      subtitle: 0,
                    },
                    {
                      title: 216,
                      subtitle: 0,
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1600,
          scene: {
            el: "view",
            style: {
              gap: "$space.sm",
              width: 480,
            },
            children: [
              {
                el: "text",
                text: "What the assistant remembers",
                style: {
                  fontSize: "$font.size.body",
                  fontWeight: "$font.weight.semibold",
                  color: "$color.text.strong",
                },
              },
              {
                el: "component",
                use: "alert",
                props: alertProps({ icon: "", message: "Your preferences could not be loaded.", actionLabel: "Try again" }),
              },
            ],
          },
        },
        {
          step: 6,
          press: 0,
          hold: 1000,
          scene: {
            el: "view",
            style: {
              gap: "$space.sm",
              width: 480,
            },
            children: [
              {
                el: "text",
                text: "What the assistant remembers",
                style: {
                  fontSize: "$font.size.body",
                  fontWeight: "$font.weight.semibold",
                  color: "$color.text.strong",
                },
              },
              {
                el: "component",
                use: "alert",
                props: alertProps({ icon: "", message: "Your preferences could not be loaded.", actionLabel: "Try again" }),
              },
            ],
          },
        },
        {
          step: 9,
          hold: 1800,
          scene: {
            el: "view",
            style: {
              gap: "$space.sm",
              width: 480,
            },
            children: [
              {
                el: "text",
                text: "What the assistant remembers",
                style: {
                  fontSize: "$font.size.body",
                  fontWeight: "$font.weight.semibold",
                  color: "$color.text.strong",
                },
              },
              {
                el: "component",
                use: "list-item",
                props: {
                  title: "Write dates as 14 Nov, not 11/14",
                  leading: "none",
                  role: "button",
                },
              },
              {
                el: "component",
                use: "list-item",
                props: {
                  title: "Keep meeting summaries to five bullets",
                  leading: "none",
                  role: "button",
                },
              },
              {
                el: "component",
                use: "list-item",
                props: {
                  title: "Post release notes in #release-train",
                  leading: "none",
                  role: "button",
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: "enroll-from-alert",
      title: "The alert's action opens what fixes it",
      description: "A footnote alert says why meetings call you Speaker N and offers the one fix. Its action fires onClick (onPress on the phone), and the screen opens the enrollment sheet.",
      platforms: ["mobile"],
      width: 375,
      steps: [
        {
          kind: "data",
          title: "The prompt shows only to someone without a voiceprint",
          detail: "It sits under a meeting's speakers and on the recorder, when voice enrollment is allowed and you haven't enrolled.",
          code: "if (enrolled || !allowed) return null;",
        },
        {
          kind: "motion",
          title: "The alert fades in",
          detail: "The phone's footnote alert: a sunken strip, a faint glyph, one sentence and no heading.",
          enter: "fade",
        },
        {
          kind: "trigger",
          title: "Enroll your voice is pressed",
          detail: "The action sits under the sentence, aligned with the text. Today it is a separate small Button under the alert; this spec draws it inside.",
        },
        {
          kind: "event",
          title: "The action fires (onClick on the web and desktop, onPress on the phone)",
          code: "onClick?.(event)",
        },
        {
          kind: "state",
          title: "The prompt opens the enrollment sheet",
          code: "<VoiceEnrollmentSheet visible={open} onClose={() => setOpen(false)} />",
        },
        {
          kind: "motion",
          title: "The sheet slides up",
          enter: "slide-up",
        },
        {
          kind: "result",
          title: "Once you've enrolled, the alert is gone",
          detail: "voiceEnrollment is set in the app store, the prompt returns null everywhere, and meetings name you instead of Speaker N.",
        },
      ],
      replay: [
        {
          step: 0,
          hold: 1400,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 600,
              justify: "center",
              paddingX: 16,
            },
            children: [
              {
                el: "component",
                use: "alert",
                props: alertProps({ icon: "mic", message: "Your turns show as “Speaker N” because you have no voiceprint yet. Enroll your voice so meetings name you.", actionLabel: "Enroll your voice" }),
              },
            ],
          },
        },
        {
          step: 2,
          press: 0,
          hold: 1000,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 600,
              justify: "center",
              paddingX: 16,
            },
            children: [
              {
                el: "component",
                use: "alert",
                props: alertProps({ icon: "mic", message: "Your turns show as “Speaker N” because you have no voiceprint yet. Enroll your voice so meetings name you.", actionLabel: "Enroll your voice" }),
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1800,
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 600,
              justify: "center",
              paddingX: 16,
            },
            children: [
              {
                el: "component",
                use: "alert",
                props: alertProps({ icon: "mic", message: "Your turns show as “Speaker N” because you have no voiceprint yet. Enroll your voice so meetings name you.", actionLabel: "Enroll your voice" }),
              },
              {
                el: "component",
                use: "drawer",
                style: {
                  position: "absolute",
                  inset: 0,
                },
                props: drawerProps({
                  title: "Voice recognition",
                  primaryLabel: "Record phrase 1 of 5",
                  children: [
                    {
                      el: "text",
                      text: "Hey Companion, this is Priya.",
                      style: {
                        fontSize: "$font.size.lead",
                        fontWeight: "$font.weight.semibold",
                        color: "$color.text.strong",
                      },
                    },
                    {
                      el: "text",
                      text: "Find a quiet spot and speak clearly at arm’s length.",
                      style: {
                        fontSize: "$font.size.bodySm",
                        color: "$color.text.faint",
                      },
                    },
                  ],
                }),
              },
            ],
          },
        },
      ],
    },
  ],
};

export default docs;
