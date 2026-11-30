export const notifications = {
  $description: "Guidance for reaching someone who isn't looking, on every surface each platform offers. The components that draw each surface live under components/notifications/; this file is the system around them, written for any product built with the kit.",
  principles: [
    {
      title: "One notification, one place",
      body: "A product should decide who gets told, and on which one device first. Being told the same thing on the laptop, the browser tab and the phone at once is the most common complaint about chat apps, and the easiest to design out.",
    },
    {
      title: "Never tell me what I'm looking at",
      body: "If the conversation is on screen in a focused window, a product should raise no banner and no sound. The message just arrives.",
    },
    {
      title: "Read anywhere clears everywhere",
      body: "Reading on any device should retract delivered notifications on the others and recount every badge: Dock, taskbar, tab title, favicon, home-screen icon.",
    },
    {
      title: "Loud is for the person",
      body: "Mentions, direct messages and approvals someone is waiting on are loud and counted. Everything else is a dot, or nothing.",
    },
    {
      title: "Payloads carry ids, not content",
      body: "A push should carry ids and a destination, and the device composes the text from its own data. Lock-screen previews can then be turned off, and nothing sensitive sits in APNs or FCM logs.",
    },
  ],
  surfaces: [
    {
      id: "os",
      name: "OS banner",
      component: "os-notification",
      web: "The Notification API from one tab; Web Push when every tab is closed",
      desktop: "Notification Center, Action Center or libnotify, only when the window is unfocused or hidden",
      mobile: "APNs or FCM push, with actions such as Reply and Mark as read",
    },
    {
      id: "in-app",
      name: "In-app banner",
      component: "in-app-banner",
      web: "A card in the top-right of the page",
      desktop: "A card in the top-right of the window",
      mobile: "A banner below the status bar; swipe up to dismiss",
    },
    {
      id: "feed",
      name: "Activity feed",
      component: "notification-item",
      web: "A notification rail",
      desktop: "A notification rail, filterable by kind",
      mobile: "A notifications screen with swipe actions such as Mark read and Clear",
    },
    {
      id: "badge",
      name: "Badge",
      component: "app-badge",
      web: "A count in the tab title, a dot on the favicon",
      desktop: "The Dock badge on macOS; the taskbar overlay icon on Windows",
      mobile: "The home-screen icon badge",
    },
    {
      id: "sound",
      name: "Sound",
      web: "Only after a user gesture, from one tab only",
      desktop: "A sound file, throttled so a burst plays it once",
      mobile: "The OS sound that comes with the push",
    },
    {
      id: "email",
      name: "Email digest",
      web: "Unread mentions and direct messages after a period of inactivity everywhere",
      desktop: "Same. It is sent by the server",
      mobile: "Same",
    },
  ],
  routing: [
    {
      when: "The conversation is on screen in a focused window or the open app",
      then: "Nothing intrusive. No banner, no sound. Mark it read as it scrolls into view.",
      surfaces: [],
    },
    {
      when: "The app is focused but the person is somewhere else in it",
      then: "An in-app banner (never for the conversation on screen), a feed entry and the badge. No OS banner.",
      surfaces: ["in-app", "feed", "badge"],
    },
    {
      when: "The desktop window is unfocused, minimised or hidden in the tray",
      then: "An OS banner, a throttled sound, the Dock or taskbar badge and a feed entry.",
      surfaces: ["os", "sound", "badge", "feed"],
    },
    {
      when: "Only a browser tab is open, in the background",
      then: "One tab raises a browser notification and plays the sound. Every tab updates its title count and favicon.",
      surfaces: ["os", "sound", "badge"],
    },
    {
      when: "The person was active on desktop or web in the last couple of minutes",
      then: "Hold the phone push. If it is still unread after a delay the person chooses, send it then. If they read it on the computer, the phone never buzzes.",
      surfaces: ["os"],
    },
    {
      when: "No device is active",
      then: "Push to every signed-in phone, a desktop banner if the app is running, and an email digest later if it is still unread.",
      surfaces: ["os", "badge", "email"],
    },
    {
      when: "Paused, quiet hours, or OS Focus",
      then: "The feed and badge update silently. No banner, no sound. Let a sender mark something urgent to break through, and use the OS's time-sensitive level for things that cannot wait, such as an approval or a meeting starting now.",
      surfaces: ["feed", "badge"],
    },
    {
      when: "Read on any device",
      then: "Retract the delivered notification everywhere else (a silent push on mobile, close() on web, a removal call on desktop) and recount every badge.",
      surfaces: [],
    },
  ],
  kinds: [
    {
      kind: "Direct message",
      default: "Notify",
      banner: true,
      sound: true,
      actions: "Reply · Mark as read",
      group: "Per conversation",
    },
    {
      kind: "@mention",
      default: "Notify",
      banner: true,
      sound: true,
      actions: "Reply · Mark as read",
      group: "Per channel",
    },
    {
      kind: "Reply in a followed thread",
      default: "Notify",
      banner: true,
      sound: false,
      actions: "Reply · Mark as read",
      group: "Per thread",
    },
    {
      kind: "@here / @channel",
      default: "Notify (suppressed while paused)",
      banner: true,
      sound: false,
      actions: "Mark as read",
      group: "Per channel",
    },
    {
      kind: "Channel message (level: Every message)",
      default: "Badge only",
      banner: false,
      sound: false,
      actions: "—",
      group: "Per channel",
    },
    {
      kind: "Reaction to your message",
      default: "Feed only",
      banner: false,
      sound: false,
      actions: "—",
      group: "Per message",
    },
    {
      kind: "Meeting starting",
      default: "Notify, 1 min before",
      banner: true,
      sound: true,
      actions: "Join · Dismiss",
      group: "Per meeting",
    },
    {
      kind: "Recording ready / minutes written",
      default: "Feed + badge",
      banner: false,
      sound: false,
      actions: "Open",
      group: "Per meeting",
    },
    {
      kind: "Agent finished a task you started",
      default: "Banner only if you left the conversation",
      banner: true,
      sound: false,
      actions: "Open",
      group: "Per agent run",
    },
    {
      kind: "Agent needs your approval",
      default: "Always notify (time-sensitive)",
      banner: true,
      sound: true,
      actions: "Approve · Decline · Open",
      group: "Per agent run",
    },
  ],
  permission: [
    {
      platform: "web",
      steps: [
        "Never prompt on page load. Browsers penalise it and people say no.",
        "After the first mention or direct message arrives while the tab is in the background, show a soft-ask banner: “Get notified when someone needs you.” The kit's PermissionPrompt draws it.",
        "“Turn on” calls Notification.requestPermission() inside that click, because a user gesture is required.",
        "Denied is sticky per origin, so the banner turns into instructions: the lock icon in the address bar, then Notifications, then Allow.",
        "Unsupported (some in-app browsers, and iOS Safari outside a home-screen web app): say so once, then rely on the badge and email.",
      ],
    },
    {
      platform: "desktop",
      steps: [
        "macOS asks on the first notification the app sends. Send a harmless “You're all set” after sign-in so the prompt appears while the person is looking.",
        "Denied: show “Notifications are off for this app in System Settings” in the app's settings, with an Open System Settings button.",
        "Windows allows by default. Focus Assist and per-app toggles can hide notifications, and the same settings row can read the state.",
        "Linux has no permission model. If no notification daemon answers, fall back to the in-app banner.",
      ],
    },
    {
      platform: "mobile",
      steps: [
        "iOS asks once and only once. Show a soft-ask screen first, then the system prompt, and offer “Not now” that keeps provisional (quiet) delivery available.",
        "Android 13 and later: request POST_NOTIFICATIONS at runtime. Denied twice is permanent, so deep link to system settings.",
        "Ask when the person first has something worth being told about, and never again on every return to the foreground.",
        "Show the state in settings: granted, ask, or open system settings.",
      ],
    },
  ],
  edgeCases: [
    {
      title: "Notification for a message deleted before the tap",
      handling: "Open the conversation at that point and show a toast: “This message was deleted.” Retract the notification when the delete event arrives, if it hasn't been tapped.",
    },
    {
      title: "Tap routes somewhere this device can't open",
      handling: "If a destination exists only on another platform, show a toast such as “Open this on the desktop app” and land on the nearest screen the device does have.",
    },
    {
      title: "Reply from the notification fails",
      handling: "Leave the notification in the tray with “Couldn't send — tap to retry”, and put the reply in the composer when the app opens. A client-generated message id makes a retry safe.",
    },
    {
      title: "A burst of 40 messages in one channel",
      handling: "Group by the kind's grouping key: one banner such as “Priya and 3 others in #release-train”, one sound, and a count that updates in place.",
    },
    {
      title: "Two web tabs and the desktop app open",
      handling: "The desktop app is the leader when it is running. Tabs only update counts. Among tabs, elect one leader with Web Locks, and let another take over if it closes.",
    },
    {
      title: "Signed out, or the session expired",
      handling: "Stop pushes for that device at once by unregistering its token on sign-out. An expired session gets one notification: “Sign in again to keep getting messages.”",
    },
    {
      title: "Several workspaces",
      handling: "Each workspace's notifications name the workspace, and tapping one switches to it. Badges sum across workspaces on the app icon, and the rail shows each one's own.",
    },
    {
      title: "Lock-screen privacy",
      handling: "With “Show previews” off, say “New message from Priya Raman”. With sender names off too, say “New message”. An approval request should never put the tool's arguments in the preview.",
    },
    {
      title: "Clock and timezone",
      handling: "Quiet hours use the timezone in the person's profile, not the device's, so a laptop in another timezone doesn't wake them.",
    },
    {
      title: "Windows small taskbar buttons",
      handling: "Windows hides the overlay badge on small taskbar buttons. Put the count in the tray icon's tooltip instead.",
    },
  ],
} as const;
