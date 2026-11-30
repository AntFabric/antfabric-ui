export const features = {
  $description: "Where web, desktop and mobile deliberately differ, and what each platform allows a product built with the kit to do. Each cell is [support, note]: yes (the platform allows it, and the kit has what it needs) | partial (it works with limits, or a product has to add something) | no (the platform does not offer it; the note says what to do instead).",
  columns: [
    {
      id: "web",
      label: "Web",
      sub: "Browser tab",
    },
    {
      id: "mac",
      label: "macOS",
      sub: "Desktop app",
    },
    {
      id: "windows",
      label: "Windows",
      sub: "Desktop app",
    },
    {
      id: "linux",
      label: "Linux",
      sub: "Desktop app",
    },
    {
      id: "ios",
      label: "iOS",
      sub: "Phone app",
    },
    {
      id: "android",
      label: "Android",
      sub: "Phone app",
    },
  ],
  groups: [
    {
      id: "chrome",
      name: "Window and chrome",
      description: "Who owns the frame. In a browser the browser does; on desktop the app does; on a phone the OS does.",
      features: [
        {
          name: "Application menu",
          component: "app-menu-bar",
          support: {
            web: [
              "partial",
              "A ⋯ menu in the top bar with what makes sense in a tab: preferences, keyboard shortcuts, theme, download the desktop app, help, sign out. No Reload, Zoom or Quit: the browser owns those.",
            ],
            mac: [
              "yes",
              "The native menu bar: the app menu, File, Edit, View, Window and Help, with the standard items in their usual places.",
            ],
            windows: [
              "yes",
              "No system menu bar. A ☰ button at the left of the title bar opens the same menus.",
            ],
            linux: ["yes", "Same ☰ menu as Windows. Global menus (Unity, KDE) are not a target."],
            ios: [
              "no",
              "Settings live on a profile or settings screen. On iPad with a keyboard, holding ⌘ lists shortcuts.",
            ],
            android: ["no", "Settings live on a profile or settings screen."],
          },
        },
        {
          name: "Title bar and window controls",
          component: "title-bar",
          support: {
            web: ["no", "The browser draws the tab strip and address bar. The product's top bar starts below them."],
            mac: [
              "yes",
              "An overlay title bar: the traffic lights stay in place, the product reserves room for them, and the rest of the bar is a drag region.",
            ],
            windows: [
              "yes",
              "A custom title bar draws minimise, maximise and close. Close turns red on hover. Hovering maximise should open Windows snap layouts.",
            ],
            linux: [
              "yes",
              "A custom title bar with GNOME-style round controls. Follow the system button order where the app can read it.",
            ],
            ios: ["no", "Status bar and safe areas only."],
            android: ["no", "Status bar, drawn edge to edge with insets."],
          },
        },
        {
          name: "Liquid Glass",
          component: "tab-bar",
          support: {
            web: [
              "no",
              "Never. A browser can only imitate it, and the convincing imitation is Chrome-only and costly. Web surfaces stay opaque.",
            ],
            mac: [
              "yes",
              "macOS 26 (Tahoe) and later: the menu bar, system menus, notifications and the title-bar controls are Liquid Glass. They follow the Mac's Clear/Tinted, Reduce Transparency and Increase Contrast settings. macOS 15 and earlier keep the vibrancy blur.",
            ],
            windows: ["no", "Windows keeps its own materials."],
            linux: ["no", "No glass material."],
            ios: [
              "yes",
              "iOS 26 and later: the tab bar, floating buttons, sheets and the in-app banner can be Liquid Glass. It follows the phone's own settings: Clear or Tinted, Reduce Transparency (frosted, nearly opaque) and Increase Contrast (an edge). iOS 18 and earlier get a blur or an opaque surface.",
            ],
            android: ["no", "Android uses Material, not glass."],
          },
        },
        {
          name: "History back and forward",
          component: "web-top-bar",
          support: {
            web: [
              "yes",
              "Every place is a URL, so the browser's back works. The top bar's ← → should call history.back and history.forward, never keep a separate stack.",
            ],
            mac: [
              "yes",
              "⌘[ and ⌘], ← → buttons in the title bar, and a two-finger swipe on the trackpad.",
            ],
            windows: ["yes", "Alt+← and Alt+→, the mouse back and forward buttons, and ← → in the title bar."],
            linux: ["yes", "As Windows."],
            ios: [
              "yes",
              "Swipe from the left edge. A swipeable row should never capture a rightward drag, so the gesture always works.",
            ],
            android: [
              "partial",
              "System back, and predictive back on Android 14 and later when the app opts in.",
            ],
          },
        },
        {
          name: "Closing the window",
          support: {
            web: [
              "no",
              "Closing the tab stops sockets, sounds and in-tab notifications. Only Web Push (a service worker) can still reach the person.",
            ],
            mac: [
              "yes",
              "Close can hide the window while the app keeps running, receives messages and notifies. The Dock icon reopens it. ⌘Q quits.",
            ],
            windows: [
              "yes",
              "Close can hide the window to the system tray. Explain it once with a toast, and quit from the tray.",
            ],
            linux: [
              "partial",
              "Hides to the tray where one exists (AppIndicator). On GNOME without the extension there is no tray, so close has to quit. Detect that and say so in settings.",
            ],
            ios: ["yes", "The OS suspends the app. Push still arrives through APNs."],
            android: ["yes", "The OS suspends the app. Push still arrives through FCM."],
          },
        },
        {
          name: "Launch at login",
          support: {
            web: ["no", "A page cannot start itself."],
            mac: [
              "yes",
              "A LaunchAgent. Keep it off by default and offer it once the app has proved useful.",
            ],
            windows: ["yes", "A Run registry key."],
            linux: ["yes", "A .desktop file in ~/.config/autostart."],
            ios: ["no", "Apps cannot launch themselves."],
            android: ["no", "Apps cannot launch themselves; a boot receiver is for system-level needs only."],
          },
        },
        {
          name: "Zoom and text size",
          support: {
            web: [
              "yes",
              "Browser zoom (⌘= or Ctrl+=). Never intercept it. Layout should hold from 80% to 200%.",
            ],
            mac: [
              "yes",
              "View → Zoom In ⌘=, Zoom Out ⌘-, Actual Size ⌘0. A product should persist the level.",
            ],
            windows: ["yes", "Ctrl+=, Ctrl+- and Ctrl+0, persisted. Also follow Windows text scaling."],
            linux: ["yes", "As Windows."],
            ios: ["yes", "Dynamic Type. Cap the multiplier (for example at 1.3×) where a layout cannot grow further."],
            android: ["yes", "Font scale, capped in the same way."],
          },
        },
        {
          name: "More than one window",
          support: {
            web: [
              "yes",
              "Open a place in a new tab with ⌘-click. Every tab is a full client, so see Several copies open at once.",
            ],
            mac: [
              "yes",
              "A product can open a thread, a document or a call in its own window. Keep one app process, with extra windows inside it.",
            ],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["partial", "iPad supports split view and multiple scenes. A phone shows one window."],
            android: ["partial", "Split screen and desktop windowing on tablets. A phone shows one window."],
          },
        },
      ],
    },
    {
      id: "input",
      name: "Input and navigation",
      description: "Keyboard, pointer and touch. A web app is a guest in the browser and must leave the browser's shortcuts alone.",
      features: [
        {
          name: "Keyboard shortcuts",
          component: "kbd",
          support: {
            web: [
              "partial",
              "Everything except what the browser reserves: ⌘W, ⌘T, ⌘N, ⌘L, ⌘R and ⌘1–9 go to the browser. Pick another chord for a web action such as new message (Mod+Alt+N).",
            ],
            mac: ["yes", "The full set, including ⌘N, ⌘1–9 and ⌘[ ⌘]."],
            windows: ["yes", "The full set with Ctrl, and Alt+← → for history."],
            linux: ["yes", "As Windows."],
            ios: ["partial", "Only with a hardware keyboard (iPad), declared as key commands."],
            android: ["partial", "Only with a hardware keyboard."],
          },
        },
        {
          name: "Search and command palette",
          component: "command",
          support: {
            web: [
              "partial",
              "Mod+K. Some browsers send Ctrl+K to the address bar first on Windows and Linux, so also open it on / and say so in the hint.",
            ],
            mac: ["yes", "⌘K from anywhere."],
            windows: ["yes", "Ctrl+K."],
            linux: ["yes", "Ctrl+K."],
            ios: ["no", "Use a search screen or a search field at the top of a list."],
            android: ["no", "Use a search screen or a search field at the top of a list."],
          },
        },
        {
          name: "Right-click menus",
          component: "context-menu",
          support: {
            web: [
              "yes",
              "The product's menu on its own objects such as messages and files, and the browser's menu everywhere else (text fields, links).",
            ],
            mac: [
              "yes",
              "The product's menu on its objects. Keep Copy, Paste and Look Up in text fields.",
            ],
            windows: ["yes", "The product's menu, plus Shift+F10 and the Menu key."],
            linux: ["yes", "The product's menu."],
            ios: ["yes", "Long-press opens an actions sheet, with quick reactions if the product has them."],
            android: ["yes", "Long-press opens an actions sheet."],
          },
        },
        {
          name: "Hover affordances",
          component: "message-actions",
          support: {
            web: [
              "yes",
              "A row toolbar, hover cards and tooltips, each after a short delay. Touch laptops (pointer: coarse) get a visible ⋯ instead.",
            ],
            mac: ["yes", "As web."],
            windows: ["yes", "As web. Pen and touch get the visible ⋯."],
            linux: ["yes", "As web."],
            ios: ["no", "Nothing may depend on hover. Use long-press, swipe or a visible button."],
            android: ["no", "As iOS."],
          },
        },
        {
          name: "Drop and paste files",
          component: "attachment-card",
          support: {
            web: ["yes", "Drop on a target, paste an image from the clipboard."],
            mac: [
              "yes",
              "Drop from Finder and paste. A Tauri app gets real file paths from file-drop events, which suits large files.",
            ],
            windows: ["yes", "Drop from Explorer and paste."],
            linux: ["yes", "Drop and paste."],
            ios: ["yes", "An attach sheet: camera, photos, files. A share extension takes files from other apps."],
            android: ["yes", "An attach sheet. A share intent takes files from other apps."],
          },
        },
      ],
    },
    {
      id: "notify",
      name: "Notifications",
      description: "The full design is on the Notifications page; this is the support grid.",
      features: [
        {
          name: "OS banners",
          component: "os-notification",
          support: {
            web: [
              "partial",
              "The Notification API while a tab is open. Web Push through a service worker reaches the person with every tab closed, and needs a product backend.",
            ],
            mac: [
              "yes",
              "Notification Center. Raise a banner only when the window is unfocused or hidden. A click should open the message.",
            ],
            windows: ["yes", "A toast in Action Center. Focus Assist can hold it."],
            linux: ["yes", "freedesktop notifications (libnotify)."],
            ios: ["yes", "APNs, with a notification category for actions such as Reply and Mark as read."],
            android: ["yes", "FCM, with a notification channel whose importance the product chooses."],
          },
        },
        {
          name: "Reply from the notification",
          support: {
            web: [
              "no",
              "Browser notifications can carry buttons, not a text field. A click should open the thread with the composer focused.",
            ],
            mac: [
              "partial",
              "Needs a native notification action handler beside the app's notification plugin. Without one, a click should focus the composer.",
            ],
            windows: ["partial", "A toast can hold an input box and a Send button. Without one, a click should focus the composer."],
            linux: ["no", "No standard text input. A click should focus the composer."],
            ios: [
              "yes",
              "A reply action with text input. Send it from the background with a client-generated id so a retry cannot post twice.",
            ],
            android: ["yes", "An inline reply action, with the same de-duplication."],
          },
        },
        {
          name: "Unread badge outside the app",
          component: "app-badge",
          support: {
            web: ["yes", "A count in the tab title, such as “(3) Ashgrove”, and a dot on the favicon."],
            mac: ["yes", "The Dock badge. Zero clears it."],
            windows: [
              "partial",
              "A taskbar overlay icon. Windows hides it when taskbar buttons are small, so repeat the count in the tray tooltip.",
            ],
            linux: ["partial", "A launcher count where the desktop supports it (the Unity launcher API). Otherwise none."],
            ios: ["yes", "The home-screen icon badge, set by the push payload and by the app."],
            android: ["yes", "A launcher dot or count, depending on the launcher."],
          },
        },
        {
          name: "Sound",
          support: {
            web: [
              "partial",
              "Plays only after the page has had a user gesture. Play it from one tab only.",
            ],
            mac: ["yes", "A sound file, throttled so a burst plays it once."],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["yes", "The OS plays the sound with the push. The ring switch and Focus silence it."],
            android: ["yes", "The channel's sound. The person can change it in system settings."],
          },
        },
        {
          name: "Do not disturb",
          component: "notification-schedule",
          support: {
            web: ["yes", "The product's own pause menu. Keep quiet hours on the server so they hold on every device."],
            mac: ["yes", "The product's pause menu. macOS Focus is respected by the OS."],
            windows: ["yes", "The product's pause menu. Focus Assist is respected by the OS."],
            linux: ["yes", "The product's pause menu."],
            ios: [
              "yes",
              "The product's pause menu, plus iOS Focus. Use the time-sensitive interruption level only for things that cannot wait.",
            ],
            android: ["yes", "The product's pause menu, plus system Do Not Disturb."],
          },
        },
      ],
    },
    {
      id: "data",
      name: "Connectivity and data",
      description: "What can still work on a train.",
      features: [
        {
          name: "Read while offline",
          component: "connection-banner",
          support: {
            web: [
              "partial",
              "What is already in memory. An IndexedDB cache and a service worker extend it. Without them a reload offline shows the browser's offline page.",
            ],
            mac: ["yes", "A local database lets the app show what is on the device, and say so."],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["yes", "A device cache lets lists open offline."],
            android: ["yes", "As iOS."],
          },
        },
        {
          name: "Send while offline",
          component: "composer",
          support: {
            web: [
              "partial",
              "Refuse the send and keep the draft: “You're offline, so this hasn't been sent. It's still here.” A queue in IndexedDB can send on reconnect.",
            ],
            mac: [
              "partial",
              "As web, or keep an outbound queue that sends on reconnect and marks each message as queued.",
            ],
            windows: ["partial", "As macOS."],
            linux: ["partial", "As macOS."],
            ios: [
              "partial",
              "Refuse and keep the draft, or queue the message on the device and retry with the same client-generated id.",
            ],
            android: ["partial", "As iOS."],
          },
        },
        {
          name: "Work in the background",
          support: {
            web: [
              "no",
              "Only while a tab is open. Background tabs are throttled, so a socket can lag by about a minute.",
            ],
            mac: ["yes", "The app keeps running hidden in the tray or Dock."],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: [
              "partial",
              "Background tasks run at the OS's discretion, at most every few minutes. Background audio is allowed for recording.",
            ],
            android: ["partial", "As iOS. A foreground service keeps long work alive, with a visible notification."],
          },
        },
        {
          name: "Several copies open at once",
          support: {
            web: [
              "yes",
              "Many tabs. Elect one leader (Web Locks or BroadcastChannel) to play sound and raise notifications. The others only update counts.",
            ],
            mac: [
              "yes",
              "Allow a single instance: a second launch focuses the first window and hands it any deep link.",
            ],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["no", "One app."],
            android: ["no", "One app."],
          },
        },
      ],
    },
    {
      id: "lifecycle",
      name: "Updates, links and sign-in",
      description: "How each one gets new code, opens a link, and proves who you are.",
      features: [
        {
          name: "Updates",
          component: "update-banner",
          support: {
            web: [
              "yes",
              "Always the latest. A banner offers Reload when a new build is deployed. Never force it while someone is typing, and keep drafts.",
            ],
            mac: ["yes", "An updater: Update available, then Downloading, then Restart to update."],
            windows: ["yes", "As macOS."],
            linux: [
              "partial",
              "An AppImage can update itself. .deb and .rpm packages update through the package manager, and the banner should say so.",
            ],
            ios: [
              "yes",
              "Over-the-air updates for JavaScript where the framework allows it. The App Store for native changes.",
            ],
            android: ["yes", "As iOS, through Google Play."],
          },
        },
        {
          name: "Deep links",
          support: {
            web: [
              "yes",
              "Every place has an https URL. An “Open in desktop app” button can hand it to the app's custom scheme.",
            ],
            mac: [
              "yes",
              "A custom URL scheme, with a single instance routing the link to the open window.",
            ],
            windows: ["yes", "As macOS. The scheme is registered on install."],
            linux: ["yes", "As macOS. The scheme is a MimeType in the .desktop file."],
            ios: ["yes", "A custom scheme and universal links."],
            android: ["yes", "As iOS, using App Links."],
          },
        },
        {
          name: "Sign-in and session",
          component: "session-state",
          support: {
            web: ["yes", "Redirect to the identity provider and back to the same URL."],
            mac: [
              "yes",
              "Open the system browser for single sign-on and return by deep link.",
            ],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["yes", "An auth session for sign-in, and Face ID or passcode to unlock a saved session."],
            android: ["yes", "As iOS, with fingerprint or face unlock."],
          },
        },
        {
          name: "Several workspaces",
          component: "workspace-switcher",
          support: {
            web: ["partial", "A switcher menu. Each workspace can also live in its own tab."],
            mac: ["yes", "A column in the rail with a badge per workspace, and ⌘1–9."],
            windows: ["yes", "As macOS, with Ctrl+1–9."],
            linux: ["yes", "As Windows."],
            ios: ["yes", "A switcher sheet. Send push for every signed-in workspace."],
            android: ["yes", "As iOS."],
          },
        },
      ],
    },
    {
      id: "devices",
      name: "Devices and media",
      description: "Mic, camera, screen and files, and the permission each one needs.",
      features: [
        {
          name: "Recording",
          component: "tray-menu",
          support: {
            web: ["partial", "The microphone through getUserMedia, while the tab is open and visible."],
            mac: [
              "yes",
              "A tray control for Start, Pause, Resume and Stop, with the menu-bar title showing the time.",
            ],
            windows: ["yes", "A tray control."],
            linux: ["yes", "A tray control where a tray exists."],
            ios: ["yes", "Needs the microphone permission, and the background audio mode to keep recording."],
            android: ["yes", "Needs the microphone permission, and a foreground service with a notification while recording."],
          },
        },
        {
          name: "Screen sharing",
          support: {
            web: ["yes", "getDisplayMedia. The browser draws its own picker."],
            mac: [
              "yes",
              "Needs the Screen Recording permission in System Settings. Explain it on first use and link to the pane.",
            ],
            windows: ["yes", "No permission needed."],
            linux: ["partial", "A PipeWire portal on Wayland. X11 works directly."],
            ios: ["no", "A phone app can view a shared screen but not start one without a broadcast extension."],
            android: ["partial", "MediaProjection, with a system prompt and a foreground service."],
          },
        },
        {
          name: "Downloads",
          support: {
            web: ["yes", "The browser's downloads."],
            mac: ["yes", "A native save dialog."],
            windows: ["yes", "As macOS."],
            linux: ["yes", "As macOS."],
            ios: ["yes", "The share sheet, then Save to Files."],
            android: ["yes", "The share sheet or the Downloads folder."],
          },
        },
      ],
    },
  ],
} as const;
