import { useEffect, useRef, useState } from "react";
import { Image, Linking, Pressable, Text, View, type ImageStyle, type ViewStyle } from "react-native";
import { attachmentCardPhone, attachmentCardSpec, attachmentGlyph, defineVariants, useControllable, usePending, useStrings, type Attachment, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { announce } from "../../lib/a11y";
import { rootProps, partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { mergeSlots } from "../../lib/slots";
import { nativeClasses, splitType } from "../../lib/utils";
import { Button } from "../actions/button";

export type AttachmentCardKind = NonNullable<Attachment["kind"]>;
export type AttachmentCardFileType = NonNullable<Attachment["fileType"]>;
export type AttachmentCardStatus = NonNullable<Attachment["status"]>;

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and what only the phone says. */
const attachmentCard = defineVariants(attachmentCardSpec, { merge: nativeClasses });
const phone = defineVariants(attachmentCardPhone, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AttachmentCardSlot = Exclude<keyof typeof attachmentCardSpec.slots, "attachment-card">;

export interface AttachmentCardProps extends RootProps {
  kind?: AttachmentCardKind;
  /** File name as uploaded. Also the accessible name's subject. */
  name?: string;
  /** The family: picks the glyph and its tint. */
  fileType?: AttachmentCardFileType;
  /** The short type (PDF, DOCX) in the meta line. Empty reads strings `badge`. */
  badge?: string;
  /** Accepted for the web's sake: the phone's badge always draws the family's icon (`attachmentGlyph[fileType]`), whatever this says. */
  badgeIcon?: boolean;
  /** Human type name ("PDF document"). The phone does not draw it. */
  typeLabel?: string;
  /** Formatted size. Empty while the metadata is still loading. */
  size?: string;
  /** uploading shows progress; paused is a stalled upload that resumes on its own; failed shows the error, and Retry when the card has a handler (`onRetry` or `onStatusChange`). */
  status?: AttachmentCardStatus;
  /** Upload percent, 0–100. */
  progress?: number;
  /** Shown when status is failed. Empty reads strings `error`. The staged chip (`compact`) shows it in place of "Didn't upload", and says that when it is empty. */
  error?: string;
  /** Image thumbnail, or the link preview's image. */
  src?: string;
  /** A ready file's picture (a PDF's first page, a video's poster): the card draws it in the image card's frame, with the glyph on its corner and the name and meta under it. A video's adds a play disc and `duration`. Empty, or a picture that will not load, draws the file card. React Native's `Image` does not draw SVG. */
  thumbnail?: string;
  /** Link preview title (og:title). */
  title?: string;
  /** Link preview site, shown above the title. */
  domain?: string;
  /** Link preview description, two lines at most. */
  description?: string;
  url?: string;
  /** Voice note length, or a video's on its poster. */
  duration?: string;
  /** Bar heights in points (4–28). Drawn, never announced. */
  waveform?: number[];
  /** How many waveform bars have played; those are coral. */
  played?: number;
  /** The voice note is playing. Play and Pause report it through `onPlayingChange`; the app starts and stops the audio. */
  playing?: boolean;
  /** The staged chip in the composer tray. */
  compact?: boolean;
  /** Link preview only: the sender can remove the preview and keep the link. */
  removable?: boolean;
  /** MediaViewer for images, video and previewable files; Share or Save to device for the rest. A link's card reports its press here too. */
  onOpen?: () => void;
  /** Reports the request Retry makes (uploading). The card waits for the app to pass the new `status`; it never moves it. Given (or `onRetry`), a failed card draws Retry. */
  onStatusChange?: (status: AttachmentCardStatus) => void;
  /** Retry was tapped on a failed upload: the app starts it again. Retry spins until the app answers with `status`, `error` or `progress`, or the promise settles. Retry is drawn only when this or `onStatusChange` is given: with neither, a failed card shows its error and no Retry. */
  onRetry?: () => void | Promise<unknown>;
  /** Called with `playing` as Play or Pause leaves it: the app starts or stops the voice note. */
  onPlayingChange?: (playing: boolean) => void;
  /** Cancels an upload in progress, removes a staged file, or removes a link's preview. */
  onCancel?: () => void;
  /** Classes over the card's root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind): `attachment-card-image` sizes the picture. */
  classNames?: Partial<Record<AttachmentCardSlot, string>>;
  /** This card's built-in text (its accessible names, "Uploading…", "Paused", the error) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["attachment-card"]>;
  style?: ViewStyle;
}

/** What every piece of the card is drawn with: the card's `strings` and `classNames`, so a part reaches `classNames` wherever it is drawn. */
type Shared = Pick<AttachmentCardProps, "strings"> & { extra?: AttachmentCardProps["classNames"] };

/** The schemes a link card opens itself: the web and mail. Anything else is the app's to open from `onOpen`, or not at all. */
const OPENABLE = /^(?:https?|mailto):/i;

const CHIP_FACE_RADIUS: ImageStyle = { borderRadius: 8 };

/** What a `Text` takes of a web part's classes: not the one-line clamps (its `numberOfLines`) or the row a name's two halves are laid in. */
const phoneText = (classes: string) => classes.split(" ").filter((c) => !/^(?:truncate|whitespace-|line-clamp-|flex-row|items-center)/.test(c)).join(" ");
/** An image or a flex item on the phone: a view's flex-shrink is 0 already, and the picture's fit is its `resizeMode`. */
const phoneBox = (classes: string) => classes.split(" ").filter((c) => c !== "shrink-0" && c !== "object-cover").join(" ");
/** The press that has a ring in its own style on the phone (`boxShadow`), not a class the phone cannot draw; and a `<button>`'s inherited type (a Pressable has none). */
const INHERITED = new Set(["[font-family:inherit]", "text-[length:inherit]", "[font-weight:inherit]", "text-inherit"]);
const phonePress = (classes: string) => classes.split(" ").filter((c) => !c.startsWith("focus-visible:inset-ring") && !INHERITED.has(c)).join(" ");

function FileBadge({ fileType, compact = false, extra }: Shared & { fileType: AttachmentCardFileType; compact?: boolean }) {
  const c = mergeSlots(attachmentCard({ fileType, compact }), extra, "attachment-card");
  const bg = mergeSlots(phone(), undefined, "attachment-card");
  const view = splitType(phoneBox(nativeClasses(c.badge, bg.badge)));
  return (
    <View
      testID="attachment-card.badge"
      {...slotProps("attachment-card-badge")}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={view.view}
      style={compact ? CHIP_FACE_RADIUS : undefined}
    >
      <PartClasses.Provider value={{ icon: { slot: "attachment-card-badge-icon", className: c.badgeIcon, colorClassName: view.text, testID: "attachment-card.badgeIcon" } }}>
        <Icon name={attachmentGlyph[fileType]} />
      </PartClasses.Provider>
    </View>
  );
}

function Track({ name, progress, status, part, strings, extra }: Shared & { name: string; progress: number; status: AttachmentCardStatus; part: "track" | "image-track" }) {
  const str = useStrings("attachment-card", strings);
  const c = mergeSlots(attachmentCard({ status }), extra, "attachment-card");
  return (
    <View
      testID={part === "track" ? "attachment-card.track" : "attachment-card.imageTrack"}
      {...slotProps(`attachment-card-${part}`)}
      accessibilityRole="progressbar"
      accessibilityLabel={str("uploadingLabel", { name })}
      accessibilityValue={{ min: 0, max: 100, now: progress }}
      className={phoneBox(part === "track" ? c.track : c.imageTrack)}
    >
      <View testID="attachment-card.fill" {...slotProps("attachment-card-fill")} className={c.fill} style={{ width: `${progress}%` }} />
    </View>
  );
}

/** One line that gives way in the middle, so the extension survives. */
function FileName({ name, extra }: Shared & { name: string }) {
  const c = mergeSlots(attachmentCard(), extra, "attachment-card");
  return (
    <Text testID="attachment-card.fileName" {...slotProps("attachment-card-file-name")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} ellipsizeMode="middle" className={phoneText(c.fileName)}>
      {name}
    </Text>
  );
}

type Card = Required<Omit<AttachmentCardProps, "ref" | "testID" | "nativeID" | "accessibilityLabel" | "accessibilityHint" | "className" | "style" | "strings" | "classNames" | "onOpen" | "onRetry" | "onStatusChange" | "onCancel" | "playing" | "onPlayingChange">> &
  Shared & {
    open: () => void;
    retry: () => void;
    /** The card has a handler for Retry (`onRetry` or `onStatusChange`): a failed card draws it. */
    canRetry: boolean;
    /** The `error` the app passed, as it passed it (`error` above falls back to the strings'): the staged chip draws it in place of "Didn't upload". */
    reason: string;
    /** Retry was tapped and the app has not answered yet. */
    retrying: boolean;
    cancel: () => void;
  };

function Meta({ p, compact }: { p: Card; compact: boolean }) {
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const moving = p.status === "uploading" || p.status === "paused";
  const ready = compact ? p.size : [p.size, p.badge].filter(Boolean).join(" · ");
  return (
    <View {...slotProps("attachment-card-text")} className={c.text}>
      <FileName name={p.name} {...shared} />
      {p.status === "ready" ? (
        <Text testID="attachment-card.meta" {...slotProps("attachment-card-meta")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={phoneText(c.meta)}>
          {ready}
        </Text>
      ) : null}
      {p.status === "uploading" ? (
        <Text testID="attachment-card.meta" {...slotProps("attachment-card-meta")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={phoneText(c.meta)}>
          {compact ? str("ofSize", { percent: pct, size: p.size }) : str("uploading", { percent: pct, size: p.size })}
        </Text>
      ) : null}
      {p.status === "paused" ? (
        <Text testID="attachment-card.paused" {...slotProps("attachment-card-paused")} maxFontSizeMultiplier={fontScale.content} className={phoneText(c.paused)}>
          {compact ? str("pausedShort", { percent: pct }) : str("paused", { percent: pct })}
        </Text>
      ) : null}
      {p.status === "failed" ? (
        <Text
          testID="attachment-card.failed"
          {...slotProps("attachment-card-failed")}
          maxFontSizeMultiplier={fontScale.content}
          numberOfLines={compact ? 2 : undefined}
          // The chip's line is clamped: the app's own reason, when it gave one, is its label whole, so a screen reader hears all of it.
          accessibilityLabel={compact && p.reason ? p.reason : undefined}
          className={phoneText(c.failed)}
        >
          {compact ? p.reason || str("didntUpload") : p.error}
        </Text>
      ) : null}
      {moving ? <Track name={p.name} progress={pct} status={p.status} part="track" {...shared} /> : null}
    </View>
  );
}

function FileCard(p: Card) {
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const press = usePress({ disabled: p.status !== "ready" });
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The stop's name carries the state, since the meta line and the bar inside it are not read separately: the percent while it uploads,
  // that it is paused, and the reason when it failed.
  const label =
    p.status === "uploading" ? str("statusUploading", { name: p.name, percent: pct }) : p.status === "paused" ? str("statusPaused", { name: p.name, percent: pct }) : p.status === "failed" ? str("statusFailed", { name: p.name, error: p.error }) : str("fileOpenPhone", { name: p.name, size: p.size, badge: p.badge });
  return (
    <View testID="attachment-card.fileCard" {...slotProps("attachment-card-file-card")} className={splitType(c.fileCard).view}>
      <Pressable
        testID="attachment-card.fileOpen"
        {...slotProps("attachment-card-file-open")}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={p.status === "uploading" || p.status === "paused" ? { min: 0, max: 100, now: pct } : undefined}
        accessibilityState={{ disabled: press.disabled }}
        disabled={press.disabled}
        onPress={p.open}
        {...press.handlers}
        className={phonePress(c.fileOpen)}
        data-af-force={force}
      >
        <FileBadge fileType={p.fileType} {...shared} />
        <Meta p={p} compact={false} />
      </Pressable>
      {p.status === "uploading" || p.status === "paused" ? (
        <Button size="icon-sm" variant="ghost" accessibilityLabel={str("cancelUpload", { name: p.name })} onPress={p.cancel}>
          <Icon name="x" />
        </Button>
      ) : null}
      {p.status === "failed" && p.canRetry ? (
        <Button variant="secondary" size="sm" loading={p.retrying} onPress={p.retry}>
          <Icon name="rotate-ccw" />
          {str("retry")}
        </Button>
      ) : null}
    </View>
  );
}

function ImageCard(p: Card & { onBroken: () => void }) {
  const { t } = useTheme();
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const press = usePress({ disabled: p.status !== "ready" });
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const title = splitType(c.failedTitle);
  const overlay = splitType(c.failedOverlay);
  // The scrim lets touches through with the `pointerEvents` prop, not a class.
  const scrim = c.scrim.split(" ").filter((x) => x !== "pointer-events-none").join(" ");
  return (
    <View testID="attachment-card.imageCard" {...slotProps("attachment-card-image-card")} className={c.imageCard}>
      <Pressable
        {...slotProps("attachment-card-image-open")}
        accessibilityRole="imagebutton"
        accessibilityLabel={str("photo", { name: p.name, size: p.size })}
        accessibilityState={{ disabled: press.disabled }}
        disabled={press.disabled}
        onPress={p.open}
        {...press.handlers}
        className={phonePress(splitType(c.imageOpen).view)}
        data-af-force={force}
        style={press.focused ? { boxShadow: `inset 0 0 0 3px ${t.color.border.focus}` } : undefined}
      >
        <Image {...slotProps("attachment-card-image")} source={{ uri: p.src }} accessibilityIgnoresInvertColors resizeMode="cover" onError={p.onBroken} className={phoneBox(c.image)} />
      </Pressable>
      {p.status === "uploading" || p.status === "paused" ? (
        <View testID="attachment-card.scrim" {...slotProps("attachment-card-scrim")} pointerEvents="none" className={scrim}>
          <Track name={p.name} progress={pct} status={p.status} part="image-track" {...shared} />
        </View>
      ) : null}
      {p.status === "failed" ? (
        <View testID="attachment-card.failedOverlay" {...slotProps("attachment-card-failed-overlay")} className={overlay.view}>
          <PartClasses.Provider value={{ icon: { slot: "attachment-card-failed-icon", className: c.failedIcon, colorClassName: c.failedIcon, testID: "attachment-card.failedIcon" } }}>
            <Icon name="circle-alert" />
          </PartClasses.Provider>
          <Text testID="attachment-card.failedTitle" {...slotProps("attachment-card-failed-title")} maxFontSizeMultiplier={fontScale.content} numberOfLines={2} className={nativeClasses(phoneText(c.failedTitle), overlay.text)}>
            {str.parts("failedUpload", { name: p.name })}
          </Text>
          {p.canRetry ? (
            <Button variant="secondary" size="sm" loading={p.retrying} onPress={p.retry}>
              <Icon name="rotate-ccw" />
              {str("retry")}
            </Button>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/**
 * A ready file with a picture of itself (a PDF's first page, a video's poster): the image card's frame, its press and its picture, the file's glyph on
 * the picture's corner, and the name and meta under it. A video's poster also has a play disc in the middle and its length on the corner, and its
 * press is named for playing it.
 */
function ThumbnailCard(p: Card & { onBroken: () => void }) {
  const { t } = useTheme();
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const press = usePress();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const video = p.fileType === "video";
  const play = str("playName", { name: p.name });
  const label = !video ? str("fileOpenPhone", { name: p.name, size: p.size, badge: p.badge }) : p.duration ? str("withDetail", { label: play, detail: p.duration }) : play;
  // The scrim lets touches through with the `pointerEvents` prop, not a class.
  const scrim = c.posterScrim.split(" ").filter((x) => x !== "pointer-events-none").join(" ");
  const disc = splitType(c.posterPlay);
  return (
    <View testID="attachment-card.imageCard" {...slotProps("attachment-card-image-card")} className={c.imageCard}>
      <Pressable
        testID="attachment-card.thumbnailOpen"
        {...slotProps("attachment-card-image-open")}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={p.open}
        {...press.handlers}
        className={phonePress(splitType(c.imageOpen).view)}
        data-af-force={force}
        style={press.focused ? { boxShadow: `inset 0 0 0 3px ${t.color.border.focus}` } : undefined}
      >
        <View testID="attachment-card.thumbnail" {...slotProps("attachment-card-thumbnail")} className={phoneBox(c.thumbnail)}>
          <Image {...slotProps("attachment-card-image")} source={{ uri: p.thumbnail }} accessibilityIgnoresInvertColors resizeMode="cover" onError={p.onBroken} className={phoneBox(c.image)} />
          {video ? (
            <View testID="attachment-card.posterScrim" {...slotProps("attachment-card-poster-scrim")} pointerEvents="none" className={scrim}>
              <View testID="attachment-card.posterPlay" {...slotProps("attachment-card-poster-play")} className={disc.view}>
                <PartClasses.Provider value={{ icon: { slot: "attachment-card-poster-play-icon", className: c.posterPlayIcon, colorClassName: disc.text, testID: "attachment-card.posterPlayIcon" } }}>
                  <Icon name="play" />
                </PartClasses.Provider>
              </View>
            </View>
          ) : null}
          {video && p.duration ? (
            <Text testID="attachment-card.posterDuration" {...slotProps("attachment-card-poster-duration")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={phoneText(c.posterDuration)}>
              {p.duration}
            </Text>
          ) : null}
          <View testID="attachment-card.thumbnailBadge" {...slotProps("attachment-card-thumbnail-badge")} className={c.thumbnailBadge}>
            <FileBadge fileType={p.fileType} {...shared} />
          </View>
        </View>
        <View testID="attachment-card.thumbnailCaption" {...slotProps("attachment-card-thumbnail-caption")} className={splitType(c.thumbnailCaption).view}>
          <FileName name={p.name} {...shared} />
          <Text testID="attachment-card.meta" {...slotProps("attachment-card-meta")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={phoneText(c.meta)}>
            {[p.size, p.badge].filter(Boolean).join(" · ")}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

function LinkCard(p: Card) {
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const press = usePress();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  // The quote edge is on the leading side (`ps-3`, `border-s-3`: the right one in a right-to-left layout). The phone's has no padding on its far side.
  const card = c.linkCard.split(" ").filter((x) => x !== "pe-5").join(" ");
  return (
    <View testID="attachment-card.linkCard" {...slotProps("attachment-card-link-card")} className={card}>
      <Pressable
        testID="attachment-card.linkOpen"
        {...slotProps("attachment-card-link-open")}
        accessibilityRole="link"
        accessibilityLabel={str("link", { title: p.title, domain: p.domain })}
        onPress={() => {
          // The app hears the press; the card opens only a web or mail link itself, never another scheme a message carried.
          p.open();
          if (OPENABLE.test(p.url)) void Linking.openURL(p.url).catch(() => {});
        }}
        {...press.handlers}
        className={phonePress(c.linkOpen)}
        data-af-force={force}
      >
        <View {...slotProps("attachment-card-link-body")} className={c.linkBody}>
          <View testID="attachment-card.linkSite" {...slotProps("attachment-card-link-site")} className={splitType(c.linkSite).view}>
            <PartClasses.Provider value={{ icon: { slot: "attachment-card-link-icon", className: c.linkIcon, colorClassName: splitType(c.linkSite).text, testID: "attachment-card.linkIcon" } }}>
              <Icon name="globe" />
            </PartClasses.Provider>
            <Text testID="attachment-card.linkDomain" {...slotProps("attachment-card-link-domain")} maxFontSizeMultiplier={fontScale.content} numberOfLines={1} className={phoneText(c.linkDomain)}>
              {p.domain}
            </Text>
          </View>
          <Text testID="attachment-card.linkTitle" {...slotProps("attachment-card-link-title")} maxFontSizeMultiplier={fontScale.content} numberOfLines={2} className={phoneText(c.linkTitle)}>
            {p.title}
          </Text>
          {p.description ? (
            <Text testID="attachment-card.linkDesc" {...slotProps("attachment-card-link-desc")} maxFontSizeMultiplier={fontScale.content} numberOfLines={2} className={phoneText(c.linkDesc)}>
              {p.description}
            </Text>
          ) : null}
        </View>
        {p.src ? <Image testID="attachment-card.linkThumb" {...slotProps("attachment-card-link-thumb")} source={{ uri: p.src }} accessibilityIgnoresInvertColors resizeMode="cover" className={phoneBox(c.linkThumb)} /> : null}
      </Pressable>
      {p.removable ? (
        <Button size="icon-sm" variant="ghost" accessibilityLabel={str("removePreview")} onPress={p.cancel}>
          <Icon name="x" />
        </Button>
      ) : null}
    </View>
  );
}

function VoiceCard(p: Card & { playing: boolean; onPlaying: (on: boolean) => void }) {
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  // A bar that has played is the brand's (the phone has no `data-[played=true]:`).
  const bar = mergeSlots(phone({ played: false }), undefined, "attachment-card");
  const barOn = mergeSlots(phone({ played: true }), undefined, "attachment-card");
  return (
    <View testID="attachment-card.voiceCard" {...slotProps("attachment-card-voice-card")} className={c.voiceCard}>
      <Button size="icon" variant="ghost" className="bg-muted text-foreground" accessibilityLabel={str(p.playing ? "pause" : "play", { duration: p.duration })} aria-pressed={p.playing} onPress={() => p.onPlaying(!p.playing)}>
        <Icon name={p.playing ? "pause" : "play"} />
      </Button>
      <View {...slotProps("attachment-card-wave")} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={c.wave}>
        {p.waveform.map((h, i) => (
          <View key={i} testID="attachment-card.bar" {...slotProps("attachment-card-bar")} className={nativeClasses(phoneBox(c.bar), i < p.played ? barOn.bar : bar.bar)} style={{ height: h }} />
        ))}
      </View>
      <Text testID="attachment-card.duration" {...slotProps("attachment-card-duration")} maxFontSizeMultiplier={fontScale.content} className={phoneText(phoneBox(c.duration))}>
        {p.duration}
      </Text>
    </View>
  );
}

function Chip(p: Card) {
  const { strings } = p;
  const str = useStrings("attachment-card", strings);
  const press = usePress();
  const c = mergeSlots(attachmentCard({ status: p.status }), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const moving = p.status === "uploading" || p.status === "paused";
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const body = (
    <>
      {p.kind === "image" && p.src ? (
        <Image testID="attachment-card.chipThumb" {...slotProps("attachment-card-chip-thumb")} source={{ uri: p.src }} accessibilityIgnoresInvertColors resizeMode="cover" className={phoneBox(c.chipThumb)} style={CHIP_FACE_RADIUS} />
      ) : null}
      {p.kind !== "image" ? <FileBadge fileType={p.fileType} compact {...shared} /> : null}
      <Meta p={p} compact />
    </>
  );
  return (
    <View testID="attachment-card.chip" {...slotProps("attachment-card-chip")} className={c.chip}>
      {p.status === "ready" ? (
        // A staged file that has arrived opens its preview, as it will once sent.
        <Pressable
          testID="attachment-card.chipOpen"
          {...slotProps("attachment-card-chip-open")}
          accessibilityRole="button"
          accessibilityLabel={str("fileOpenPhone", { name: p.name, size: p.size, badge: p.badge })}
          onPress={p.open}
          {...press.handlers}
          className={phonePress(c.chipOpen)}
          data-af-force={force}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      {p.status === "failed" && p.canRetry ? (
        <Button size="icon-sm" variant="ghost" accessibilityLabel={str("retryName", { name: p.name })} onPress={p.retry} disabled={p.retrying}>
          <Icon name="rotate-ccw" />
        </Button>
      ) : null}
      <Button size="icon-sm" variant="ghost" accessibilityLabel={moving ? str("cancelUpload", { name: p.name }) : str("remove", { name: p.name })} onPress={p.cancel}>
        <Icon name="x" />
      </Button>
    </View>
  );
}

/**
 * The phone's AttachmentCard: the same props and parts as the web's, from the same spec through Uniwind. The type of each `Text` is its part's
 * own (React Native has no inherited type); a press dims; the picture of an image card, or of a ready file's `thumbnail`, is sized by a class on
 * `attachment-card-image`.
 */
export function AttachmentCard({
  kind = "file",
  name = "",
  fileType = "other",
  badge = "",
  badgeIcon = false,
  typeLabel = "",
  size = "",
  status: state = "ready",
  progress = 0,
  error = "",
  src = "",
  thumbnail = "",
  title = "",
  domain = "",
  description = "",
  url = "",
  duration = "",
  waveform = [],
  played = 0,
  playing,
  compact = false,
  removable = false,
  onOpen,
  onStatusChange,
  onRetry,
  onPlayingChange,
  onCancel,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: AttachmentCardProps) {
  const str = useStrings("attachment-card", strings);
  const { "attachment-card": rootClass } = attachmentCard();
  // Retry reports the request and spins until the app answers: the upload's status is the app's, never moved here.
  const { pending: retrying, run } = usePending([state, error, progress]);
  // Playing is the card's own toggle, reported so the app can start or stop the voice note.
  const [on = false, setOn] = useControllable(playing, onPlayingChange);
  // A thumbnail that will not load falls back to the file card with the image glyph, so the file can still be opened.
  const [broken, setBroken] = useState<string | null>(null);
  const asFile = kind === "image" && !compact && src !== "" && broken === src;
  // A file's own picture (a PDF's first page, a video's poster) once the file is ready; while it uploads, or if the picture will not load, the file card.
  const pictured = kind === "file" && !compact && state === "ready" && thumbnail !== "" && broken !== thumbnail;
  // iOS has no live regions: a stall or a failure that arrives while the person is elsewhere is said.
  const last = useRef(state);
  useEffect(() => {
    if (last.current === state) return;
    last.current = state;
    if (state === "failed") announce(str("statusFailed", { name, error: error || str("error") }));
    else if (state === "paused") announce(str("statusPaused", { name, percent: Math.round(progress) }));
  }, [state, name, error, progress, str]);
  const p: Card = {
    kind,
    name,
    fileType: asFile ? "image" : fileType,
    badge: asFile ? (/\.([a-z0-9]{1,5})$/i.exec(name)?.[1] ?? str("imageBadge")).toUpperCase() : badge || str("badge"),
    badgeIcon,
    typeLabel,
    size,
    status: state,
    progress: Math.min(100, Math.max(0, progress)),
    error: error || str("error"),
    src,
    thumbnail,
    title,
    domain,
    description,
    url,
    duration,
    waveform,
    played,
    compact,
    removable,
    open: () => onOpen?.(),
    retry: () =>
      run(
        onStatusChange || onRetry
          ? () => {
              onStatusChange?.("uploading");
              return onRetry?.();
            }
          : undefined,
      ),
    canRetry: onRetry !== undefined || onStatusChange !== undefined,
    reason: error,
    retrying,
    cancel: () => onCancel?.(),
    strings,
    extra: classNames,
  };
  return (
    <View {...rootProps(rest)} testID={partId(testID, "attachment-card", "root")} {...slotProps("attachment-card")} className={nativeClasses(splitType(rootClass).view, className)} style={style}>
      {compact && kind !== "link" && kind !== "voice" ? (
        <Chip {...p} />
      ) : pictured ? (
        <ThumbnailCard {...p} onBroken={() => setBroken(thumbnail)} />
      ) : kind === "file" || asFile ? (
        <FileCard {...p} />
      ) : kind === "image" ? (
        <ImageCard {...p} onBroken={() => setBroken(src)} />
      ) : kind === "link" ? (
        <LinkCard {...p} />
      ) : (
        <VoiceCard {...p} playing={on} onPlaying={setOn} />
      )}
    </View>
  );
}
