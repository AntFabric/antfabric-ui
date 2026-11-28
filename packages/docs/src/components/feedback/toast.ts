import { toastProps, toastScene } from "../../samples";
import type { ComponentDocs } from "../../types";
import { textFieldAtRest } from "../../field-scenes";

const docs: ComponentDocs = {
  id: "toast",
  name: "Toast",
  category: "feedback",
  level: "molecule",
  status: "stable",
  description: "A short sentence about something that just happened, on an ink pill that leaves by itself. One at a time. The mark agrees with the sentence — a tick for done, an exclamation for a refusal — and an optional action (Undo) lets you take it back.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "toast",
      element: "div",
      required: true,
      description: "The pill: a <div> (an Animated Pressable on the phone, where the whole toast is the dismiss target) holding a mark (a disc on the web, a bare glyph on the phone), a body with the title and the description, the action and the ×. It rises in where it appears and, dismissed, fades and drops back, inert. It is not a live region: its words are said through announce() when it appears or they change. It is built in-house: Radix's Toast draws a live region of its own, which the kit's live-region rule forbids.",
      props: {
        children: {
          type: "node",
          required: true,
          sample: toastScene({ message: "Moved to Done" }),
          description: "A ToastTitle (the message), an optional ToastDescription, a ToastAction and a ToastClose. The mark agrees with `variant`; the action sits after the words and the × (or Dismiss) at the end.",
        },
        variant: {
          type: "enum",
          options: ["success", "danger", "info"],
          default: "success",
          description: "success: a tick on the brand disc. danger: an exclamation on the danger disc, announced assertively (1.2's `error`). info: a neutral mark, for state (offline, refreshing).",
        },
        dismissed: {
          type: "boolean",
          default: false,
          description: "Gone: the pill has left (faded and slid back the way it came). What Dismiss, the ×, Undo and, on the phone, a tap on the toast do in the catalogue; in the app the toast unmounts and onDismiss fires.",
        },
        dismissible: {
          type: "boolean",
          default: true,
          platforms: ["web", "desktop"],
          description: "Draws Dismiss (a chip), or the × beside an action, when no ToastClose is composed. Off for a progress toast. On mobile the whole toast is the dismiss target (tap it).",
        },
        duration: {
          type: "number",
          default: 0,
          description: "How long the toast stays, in milliseconds, before it dismisses itself and fires onDismiss. 0 keeps it until it is dismissed. The clock stops while the pointer is on the toast or focus is inside it (web and desktop) and runs twice as long while a screen reader is on (phone).",
        },
        onDismiss: {
          type: "event",
          description: "The toast went: Dismiss, the ×, its duration running out, or its action (after the action's own handler). The app unmounts it, which frees its slot.",
        },
        onPauseChange: {
          type: "event",
          args: "paused: boolean",
          platforms: ["web", "desktop"],
          description: "The pointer or focus entered the toast (true) or both left (false): for an app that keeps its own timer.",
        },
        className: {
          type: "string",
          description: "Classes over the root, merged over the toast's own. `max-w-none` lifts the 520px cap (MISSING_COMPONENTS section 7); on the phone, through Uniwind.",
        },
      },
    },
    title: {
      slot: "toast-title",
      element: "div",
      description: "The message: past tense for a confirmation, imperative for a fixable refusal, \"what failed + whether to retry\" for a failure. Never an identifier, a status code, a path or a service name. Two lines at most.",
      props: {
        children: { type: "node", sample: "Moved to Done" },
        className: { type: "string", description: "Classes over the title, merged over its own." },
      },
    },
    description: {
      slot: "toast-description",
      element: "div",
      description: "A second line under the message, quieter: what to do next. New in 2.0; a toast with one sentence leaves it out.",
      props: {
        children: { type: "node", sample: "Open the board to see it." },
        className: { type: "string", description: "Classes over the description, merged over its own." },
      },
    },
    action: {
      slot: "toast-action",
      element: "button",
      description: "The one action, a word on a chip of the toast's ink (usually Undo). It takes its own press, and the toast goes with it, so onDismiss follows.",
      props: {
        children: { type: "node", sample: "Undo" },
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "The action (Undo, View) was pressed. The toast goes too." },
        onPress: { type: "event", platforms: ["mobile"], description: "The action was tapped. The toast goes too." },
        className: { type: "string", description: "Classes over the chip, merged over its own." },
      },
    },
    close: {
      slot: "toast-close",
      element: "button",
      platforms: ["web", "desktop"],
      description: "Dismisses the toast: the × beside an action, or, given words, the chip that says Dismiss (a toast with no action). Left out, the toast draws one itself while `dismissible`. On the phone the whole toast is the dismiss target.",
      props: {
        children: { type: "node", description: "Words for the chip (Dismiss). Left out, the × named \"Dismiss\"." },
        onClick: { type: "event", args: "event: MouseEvent<HTMLButtonElement>", platforms: ["web", "desktop"], description: "The press: a click, Enter or Space." },
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "The ink pill: a <div> (its message said through the page's announcer, never a live region of its own), rising in with animate-af-rise; Undo, Dismiss and the × are <button>s with hover and focus from the spec's CSS states; Tailwind classes from the shared spec (packages/core/src/variants/feedback/toast.ts). Pressing one keeps `dismissed` inside and fades it back down; placement and the timer are the app's",
      import: "import { Toast, ToastTitle, ToastDescription, ToastAction, ToastClose } from \"@antfabric/ui-react\"",
      notes: [
        "Bottom-centre, 24px up, one at a time. The fixed viewport is pointer-events: none and only the pill takes clicks, so the strip never eats the composer's clicks.",
        "`duration` is the kit's timer: it pauses while the pointer is on the toast or focus is inside it and resumes with the time that was left. Starting it when the tab is visible, and queuing, are the app's.",
        "Browser notifications are a separate, permission-gated channel; a toast is never used to say something the person must see after leaving the tab.",
        "It rises into place from the bottom; Dismiss, the × and Undo set `dismissed`, and it fades back down.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Reaches Undo and the × while the toast is up (the app can bind F6 or Mod+Z to onAction)",
        },
      ],
    },
    desktop: {
      status: "ready",
      base: "The same pill as web, at desktop density",
      import: "import { Toast, ToastTitle, ToastDescription, ToastAction, ToastClose } from \"@antfabric/ui-react\"",
      notes: [
        "Today: one ink pill, bottom-centred, 5.2 s, Dismiss on the right. A second toast REPLACES the first (one timer).",
        "The mark follows toastTone (ADR-4734): a failure no longer wears a tick. The announcement follows it too — polite for success, assertive for a refusal.",
        "A progress toast (\"Refreshing…\", ADR-0783) has no timer and a 700 ms floor; finishing never wipes a different toast raised meanwhile.",
        "Dismiss's fill is derived from the toast's own ink, so it survives the inverse surface turning light in the dark themes.",
        "Copy rules live in toast-copy.ts: names cut to 32 characters on a word boundary, refusal codes mapped to plain sentences, log-line-shaped upstream messages never shown.",
        "It rises into place from the bottom; Dismiss, the × and Undo set `dismissed`, and it fades back down.",
      ],
      keyboard: [
        {
          keys: "Tab",
          action: "Reaches Undo and the × while the toast is up (the app can bind F6 or Mod+Z to onAction)",
        },
      ],
    },
    mobile: {
      status: "ready",
      base: "A Pressable pill (the whole toast dismisses) that drops in with <Enter motion=\"drop\"> and fades back up with Animated.timing; Uniwind classes from the same spec; Undo is its own Pressable and an accessibility action; placement, the queue and the timer are the app's",
      import: "import { Toast, ToastTitle, ToastDescription, ToastAction } from \"@antfabric/ui-react-native\"",
      notes: [
        "At the TOP, at the safe-area inset + 8pt, 12pt from each side: at the bottom it sat over the channel composer and swallowed the tap meant for Send.",
        "A FIFO queue, one at a time, 4 s each; tapping the toast dismisses it. Mounted under the auth overlay, so a toast never covers sign-in.",
        "No Dismiss button and no hover; the action chip (Undo) takes its own tap and does not dismiss-then-act twice.",
        "Before ToastHost existed, every toast() call went into an array nothing drew — a failed DM open said nothing at all.",
        "It drops in from the top; a tap anywhere on it (or on Undo) sets `dismissed`, and it fades back up.",
      ],
      gestures: [
        {
          gesture: "Tap",
          action: "Dismisses",
        },
        {
          gesture: "Swipe up",
          action: "Dismisses",
        },
        {
          gesture: "Tap Undo",
          action: "Undoes and dismisses, with a light haptic",
        },
      ],
    },
  },
  a11y: {
    role: "status",
    notes: [
      "The message is spoken when the toast appears or its text changes, through the page's own announcer on the web (success and info politely, error assertively) and through the screen reader's announcement call on the phone, where iOS has no live regions. The toast itself is not a live region: one that arrives holding its text is not read.",
      "A toast never takes focus. On the web its action and × are buttons in the tab order; once dismissed the toast is inert, so they leave the tab order and the accessibility tree. On the phone Undo is also an accessibility action on the toast and its touch area is 44pt.",
      "`duration` (0 by default, so no timer) pauses while the pointer is on the toast or focus is inside it (WCAG 2.2.1) and, on the phone, doubles while a screen reader is on. F6, Mod+Z and Esc are not built in: an app that wants them binds them to onAction and onDismiss.",
    ],
  },
  examples: [
    {
      name: "Confirmation",
      props: {},
    },
    {
      name: "Refusal",
      props: toastProps({
        message: "Your message did not send. Try again.",
        tone: "danger",
      }),
    },
    {
      name: "With Undo",
      props: toastProps({
        message: "Muted #design-crit",
        actionLabel: "Undo",
      }),
    },
    {
      name: "Progress (no timer)",
      props: toastProps({
        message: "Refreshing…",
        tone: "info",
        dismissible: false,
      }),
      platforms: ["web", "desktop"],
    },
    {
      name: "With a description",
      props: toastProps({
        message: "Role saved",
        description: "Grace Hopper can now manage this channel.",
      }),
    },
    {
      name: "Phone — confirmation",
      props: toastProps({
        message: "Link copied",
      }),
      platforms: ["mobile"],
      width: 351,
    },
    {
      name: "Phone — refusal",
      props: toastProps({
        message: "Couldn't open the conversation. Try again.",
        tone: "danger",
      }),
      platforms: ["mobile"],
      width: 351,
    },
    {
      name: "Phone — Undo",
      props: toastProps({
        message: "Marked 14 conversations as read",
        actionLabel: "Undo",
      }),
      platforms: ["mobile"],
      width: 351,
    },
    {
      name: "Phone — info",
      props: toastProps({
        message: "You're offline. Showing what's on this device.",
        tone: "info",
      }),
      platforms: ["mobile"],
      width: 351,
    },
  ],
  matrix: [
    {
      prop: "variant",
    },
  ],
  edgeCases: [
    {
      title: "The message changes while it is shown",
      platforms: ["web", "desktop", "mobile"],
      handling: "A toast whose `message` changes in place (\"Uploading 2 files…\" becomes \"2 files uploaded\") is announced again, and on the web and desktop its `duration` starts again, so the new words get their full time.",
    },
    {
      title: "A theme's ink in another colour form",
      platforms: ["mobile"],
      handling: "The Undo and Dismiss chips are the inverse wash (inverse-soft, a token of its own in every theme and form), so no colour parsing is left in the kit.",
    },
    {
      title: "Several toasts at once",
      platforms: ["web", "desktop", "mobile"],
      handling: "Never a stack. Web and desktop show the newest and drop the older — except that a success never replaces an error still in its first 2 s; it waits behind it. Mobile queues oldest-first, 4 s each. Identical messages raised within the window collapse into one (\"Link copied\" three times shows once).",
    },
    {
      title: "Screen reader",
      platforms: ["web", "desktop", "mobile"],
      handling: "Announced once, politely for success and info, assertively for errors, without moving focus. With `duration` set, the clock pauses while the toast is focused and, on the phone, doubles while a screen reader is on. Undo is also an accessibility action on mobile (VoiceOver rotor / TalkBack actions menu).",
      example: {
        name: "Assertive refusal",
        props: toastProps({
          message: "Only an owner or admin can add someone to a private channel. Ask one of them.",
          tone: "danger",
        }),
      },
    },
    {
      title: "Undo, and the time to use it",
      platforms: ["web", "desktop", "mobile"],
      handling: "An Undo toast should be given a long `duration` (8 s is the product's); the clock pauses on hover and focus (WCAG 2.2.1). The action happens immediately and Undo reverses it — the toast is never a confirmation dialog in disguise. After it leaves, the action is final; Undo never appears for something that cannot be reversed (sending a message).",
      example: {
        name: "Undo, focused",
        props: toastProps({
          message: "Left #release-train",
          actionLabel: "Undo",
        }),
        state: "focus",
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Offline",
      platforms: ["desktop", "mobile"],
      handling: "Connectivity is said once by the connection banner, not by a toast per failed request. Desktop sends while offline go to the outbox without a toast. The phone refuses a send while offline and says so once, as info: \"You're offline. Showing what's on this device.\" A burst of failures on reconnect is collapsed to one sentence.",
      example: {
        name: "Offline, once",
        props: toastProps({
          message: "You're offline. Showing what's on this device.",
          tone: "info",
        }),
        width: 351,
        platforms: ["mobile"],
      },
    },
    {
      title: "Window hidden in the tray",
      platforms: ["desktop"],
      handling: "Do not show it. A toast nobody can see is not saved for later either — five stale toasts on reopen are noise. If the event matters to someone who is away (a message failed to send, a mention), it goes out as an OS notification through the notification settings; otherwise nothing. Same while the window is minimised or on another Space.",
    },
    {
      title: "Tab in the background",
      platforms: ["web"],
      handling: "The toast is queued and its timer starts only when the tab becomes visible, so a 5 s message is not gone before anyone looks. Anything that must reach a person who left the tab is a browser notification (if granted) or the tab title count — never a toast.",
    },
    {
      title: "Mobile app backgrounded or killed",
      platforms: ["mobile"],
      handling: "Toasts are not drawn while the app is in the background, and anything older than 10 s is dropped from the queue on return. A failed send becomes a local notification only if the app is backgrounded when it fails; a killed app shows nothing — the message itself is marked \"Not sent\" in the conversation.",
    },
    {
      title: "Long or technical text",
      platforms: ["web", "desktop", "mobile"],
      handling: "Two lines at most, then an ellipsis. Names inside are cut to 32 characters on a word boundary; an upstream error that reads like a log line (a path, a uuid, an HTTP status, \"the chat service\") is replaced by the caller's plain sentence and sent to the console.",
      example: {
        name: "Two lines",
        props: toastProps({
          message: "Somebody you mentioned is no longer in this channel. Add them again, or remove the mention.",
          tone: "danger",
        }),
        platforms: ["web", "desktop"],
      },
    },
    {
      title: "Over the composer",
      platforms: ["web", "desktop", "mobile"],
      handling: "Web and desktop sit bottom-centre but only the pill takes pointer events. Mobile sits at the top for exactly this reason; with the keyboard open it stays at the top rather than riding the keyboard.",
    },
    {
      title: "Dark mode",
      platforms: ["web", "desktop", "mobile"],
      handling: "The inverse surface turns LIGHT in the dark themes, so the pill becomes light with dark text. The chips are the inverse wash and hover tokens, which flip with the pill, so Dismiss never disappears. The marks sit on solid brand and danger discs, which keep their contrast on either pill; the phone's bare error glyph must take the light-theme danger ink on that light pill, not the dark theme's pale red.",
    },
    {
      title: "Reduced motion",
      platforms: ["web", "desktop", "mobile"],
      handling: "No slide: the toast fades in and out (150 ms). Timers are unchanged.",
    },
  ],
  related: ["alert", "os-notification", "connection-banner"],
  flows: [
    {
      id: "confirm-with-toast",
      title: "An action confirms with a toast, which leaves by itself",
      description: "A toast says what just happened, after it happened. One at a time: it rises from the bottom on web and desktop and drops from the top on the phone, and goes when its time is up or it is dismissed.",
      platforms: ["web", "desktop", "mobile"],
      width: 420,
      steps: [
        {
          kind: "trigger",
          title: "A ticket is dropped on Done",
          detail: "The move happens first, and only a move that succeeded says so. A parent with open subtasks is refused, and that refusal is the only toast.",
          code: "if (!setTaskCol(id, col)) return; showToast(`Moved to ${label}`)",
          platforms: ["desktop"],
        },
        {
          kind: "trigger",
          title: "Saving a channel's settings succeeds",
          code: "update.mutate(patch, { onSuccess: () => toast('Channel updated', 'success'), onError: surface('The channel could not be updated.') });",
          platforms: ["mobile"],
        },
        {
          kind: "trigger",
          title: "The mutation's onSuccess raises it",
          detail: "After the server agreed, never before.",
          code: "onSuccess: () => toastManager.add({ title: `Moved to ${column}`, type: 'success' })",
          platforms: ["web"],
        },
        {
          kind: "state",
          title: "One toast at a time, on one timer",
          detail: "showToast sets the text and its tone and restarts the 5.2 s timer, so a second toast replaces the first. The tone picks the mark and the live region: polite for a success, assertive for a refusal.",
          code: "set({ toast: text, toastTone: tone }); timers.set('toast', () => set({ toast: null }), 5200)",
          platforms: ["web", "desktop"],
        },
        {
          kind: "state",
          title: "toast() joins a queue",
          detail: "ToastHost draws the oldest, one at a time, each for 4 s.",
          code: "toast: (message, tone = 'info') => set((s) => ({ toasts: [...s.toasts, { id: uid('toast'), message, tone }] }))",
          platforms: ["mobile"],
        },
        {
          kind: "motion",
          title: "It rises from the bottom",
          detail: "Up 14px from a 0.98 scale over the slow duration, bottom-centre. Only the pill takes clicks, so the composer under it still works.",
          enter: "rise",
          platforms: ["web", "desktop"],
        },
        {
          kind: "motion",
          title: "It drops in at the top",
          detail: "At the top, under the safe area, so it never covers Send. Today's ToastHost draws it in place without motion; this spec drops it in.",
          enter: "drop",
          platforms: ["mobile"],
        },
        {
          kind: "trigger",
          title: "It's dismissed, or its time runs out",
          detail: "Dismiss on web and desktop; a tap anywhere on it on the phone. Otherwise it leaves by itself: 5.2 s on the desktop, 4 s on the phone. The spec doubles both while a screen reader is on.",
        },
        {
          kind: "event",
          title: "onDismiss fires",
          code: "onDismiss?.()",
        },
        {
          kind: "result",
          title: "It leaves the way it came",
          detail: "Faded and slid back down on web and desktop, back up on the phone, where the next queued toast takes its place.",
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
              position: "relative",
              width: 520,
              minHeight: 260,
              align: "center",
              justify: "center",
            },
            children: [
              {
                el: "component",
                use: "card",
                style: {
                  width: 340,
                },
                props: {
                  radius: "card",
                  children: [
                    {
                      el: "view",
                      style: {
                        direction: "row",
                        align: "center",
                        justify: "space-between",
                        gap: 8,
                      },
                      children: [
                        {
                          el: "text",
                          text: "Ship push opt-in for Android 14",
                          style: {
                            fontSize: "$font.size.bodySm",
                            fontWeight: "$font.weight.semibold",
                            color: "$color.text.strong",
                            truncate: 1,
                          },
                        },
                        {
                          el: "component",
                          use: "tag",
                          props: {
                            children: "In review",
                            tone: "brand",
                          },
                        },
                      ],
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 1,
          press: 0,
          hold: 1100,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 360,
              gap: "$space.lg",
              paddingX: 16,
              paddingTop: 64,
            },
            children: [
              {
                el: "view",
                style: {
                  direction: "row",
                  align: "center",
                  justify: "space-between",
                },
                children: [
                  {
                    el: "text",
                    text: "Channel settings",
                    style: {
                      fontSize: "$font.size.body",
                      fontWeight: "$font.weight.semibold",
                      color: "$color.text.strong",
                    },
                  },
                  {
                    el: "component",
                    use: "button",
                    props: { children: "Save", variant: "ghost", size: "sm" },
                  },
                ],
              },
              textFieldAtRest({
                  label: "Channel name",
                  value: "release-train",
                  helper: "",
                }),
            ],
          },
        },
        {
          step: 2,
          hold: 1300,
          platforms: ["web"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 520,
              minHeight: 260,
              align: "center",
              justify: "center",
            },
            children: [
              {
                el: "component",
                use: "card",
                style: {
                  width: 340,
                },
                props: {
                  radius: "card",
                  children: [
                    {
                      el: "view",
                      style: {
                        direction: "row",
                        align: "center",
                        justify: "space-between",
                        gap: 8,
                      },
                      children: [
                        {
                          el: "text",
                          text: "Ship push opt-in for Android 14",
                          style: {
                            fontSize: "$font.size.bodySm",
                            fontWeight: "$font.weight.semibold",
                            color: "$color.text.strong",
                            truncate: 1,
                          },
                        },
                        {
                          el: "component",
                          use: "tag",
                          props: {
                            children: "In review",
                            tone: "brand",
                          },
                        },
                      ],
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          step: 5,
          hold: 1700,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 520,
              minHeight: 260,
              align: "center",
              justify: "center",
            },
            children: [
              {
                el: "component",
                use: "card",
                style: {
                  width: 340,
                },
                props: {
                  radius: "card",
                  children: [
                    {
                      el: "view",
                      style: {
                        direction: "row",
                        align: "center",
                        justify: "space-between",
                        gap: 8,
                      },
                      children: [
                        {
                          el: "text",
                          text: "Ship push opt-in for Android 14",
                          style: {
                            fontSize: "$font.size.bodySm",
                            fontWeight: "$font.weight.semibold",
                            color: "$color.text.strong",
                            truncate: 1,
                          },
                        },
                        {
                          el: "component",
                          use: "tag",
                          props: {
                            children: "Done",
                            tone: "success",
                          },
                        },
                      ],
                    },
                  ],
                },
              },
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  bottom: 16,
                },
                props: toastProps({
                  message: "Moved to Done",
                  dismissed: false,
                }),
              },
            ],
          },
        },
        {
          step: 6,
          hold: 1700,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 360,
              gap: "$space.lg",
              paddingX: 16,
              paddingTop: 64,
            },
            children: [
              {
                el: "view",
                style: {
                  direction: "row",
                  align: "center",
                  justify: "space-between",
                },
                children: [
                  {
                    el: "text",
                    text: "Channel settings",
                    style: {
                      fontSize: "$font.size.body",
                      fontWeight: "$font.weight.semibold",
                      color: "$color.text.strong",
                    },
                  },
                  {
                    el: "component",
                    use: "button",
                    props: { children: "Save", variant: "ghost", size: "sm" },
                  },
                ],
              },
              textFieldAtRest({
                  label: "Channel name",
                  value: "release-train",
                  helper: "",
                }),
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  top: 8,
                  left: 12,
                  right: 12,
                },
                props: toastProps({
                  message: "Channel updated",
                  dismissed: false,
                }),
              },
            ],
          },
        },
        {
          step: 7,
          press: 0,
          hold: 1000,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 520,
              minHeight: 260,
              align: "center",
              justify: "center",
            },
            children: [
              {
                el: "component",
                use: "card",
                style: {
                  width: 340,
                },
                props: {
                  radius: "card",
                  children: [
                    {
                      el: "view",
                      style: {
                        direction: "row",
                        align: "center",
                        justify: "space-between",
                        gap: 8,
                      },
                      children: [
                        {
                          el: "text",
                          text: "Ship push opt-in for Android 14",
                          style: {
                            fontSize: "$font.size.bodySm",
                            fontWeight: "$font.weight.semibold",
                            color: "$color.text.strong",
                            truncate: 1,
                          },
                        },
                        {
                          el: "component",
                          use: "tag",
                          props: {
                            children: "Done",
                            tone: "success",
                          },
                        },
                      ],
                    },
                  ],
                },
              },
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  bottom: 16,
                },
                props: toastProps({
                  message: "Moved to Done",
                  dismissed: false,
                }),
              },
            ],
          },
        },
        {
          step: 7,
          press: "toast",
          hold: 1000,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 360,
              gap: "$space.lg",
              paddingX: 16,
              paddingTop: 64,
            },
            children: [
              {
                el: "view",
                style: {
                  direction: "row",
                  align: "center",
                  justify: "space-between",
                },
                children: [
                  {
                    el: "text",
                    text: "Channel settings",
                    style: {
                      fontSize: "$font.size.body",
                      fontWeight: "$font.weight.semibold",
                      color: "$color.text.strong",
                    },
                  },
                  {
                    el: "component",
                    use: "button",
                    props: { children: "Save", variant: "ghost", size: "sm" },
                  },
                ],
              },
              textFieldAtRest({
                  label: "Channel name",
                  value: "release-train",
                  helper: "",
                }),
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  top: 8,
                  left: 12,
                  right: 12,
                },
                props: toastProps({
                  message: "Channel updated",
                  dismissed: false,
                }),
              },
            ],
          },
        },
        {
          step: 9,
          hold: 1600,
          platforms: ["web", "desktop"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 520,
              minHeight: 260,
              align: "center",
              justify: "center",
            },
            children: [
              {
                el: "component",
                use: "card",
                style: {
                  width: 340,
                },
                props: {
                  radius: "card",
                  children: [
                    {
                      el: "view",
                      style: {
                        direction: "row",
                        align: "center",
                        justify: "space-between",
                        gap: 8,
                      },
                      children: [
                        {
                          el: "text",
                          text: "Ship push opt-in for Android 14",
                          style: {
                            fontSize: "$font.size.bodySm",
                            fontWeight: "$font.weight.semibold",
                            color: "$color.text.strong",
                            truncate: 1,
                          },
                        },
                        {
                          el: "component",
                          use: "tag",
                          props: {
                            children: "Done",
                            tone: "success",
                          },
                        },
                      ],
                    },
                  ],
                },
              },
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  bottom: 16,
                },
                props: toastProps({
                  message: "Moved to Done",
                  dismissed: true,
                }),
              },
            ],
          },
        },
        {
          step: 9,
          hold: 1600,
          platforms: ["mobile"],
          scene: {
            el: "view",
            style: {
              position: "relative",
              width: 375,
              minHeight: 360,
              gap: "$space.lg",
              paddingX: 16,
              paddingTop: 64,
            },
            children: [
              {
                el: "view",
                style: {
                  direction: "row",
                  align: "center",
                  justify: "space-between",
                },
                children: [
                  {
                    el: "text",
                    text: "Channel settings",
                    style: {
                      fontSize: "$font.size.body",
                      fontWeight: "$font.weight.semibold",
                      color: "$color.text.strong",
                    },
                  },
                  {
                    el: "component",
                    use: "button",
                    props: { children: "Save", variant: "ghost", size: "sm" },
                  },
                ],
              },
              textFieldAtRest({
                  label: "Channel name",
                  value: "release-train",
                  helper: "",
                }),
              {
                el: "component",
                use: "toast",
                style: {
                  position: "absolute",
                  top: 8,
                  left: 12,
                  right: 12,
                },
                props: toastProps({
                  message: "Channel updated",
                  dismissed: true,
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
