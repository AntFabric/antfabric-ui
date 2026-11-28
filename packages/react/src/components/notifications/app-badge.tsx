import type { CSSProperties } from "react";
import { appBadgeSpec, cap, defineVariants, useStrings, type AppMark, type KitStrings, type OS } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { rootProps, type RootProps } from "../../lib/root-props";
import { box, css } from "../../lib/style";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";

/** The web's spec: the app's badge as each OS draws it (a variant per OS: the Dock, the taskbar, a Linux launcher, the browser's tab strip). */
const appBadge = defineVariants(appBadgeSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AppBadgeSlot = Exclude<keyof typeof appBadgeSpec.slots, "app-badge" | "app-badge-label">;

export interface AppBadgeProps extends RootProps<HTMLDivElement> {
  /** The OS whose picture is drawn: the Dock (mac), the taskbar (windows), a Linux launcher or the browser's tab strip. Left out, the platform's own. */
  os?: OS;
  /** The app's name: the tab's title, and what the OS reads the icon as. Its first letter is the icon's mark when no `mark` is given. */
  appName: string;
  /** The app icon's vector mark, drawn at the icon's size in the part's colour. Left out, the first letter of `appName`. */
  mark?: AppMark;
  /** The browser tab beside the app's in the web picture; "" draws none. */
  otherTab?: string;
  /** Unread mentions and DMs — the person's whole total, never one window's. 0 clears the badge. */
  count?: number;
  /** Activity without a mention. Drawn where the OS has a dot; ignored where it only has numbers. */
  dot?: boolean;
  /** Notifications are paused: counts still show, the activity dot is dropped, and the badges we draw ourselves turn grey. */
  mutedAll?: boolean;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<AppBadgeSlot, string>>;
  /** This badge's built-in text (what the icon is read as, the tab's title) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["app-badge"]>;
  style?: CSSProperties;
}

const SEGOE = "\"Segoe UI Variable Text\", \"Segoe UI\", sans-serif";
const CHROME = "system-ui, \"Segoe UI\", Roboto, sans-serif";

/** The share of the icon box the mark fills: the desktop app's icon's. */
const MARK_FILL = 0.92;
/** The app's mark at a size, in its part's colour; the first letter of the app's name when it has none. */
function Mark({ mark, name, size, className }: { mark?: AppMark; name: string; size: number; className?: string }) {
  if (!mark) {
    return (
      <span data-slot="app-badge-mark" aria-hidden="true" className={className} style={{ fontSize: Math.round(size * MARK_FILL), lineHeight: 1, fontWeight: t.font.weight.bold, color: t.color.background.brand.default }}>
        {Array.from(name)[0] ?? ""}
      </span>
    );
  }
  return (
    <svg data-slot="app-badge-mark" width={size} height={size} viewBox={mark.viewBox} fill={t.color.background.brand.default} aria-hidden="true" className={className}>
      {mark.paths.map((p) => (
        <path key={p.d.slice(0, 12)} d={p.d} fillRule={p.evenOdd ? "evenodd" : undefined} clipRule={p.evenOdd ? "evenodd" : undefined} />
      ))}
    </svg>
  );
}
/** Centres what sits over the icon (the badge). Not a part. */
const center: CSSProperties = { alignItems: "center", justifyContent: "center" };
const dock: CSSProperties = { backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)" };
/** The running dot sits at the middle of the icon. */
const runDot: CSSProperties = { left: "calc(50% - 2px)" };

export function AppBadge({ os: osProp, appName, mark, otherTab = "", count: n = 0, dot = false, mutedAll = false, className, classNames, strings, style, ...rest }: AppBadgeProps) {
  const { os: platformOs } = usePlatform();
  const os = osProp ?? platformOs;
  const s = useStrings("app-badge", strings);
  const c = mergeSlots(appBadge({ os, mutedAll }), classNames, "app-badge");
  // A dot is activity; pausing drops it, but never the count.
  const shown = n > 0 || (dot && !mutedAll);
  const what = n > 0 ? s("unread", { count: n }) : dot && !mutedAll ? s("newActivity") : s("noUnread");
  const icon = (size: number) => (
    <span data-slot="app-badge-app-icon" className={c.appIcon}>
      <Mark mark={mark} name={appName} size={Math.round(size * MARK_FILL)} className={c.mark} />
    </span>
  );
  const tabIcon = (name: string, className?: string) => (
    <PartClasses.Provider value={{ icon: { slot: "app-badge-tab-icon", className: c.tabIcon } }}>
      <Icon name={name} className={className} />
    </PartClasses.Provider>
  );
  return (
    <div role="img" aria-label={mutedAll ? s("paused", { what }) : what} data-slot="app-badge" {...rootProps(rest)} className={cn(c.root, className)} style={style}>
      {os === "mac" && (
        <div data-slot="app-badge-container" className={c.container} style={dock}>
          <div style={css(box, center)}>
            {icon(56)}
            {shown && (
              <span data-slot="app-badge-badge" className={c.badge}>
                <span data-slot="app-badge-digits" className={c.digits}>
                  {n > 0 ? cap(n) : "•"}
                </span>
              </span>
            )}
          </div>
          <span data-slot="app-badge-run-dot" className={c.runDot} style={runDot} />
        </div>
      )}
      {os === "windows" && (
        <div data-slot="app-badge-container" className={c.container} style={{ fontFamily: SEGOE }}>
          <span data-slot="app-badge-glyph-button" className={c.glyphButton}>
            <Icon name="layout-grid" size={20} />
          </span>
          <span data-slot="app-badge-task-button" className={c.taskButton}>
            <span style={css(box, center)}>
              {icon(24)}
              {shown && (
                <span data-slot="app-badge-badge" className={c.badge} style={n === 0 ? { minWidth: t.osBadge.winDot, height: t.osBadge.winDot, paddingInline: 0 } : undefined}>
                  {n > 0 && (
                    <span data-slot="app-badge-digits" className={c.digits}>
                      {cap(n, 9)}
                    </span>
                  )}
                </span>
              )}
            </span>
            <span data-slot="app-badge-task-bar" className={c.taskBar} />
          </span>
          <span data-slot="app-badge-glyph-button" className={c.glyphButton}>
            <Icon name="folder" size={20} />
          </span>
        </div>
      )}
      {os === "linux" && (
        <div data-slot="app-badge-container" className={c.container} style={dock}>
          <div style={css(box, center)}>
            {icon(48)}
            {n > 0 && (
              <span data-slot="app-badge-badge" className={c.badge}>
                <span data-slot="app-badge-digits" className={c.digits}>
                  {cap(n)}
                </span>
              </span>
            )}
          </div>
          <span data-slot="app-badge-run-dot" className={c.runDot} style={runDot} />
        </div>
      )}
      {os === "browser" && (
        <div data-slot="app-badge-container" className={c.container} style={{ fontFamily: CHROME }}>
          {otherTab && (
            <div data-slot="app-badge-active-tab" className={c.activeTab}>
              {tabIcon("globe")}
              <span data-slot="app-badge-tab-title" className={c.tabTitle}>
                {otherTab}
              </span>
              {tabIcon("x", "size-3.5")}
            </div>
          )}
          <div data-slot="app-badge-tab" className={c.tab}>
            <span style={box}>
              <span data-slot="app-badge-favicon" className={c.favicon}>
                <Mark mark={mark} name={appName} size={16} className={c.mark} />
              </span>
              {shown && <span data-slot="app-badge-badge" className={c.badge} />}
            </span>
            <span data-slot="app-badge-tab-title" className={c.tabTitle}>
              {n > 0 ? s("tabTitle", { count: cap(n), app: appName }) : appName}
            </span>
            {tabIcon("x", "size-3.5")}
          </div>
        </div>
      )}
    </div>
  );
}
