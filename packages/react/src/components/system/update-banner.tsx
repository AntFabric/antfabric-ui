import { useEffect, useId, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { usePlatform } from "../../platform";
import { ART_UPDATE, defineVariants, updateBannerSpec, useDirection, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { useFocusHandoff } from "../../lib/focus";
import { announce } from "../../lib/announce";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { mergeSlots } from "../../lib/slots";
import { box, css, rtl } from "../../lib/style";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";

const updateBanner = defineVariants(updateBannerSpec, { merge: cn });

export type UpdateBannerStage = "available" | "downloading" | "installing" | "ready" | "failed" | "checking" | "latest" | "store-required";

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type UpdateBannerSlot = Exclude<keyof typeof updateBannerSpec.slots, "update-banner">;

export interface UpdateBannerProps extends Omit<ComponentProps<"div">, "children"> {
  /** Desktop: available → downloading → installing → ready (or failed). The web only knows available and failed. */
  stage?: UpdateBannerStage;
  version: string;
  /** Download percent; -1 when the server sent no length. */
  progress?: number;
  /** The updater's own sentence, verbatim. Default: the `errorDefault` string. */
  error?: string;
  /** Desktop: the notice is the card. Left (false) is the nav rail collapsed to 64 px, so the notice is an icon with a dot. */
  expanded?: boolean;
  /** Reports the request Install or Retry makes (downloading). The banner waits for the app to pass the new `stage`; it never moves it. */
  onStageChange?: (stage: UpdateBannerStage) => void;
  /** Install the waiting release, or retry a failed one. The card waits until the app answers with `stage` or `error`, or the promise settles. */
  onApply?: () => void | Promise<unknown>;
  /** Restart (desktop) or reload (web) onto the new version. */
  onRestart?: () => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<UpdateBannerSlot, string>>;
  /** This notice's built-in text (the stage words, the progress, the button names, the reload line) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["update-banner"]>;
  style?: CSSProperties;
}

type Slots = ReturnType<typeof slotsOf>;
const slotsOf = (stage: UpdateBannerStage, classNames: UpdateBannerProps["classNames"]) => mergeSlots(updateBanner({ stage }), classNames, "update-banner");

/**
 * A window with an arrow badge: the desktop's update glyph. Its geometry is `ART_UPDATE` (drawing, not a role: the classes do not say it) and its colours are
 * the kit's tokens.
 */
function Art() {
  const { window: win, bar, badge } = ART_UPDATE;
  const line = { height: bar.h, borderRadius: bar.radius };
  const dir = useDirection();
  return (
    <div aria-hidden style={{ ...box, width: ART_UPDATE.size, height: ART_UPDATE.size, flexShrink: 0 }}>
      <div
        style={css(
          rtl(
            css(box, {
              position: "absolute",
              left: win.left,
              top: win.top,
              width: win.w,
              height: win.h,
              gap: win.gap,
              paddingTop: win.padTop,
              paddingLeft: win.padLeft,
              borderRadius: win.radius,
            }),
            dir,
          ),
          { background: t.color.background.card, borderWidth: t.border.width.hairline, borderStyle: "solid", borderColor: t.color.border.muted, boxShadow: t.elevation.shadow.hairline },
        )}
      >
        <div style={css(line, { width: bar.long, background: t.color.text.faint })} />
        <div style={css(line, { width: bar.short, background: t.color.border.muted })} />
      </div>
      <div
        style={css(
          rtl(
            css(box, {
              position: "absolute",
              left: badge.left,
              top: badge.top,
              width: badge.size,
              height: badge.size,
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "content-box",
              borderRadius: "50%",
            }),
            dir,
          ),
          { background: t.color.text.faint, borderWidth: t.border.width.thick, borderStyle: "solid", borderColor: t.color.background.raised, color: t.color.background.raised },
        )}
      >
        <Icon name="arrow-up" size={badge.arrow} style={{ strokeWidth: badge.stroke }} />
      </div>
    </div>
  );
}

function Card({
  stage,
  pending,
  version,
  progress,
  error,
  c,
  strings,
  onPress,
}: {
  stage: UpdateBannerStage;
  pending: boolean;
  version: string;
  progress: number;
  error: string;
  c: Slots;
  strings?: Partial<KitStrings["update-banner"]>;
  onPress: () => void;
}) {
  const s = useStrings("update-banner", strings);
  const busy = stage === "downloading" || stage === "installing";
  const ids = useId();
  const title = stage === "downloading" ? s("downloading") : stage === "installing" ? s("installing") : stage === "ready" ? s("ready") : stage === "failed" ? s("failed") : s("available");
  const detail = stage === "downloading" ? (progress >= 0 ? s("downloadingPercent", { percent: progress }) : s("downloadingUnknown")) : stage === "failed" ? error : s("versionTag", { version });
  const action = stage === "available" ? s("installLabel", { version }) : stage === "ready" ? s("restartLabel", { version }) : s("retryLabel");
  // Install (or Retry) becomes the busy card when the updater starts: focus, fallen to the page, follows onto it.
  const working = useFocusHandoff<HTMLDivElement>(busy);
  const children: ReactNode = (
    <>
      <Art />
      <div data-slot="update-banner-card-text" className={c.cardText}>
        <span id={`${ids}-title`} data-slot="update-banner-card-title" className={c.cardTitle}>
          {title}
        </span>
        {/* Truncated for sight only: the whole sentence is in the DOM and the tooltip. */}
        <span id={`${ids}-detail`} data-slot="update-banner-card-detail" title={detail} className={c.cardDetail}>
          {detail}
        </span>
      </div>
      <PartClasses.Provider value={{ icon: { slot: "update-banner-card-icon", className: c.cardIcon }, spinner: { slot: "update-banner-card-icon", className: c.cardIcon } }}>
        {pending ? <Spinner decorative /> : <Icon name={stage === "ready" ? "arrow-right" : stage === "failed" ? "refresh-cw" : "download"} />}
      </PartClasses.Provider>
    </>
  );
  // Not clickable while the updater is working: it says what is happening, and when.
  if (busy) {
    return (
      <div ref={working} tabIndex={-1} aria-busy data-slot="update-banner-card" className={c.card}>
        {children}
      </div>
    );
  }
  return (
    <div data-slot="update-banner-card-holder" className={c.cardHolder}>
      <button
        type="button"
        data-af-press
        // Named by what it shows (WCAG 2.5.3: a voice user says the words they see); what a press does is its description and tooltip.
        aria-labelledby={`${ids}-title ${ids}-detail`}
        title={action}
        aria-busy={pending || undefined}
        aria-disabled={pending || undefined}
        onClick={() => !pending && onPress()}
        data-slot="update-banner-card"
        className={c.card}
      >
        {children}
      </button>
    </div>
  );
}

function RailIcon({ stage, pending, c, strings, onPress }: { stage: UpdateBannerStage; pending: boolean; c: Slots; strings?: Partial<KitStrings["update-banner"]>; onPress: () => void }) {
  const s = useStrings("update-banner", strings);
  const busy = stage === "downloading" || stage === "installing";
  const dot = stage === "available" || stage === "ready" || stage === "failed";
  const title = stage === "downloading" ? s("downloading") : stage === "installing" ? s("installing") : stage === "ready" ? s("ready") : stage === "failed" ? s("failed") : s("available");
  // Busy, the icon stays in the tab order (aria-disabled, not disabled), so a keyboard press on it keeps its place.
  return (
    <button
      type="button"
      data-af-press
      aria-label={title}
      title={title}
      aria-busy={pending || busy || undefined}
      aria-disabled={pending || busy || undefined}
      onClick={() => !pending && !busy && onPress()}
      data-slot="update-banner-rail-icon"
      className={c.railIcon}
    >
      <PartClasses.Provider value={{ icon: { slot: "update-banner-rail-glyph", className: c.railGlyph }, spinner: { slot: "update-banner-rail-glyph", className: c.railGlyph } }}>
        {pending ? <Spinner decorative /> : <Icon name={stage === "ready" ? "arrow-right" : stage === "failed" ? "refresh-cw" : "download"} />}
      </PartClasses.Provider>
      {/* A dot, never a number: there is only ever one release waiting. */}
      {dot && <span aria-hidden data-slot="update-banner-rail-dot" className={c.railDot} />}
    </button>
  );
}

/** The stages that draw anything: the web and the desktop's card say a word for each. */
const SHOWN: readonly UpdateBannerStage[] = ["available", "downloading", "installing", "ready", "failed"];

/**
 * What the app says about a new release. The web: an inverse pill with a sentence and Reload. The desktop: a card (a window glyph with an arrow badge, a
 * title and a detail) that collapses to an icon with a dot on the rail. Install and Retry report the request and wait for the app to pass the new `stage`.
 * `updateBannerSpec` draws it, composed with the kit's Button.
 *
 *   <UpdateBanner stage="available" version="4.12.0" onApply={…} />
 */
export function UpdateBanner({
  stage: current = "available",
  version,
  progress = -1,
  error,
  expanded = true,
  onStageChange,
  onApply,
  onRestart,
  classNames,
  className,
  strings,
  style,
  ...props
}: UpdateBannerProps) {
  const s = useStrings("update-banner", strings);
  const { platform } = usePlatform();
  const c = slotsOf(current, classNames);
  // Install and Retry report the request and wait: the stage is the updater's, and moves only when the app passes it (or an `error`), or
  // when the promise a handler returns settles.
  const { pending, run } = usePending([current, error, progress]);
  const shown = SHOWN.includes(current);
  const press = () => {
    if (current === "ready") return onRestart?.();
    if (current !== "available" && current !== "failed") return;
    run(
      onStageChange || onApply
        ? () => {
            onStageChange?.("downloading");
            return onApply?.();
          }
        : undefined,
    );
  };
  // The web's line is said through the page's announcer when it appears or fails.
  const webLine = platform === "web" && shown ? (current === "failed" ? s("reloadFailed") : s("reloadAvailable")) : "";
  useEffect(() => {
    if (webLine) announce(webLine, current === "failed" ? "assertive" : "polite");
  }, [webLine]); // eslint-disable-line react-hooks/exhaustive-deps
  // The desktop's stage is spoken through the page's announcer when it appears and as it changes, and a failure carries its reason: a status
  // mounted holding its text is not read, and a button's own name would hide the sentence around it. Said here, not by the card or the rail
  // icon, so folding or unfolding the rail (one replaces the other) says nothing again. Progress is not read out percent by percent.
  const stageTitle = current === "downloading" ? s("downloading") : current === "installing" ? s("installing") : current === "ready" ? s("ready") : current === "failed" ? s("failed") : s("available");
  const deskLine = platform !== "web" && shown ? (current === "failed" ? `${stageTitle}. ${error || s("errorDefault")}` : stageTitle) : "";
  useEffect(() => {
    if (deskLine) announce(deskLine, current === "failed" ? "assertive" : "polite");
  }, [current, platform]); // eslint-disable-line react-hooks/exhaustive-deps
  if (platform === "web") {
    return (
      <div data-slot="update-banner" {...props} className={cn(c.root, className)} style={style}>
        {shown && (
          <div data-slot="update-banner-banner" className={c.banner}>
            <PartClasses.Provider value={{ icon: { slot: "update-banner-banner-icon", className: c.bannerIcon } }}>
              <Icon name={current === "failed" ? "circle-alert" : "sparkles"} />
            </PartClasses.Provider>
            <span data-slot="update-banner-banner-text" className={c.bannerText}>
              {current === "failed" ? s("reloadFailed") : s("reloadAvailable")}
            </span>
            <Button size="sm" variant="secondary" onClick={() => onRestart?.()}><Icon name="rotate-cw" />{s("reload")}</Button>
          </div>
        )}
      </div>
    );
  }
  return (
    <div data-slot="update-banner" {...props} className={cn(c.root, "w-56", className)} style={style}>
      {shown && expanded && <Card stage={current} pending={pending} version={version} progress={progress} error={error || s("errorDefault")} c={c} strings={strings} onPress={press} />}
      {shown && !expanded && <RailIcon stage={current} pending={pending} c={c} strings={strings} onPress={press} />}
    </div>
  );
}
