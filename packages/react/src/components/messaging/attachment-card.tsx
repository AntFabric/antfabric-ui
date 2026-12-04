import { useEffect, useRef, useState, type CSSProperties } from "react";
import { attachmentCardSpec, attachmentGlyph, defineVariants, useControllable, usePending, useStrings, useForcedState, type Attachment, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { announce } from "../../lib/announce";
import { rootProps, type RootProps } from "../../lib/root-props";
import { visuallyHidden } from "../../lib/style";
import { mergeSlots } from "../../lib/slots";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";

export type AttachmentCardKind = NonNullable<Attachment["kind"]>;
export type AttachmentCardFileType = NonNullable<Attachment["fileType"]>;
export type AttachmentCardStatus = NonNullable<Attachment["status"]>;

const attachmentCard = defineVariants(attachmentCardSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AttachmentCardSlot = Exclude<keyof typeof attachmentCardSpec.slots, "attachment-card"> | "attachment-card-image-download";

export interface AttachmentCardProps extends RootProps<HTMLDivElement> {
  kind?: AttachmentCardKind;
  /** File name as uploaded. Also the accessible name's subject. */
  name?: string;
  /** The family: picks the badge colours. */
  fileType?: AttachmentCardFileType;
  /** Up to five letters on the badge: PDF, DOCX, XLSX, KEY, ZIP, TS. Empty reads strings `badge`. */
  badge?: string;
  /** The badge draws the family's icon (`attachmentGlyph[fileType]`, in `attachment-card-badge-icon`) instead of the letters. */
  badgeIcon?: boolean;
  /** Human type name for the meta line ("PDF document"). Empty reads strings `typeLabel`. */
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
  /** A ready file's picture (a PDF's first page, a video's poster): the card draws it in the image card's frame, with the badge on its corner and the name and meta under it. A video's adds a play disc and `duration`. Empty, or a picture that will not load, draws the file card. */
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
  /** Bar heights in px (4–28). Drawn, never announced. */
  waveform?: number[];
  /** How many waveform bars have played; those are coral. */
  played?: number;
  /** The voice note is playing. Play and Pause report it through `onPlayingChange`; the app starts and stops the audio. */
  playing?: boolean;
  /** The staged chip in the composer tray. */
  compact?: boolean;
  /** Link preview only: the sender can remove the preview and keep the link. */
  removable?: boolean;
  /** An image card, or a file card drawing its `thumbnail`, once it is ready: draws a Download button on the picture's corner, shown when the card is hovered or the button has focus (always on a touch screen). It calls `onDownload`. */
  downloadable?: boolean;
  /** Opens the preview (lightbox or file viewer). */
  onOpen?: () => void;
  /** Download was pressed: on a file card's button, or on an image card's or a file's picture's when it is `downloadable`. */
  onDownload?: () => void;
  /** Reports the request Retry makes (uploading). The card waits for the app to pass the new `status`; it never moves it. Given (or `onRetry`), a failed card draws Retry. */
  onStatusChange?: (status: AttachmentCardStatus) => void;
  /** Retry was pressed on a failed upload: the app starts it again. Retry spins until the app answers with `status`, `error` or `progress`, or the promise settles. Retry is drawn only when this or `onStatusChange` is given: with neither, a failed card shows its error and no Retry. */
  onRetry?: () => void | Promise<unknown>;
  /** Called with `playing` as Play or Pause leaves it: the app starts or stops the voice note. */
  onPlayingChange?: (playing: boolean) => void;
  /** Cancels an upload in progress, removes a staged file, or removes a link's preview. */
  onCancel?: () => void;
  /** Classes over the card's root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own: `attachment-card-image` sizes the picture. */
  classNames?: Partial<Record<AttachmentCardSlot, string>>;
  /** This card's built-in text (its accessible names, "Uploading…", "Paused", the error) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["attachment-card"]>;
  style?: CSSProperties;
}

/** What every piece of the card is drawn with: the card's `strings` and `classNames`, so a part reaches `classNames` wherever it is drawn. */
type Shared = Pick<AttachmentCardProps, "strings"> & { extra?: AttachmentCardProps["classNames"] };

/** The corners 1.2 drew on the staged chip's thumbnail and its badge: no radius step is 8. */
const CHIP_FACE_RADIUS: CSSProperties = { borderRadius: 8 };
/** A badge that cannot be selected. */
const BADGE: CSSProperties = { userSelect: "none" };
/** The failed image's frosted overlay. */
const FROST: CSSProperties = { backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" };

function FileBadge({ fileType, badge, icon = false, compact = false, extra }: Shared & { fileType: AttachmentCardFileType; badge: string; icon?: boolean; compact?: boolean }) {
  const c = mergeSlots(attachmentCard({ fileType, compact }), extra, "attachment-card");
  return (
    <span aria-hidden data-slot="attachment-card-badge" className={`${c.badge} tracking-wide`} style={compact ? { ...BADGE, ...CHIP_FACE_RADIUS } : BADGE}>
      {icon ? (
        <PartClasses.Provider value={{ icon: { slot: "attachment-card-badge-icon", className: c.badgeIcon } }}>
          <Icon name={attachmentGlyph[fileType]} />
        </PartClasses.Provider>
      ) : (
        <span data-slot="attachment-card-badge-text" className={c.badgeText}>
          {badge}
        </span>
      )}
    </span>
  );
}

/** One line that gives way in the middle, so the extension survives: "platform-eng-incident-…final-v12.pdf". */
function FileName({ name, extra }: Shared & { name: string }) {
  const c = mergeSlots(attachmentCard(), extra, "attachment-card");
  const keep = Math.min(12, Math.max(0, name.length - 4));
  const head = name.slice(0, name.length - keep);
  const tail = name.slice(name.length - keep);
  return (
    <span title={name} data-slot="attachment-card-file-name" className={c.fileName}>
      <span data-slot="attachment-card-file-name-head" className={c.fileNameHead}>
        {head}
      </span>
      <span data-slot="attachment-card-file-name-tail" className={c.fileNameTail}>
        {tail}
      </span>
    </span>
  );
}

function Track({ name, progress, status, part, decorative = false, strings, extra }: Shared & { name: string; progress: number; status: AttachmentCardStatus; part: "track" | "image-track"; decorative?: boolean }) {
  const s = useStrings("attachment-card", strings);
  const c = mergeSlots(attachmentCard({ status }), extra, "attachment-card");
  return (
    <span
      // Inside a button the bar is drawn only: its children are not exposed, so FileCard carries the progress as a sibling.
      {...(decorative ? { "aria-hidden": true } : { role: "progressbar", "aria-valuenow": progress, "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": s("uploadingLabel", { name }) })}
      data-slot={`attachment-card-${part}`}
      className={part === "track" ? c.track : c.imageTrack}
    >
      <span data-slot="attachment-card-fill" className={c.fill} style={{ width: `${progress}%` }} />
    </span>
  );
}

type Card = Required<Omit<AttachmentCardProps, "id" | "ref" | "className" | "style" | "strings" | "classNames" | "onOpen" | "onDownload" | "onRetry" | "onStatusChange" | "onCancel" | "playing" | "onPlayingChange">> &
  Shared & {
    open: () => void;
    download: () => void;
    retry: () => void;
    /** The card has a handler for Retry (`onRetry` or `onStatusChange`): a failed card draws it. */
    canRetry: boolean;
    /** The `error` the app passed, as it passed it (`error` above falls back to the strings'): the staged chip draws it in place of "Didn't upload". */
    reason: string;
    /** Retry was pressed and the app has not answered yet. */
    retrying: boolean;
    cancel: () => void;
  };

function FileCard(p: Card) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: the open button takes it.
  const forced = useForcedState();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const disabled = p.status !== "ready";
  // The button's name carries the state, since a button's children are not read: the percent while it uploads, the reason when it failed.
  const name = p.status === "uploading" ? s("statusUploading", { name: p.name, percent: pct }) : p.status === "paused" ? s("statusPaused", { name: p.name, percent: pct }) : p.status === "failed" ? s("statusFailed", { name: p.name, error: p.error }) : s("preview", { name: p.name });
  return (
    <div data-slot="attachment-card-file-card" className={c.fileCard}>
      {(p.status === "uploading" || p.status === "paused") && (
        <span role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={s("uploadingLabel", { name: p.name })} style={visuallyHidden} />
      )}
      <button
        type="button"
        data-slot="attachment-card-file-open"
        data-af-press
        data-af-force={forced && !disabled ? FORCE[forced] : undefined}
        aria-label={name}
        title={name}
        disabled={disabled}
        onClick={p.open}
        className={c.fileOpen}
      >
        <FileBadge fileType={p.fileType} badge={p.badge} icon={p.badgeIcon} {...shared} />
        <span data-slot="attachment-card-text" className={c.text}>
          <FileName name={p.name} {...shared} />
          {p.status === "ready" && (
            <span data-slot="attachment-card-meta" className={c.meta}>
              {[p.typeLabel, p.size].filter(Boolean).join(" · ")}
            </span>
          )}
          {p.status === "uploading" && (
            <span data-slot="attachment-card-meta" className={c.meta}>
              {s.parts("uploading", { percent: pct, size: p.size })}
            </span>
          )}
          {p.status === "paused" && (
            <span data-slot="attachment-card-paused" className={c.paused}>
              {s.parts("paused", { percent: pct })}
            </span>
          )}
          {p.status === "failed" && (
            <span data-slot="attachment-card-failed" className={c.failed}>
              {p.error}
            </span>
          )}
          {(p.status === "uploading" || p.status === "paused") && (
            <span data-slot="attachment-card-track-wrap" className={c.trackWrap}>
              <Track name={p.name} progress={pct} status={p.status} part="track" decorative {...shared} />
            </span>
          )}
        </span>
      </button>
      {p.status === "ready" && (
        <Button size="icon-sm" variant="ghost" className="rounded-control" aria-label={s("download", { name: p.name })} onClick={() => p.download()}>
          <Icon name="download" />
        </Button>
      )}
      {(p.status === "uploading" || p.status === "paused") && (
        <Button size="icon-sm" variant="ghost" aria-label={s("cancelUpload", { name: p.name })} onClick={() => p.cancel()}>
          <Icon name="x" />
        </Button>
      )}
      {p.status === "failed" && p.canRetry && (
        <Button variant="secondary" size="sm" loading={p.retrying} onClick={p.retry} className="shrink-0">
          <Icon name="rotate-ccw" />
          {s("retry")}
        </Button>
      )}
    </div>
  );
}

function ImageCard(p: Card & { onBroken: () => void }) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const forced = useForcedState();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const disabled = p.status !== "ready";
  return (
    <div data-slot="attachment-card-image-card" className={c.imageCard}>
      <button
        type="button"
        data-slot="attachment-card-image-open"
        data-af-press
        data-af-force={forced && !disabled ? FORCE[forced] : undefined}
        aria-label={s("photo", { name: p.name, size: p.size })}
        disabled={disabled}
        onClick={p.open}
        className={c.imageOpen}
      >
        <img data-slot="attachment-card-image" src={p.src} alt="" width={360} height={225} loading="lazy" decoding="async" onError={p.onBroken} className={c.image} />
      </button>
      {p.downloadable && p.status === "ready" && <CornerDownload {...p} />}
      {(p.status === "uploading" || p.status === "paused") && (
        <div data-slot="attachment-card-scrim" className={c.scrim}>
          <Track name={p.name} progress={pct} status={p.status} part="image-track" {...shared} />
        </div>
      )}
      {p.status === "failed" && (
        <div data-slot="attachment-card-failed-overlay" className={c.failedOverlay} style={FROST}>
          <PartClasses.Provider value={{ icon: { slot: "attachment-card-failed-icon", className: c.failedIcon } }}>
            <Icon name="circle-alert" />
          </PartClasses.Provider>
          <span data-slot="attachment-card-failed-title" className={c.failedTitle}>
            {s.parts("failedUpload", { name: p.name })}
          </span>
          {p.canRetry && (
            <Button variant="secondary" size="sm" loading={p.retrying} onClick={p.retry}>
              <Icon name="rotate-ccw" />
              {s("retry")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/** The Download Button an image card, or a file card's picture, lays on its top corner with `downloadable`. */
function CornerDownload(p: Card) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const downloadClass = p.extra?.["attachment-card-image-download"];
  return (
    // A sibling of the open press, not inside it, so pressing it never opens the picture. On a mouse it appears with the card's hover or its own focus.
    <Button
      size="icon-sm"
      variant="secondary"
      aria-label={s("download", { name: p.name })}
      onClick={() => p.download()}
      className={cn("absolute top-2 end-2 transition-fade pointer-fine:opacity-0 pointer-fine:group-hover/image:opacity-100 pointer-fine:focus-visible:opacity-100", downloadClass)}
    >
      <Icon name="download" />
    </Button>
  );
}

/**
 * A ready file with a picture of itself (a PDF's first page, a video's poster): the image card's frame, its press and its picture, the file's badge on
 * the picture's corner, and the name and meta under it. A video's poster also has a play disc in the middle and its length on the corner, and its
 * press is named for playing it.
 */
function ThumbnailCard(p: Card & { onBroken: () => void }) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const forced = useForcedState();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const video = p.fileType === "video";
  const play = s("playName", { name: p.name });
  const label = !video ? s("preview", { name: p.name }) : p.duration ? s("withDetail", { label: play, detail: p.duration }) : play;
  return (
    <div data-slot="attachment-card-image-card" className={c.imageCard}>
      <button type="button" data-slot="attachment-card-image-open" data-af-press data-af-force={forced ? FORCE[forced] : undefined} aria-label={label} onClick={p.open} className={c.imageOpen}>
        <span data-slot="attachment-card-thumbnail" className={c.thumbnail}>
          <img data-slot="attachment-card-image" src={p.thumbnail} alt="" width={360} height={225} loading="lazy" decoding="async" onError={p.onBroken} className={c.image} />
          {video && (
            <span aria-hidden data-slot="attachment-card-poster-scrim" className={c.posterScrim}>
              <span data-slot="attachment-card-poster-play" className={c.posterPlay}>
                <PartClasses.Provider value={{ icon: { slot: "attachment-card-poster-play-icon", className: c.posterPlayIcon } }}>
                  <Icon name="play" />
                </PartClasses.Provider>
              </span>
            </span>
          )}
          {video && p.duration ? (
            <span aria-hidden data-slot="attachment-card-poster-duration" className={c.posterDuration}>
              {p.duration}
            </span>
          ) : null}
          <span data-slot="attachment-card-thumbnail-badge" className={c.thumbnailBadge}>
            <FileBadge fileType={p.fileType} badge={p.badge} icon={p.badgeIcon} {...shared} />
          </span>
        </span>
        <span data-slot="attachment-card-thumbnail-caption" className={c.thumbnailCaption}>
          <FileName name={p.name} {...shared} />
          <span data-slot="attachment-card-meta" className={c.meta}>
            {[p.typeLabel, p.size].filter(Boolean).join(" · ")}
          </span>
        </span>
      </button>
      {p.downloadable && <CornerDownload {...p} />}
    </div>
  );
}

function LinkCard(p: Card) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const forced = useForcedState();
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  return (
    <div data-slot="attachment-card-link-card" className={c.linkCard}>
      <a
        href={p.url || undefined}
        target="_blank"
        rel="noopener noreferrer"
        data-slot="attachment-card-link-open"
        data-af-press
        data-af-force={forced ? FORCE[forced] : undefined}
        aria-label={s("link", { title: p.title, domain: p.domain })}
        // The browser follows the link; the app hears it was opened (to count it, or to open it in its own viewer instead).
        onClick={() => p.open()}
        className={c.linkOpen}
      >
        <span data-slot="attachment-card-link-body" className={c.linkBody}>
          <span data-slot="attachment-card-link-site" className={c.linkSite}>
            <PartClasses.Provider value={{ icon: { slot: "attachment-card-link-icon", className: c.linkIcon } }}>
              <Icon name="globe" />
            </PartClasses.Provider>
            <span data-slot="attachment-card-link-domain" className={c.linkDomain}>
              {p.domain}
            </span>
          </span>
          <span data-slot="attachment-card-link-title" className={c.linkTitle}>
            {p.title}
          </span>
          {p.description && (
            <span data-slot="attachment-card-link-desc" className={c.linkDesc}>
              {p.description}
            </span>
          )}
        </span>
        {p.src && <img data-slot="attachment-card-link-thumb" src={p.src} alt="" width={72} height={72} loading="lazy" decoding="async" className={c.linkThumb} />}
      </a>
      {p.removable && (
        <Button size="icon-sm" variant="ghost" aria-label={s("removePreview")} onClick={() => p.cancel()} className="absolute top-0 -end-1.5">
          <Icon name="x" />
        </Button>
      )}
    </div>
  );
}

function VoiceCard(p: Card & { playing: boolean; onPlaying: (on: boolean) => void }) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const c = mergeSlots(attachmentCard(), p.extra, "attachment-card");
  return (
    <div data-slot="attachment-card-voice-card" className={c.voiceCard}>
      <Button
        size="icon"
        variant="ghost"
        className="bg-muted text-foreground"
        aria-label={s(p.playing ? "pause" : "play", { duration: p.duration })}
        aria-pressed={p.playing}
        onClick={() => p.onPlaying(!p.playing)}
      >
        <Icon name={p.playing ? "pause" : "play"} />
      </Button>
      <span aria-hidden data-slot="attachment-card-wave" className={c.wave}>
        {p.waveform.map((h, i) => (
          <span key={i} data-slot="attachment-card-bar" data-played={i < p.played} className={c.bar} style={{ height: h }} />
        ))}
      </span>
      <span data-slot="attachment-card-duration" className={c.duration}>
        {p.duration}
      </span>
    </div>
  );
}

function Chip(p: Card) {
  const { strings } = p;
  const s = useStrings("attachment-card", strings);
  const forced = useForcedState();
  const c = mergeSlots(attachmentCard({ status: p.status }), p.extra, "attachment-card");
  const shared = { strings: p.strings, extra: p.extra };
  const pct = Math.round(p.progress);
  const moving = p.status === "uploading" || p.status === "paused";
  const body = (
    <>
      {p.kind === "image" && p.src && <img data-slot="attachment-card-chip-thumb" src={p.src} alt="" width={36} height={36} className={c.chipThumb} style={CHIP_FACE_RADIUS} />}
      {p.kind !== "image" && <FileBadge fileType={p.fileType} badge={p.badge} icon={p.badgeIcon} compact {...shared} />}
      <span data-slot="attachment-card-text" className={c.text}>
        <FileName name={p.name} {...shared} />
        {p.status === "ready" && (
          <span data-slot="attachment-card-meta" className={c.meta}>
            {p.size}
          </span>
        )}
        {p.status === "uploading" && (
          <span data-slot="attachment-card-meta" className={c.meta}>
            {s.parts("ofSize", { percent: pct, size: p.size })}
          </span>
        )}
        {p.status === "paused" && (
          <span data-slot="attachment-card-paused" className={c.paused}>
            {s.parts("pausedShort", { percent: pct })}
          </span>
        )}
        {p.status === "failed" && (
          // The app's own reason when it gave one, else "Didn't upload"; clamped like the line it replaces, the whole reason is its tooltip (and is read as is).
          <span data-slot="attachment-card-failed" className={c.failed} title={p.reason || undefined}>
            {p.reason || s("didntUpload")}
          </span>
        )}
        {moving && (
          <span data-slot="attachment-card-track-wrap" className={c.trackWrap}>
            <Track name={p.name} progress={pct} status={p.status} part="track" {...shared} />
          </span>
        )}
      </span>
    </>
  );
  return (
    <div data-slot="attachment-card-chip" className={c.chip}>
      {p.status === "ready" ? (
        // A staged file that has arrived opens its preview, as it will once sent.
        <button type="button" data-slot="attachment-card-chip-open" data-af-press data-af-force={forced ? FORCE[forced] : undefined} aria-label={s("preview", { name: p.name })} onClick={p.open} className={c.chipOpen}>
          {body}
        </button>
      ) : (
        body
      )}
      {p.status === "failed" && p.canRetry && (
        <Button size="icon-sm" variant="ghost" aria-label={s("retryName", { name: p.name })} onClick={() => p.retry()} disabled={p.retrying} aria-busy={p.retrying || undefined}>
          <Icon name="rotate-ccw" />
        </Button>
      )}
      <Button size="icon-sm" variant="ghost" aria-label={moving ? s("cancelUpload", { name: p.name }) : s("remove", { name: p.name })} onClick={() => p.cancel()}>
        <Icon name="x" />
      </Button>
    </div>
  );
}

/**
 * What a message carries besides words: a file, an image, a link preview, a voice note, and the compact chip in the composer tray. Upload progress,
 * the paused and failed states (with Retry when the app handles it) live on the card. `attachmentCardSpec` draws it; the picture of an image card is sized by a class on its
 * `attachment-card-image` part, and so is a ready file's `thumbnail` (a PDF's first page, a video's poster), drawn in the same frame.
 *
 *   <AttachmentCard kind="image" name="plan.png" src={thumb} classNames={{ "attachment-card-image": "h-25" }} className="w-40" onOpen={openViewer} />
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
  downloadable = false,
  onOpen,
  onDownload,
  onStatusChange,
  onRetry,
  onPlayingChange,
  onCancel,
  className,
  classNames,
  strings,
  style,
  ...rest
}: AttachmentCardProps) {
  const s = useStrings("attachment-card", strings);
  const { "attachment-card": rootClass } = attachmentCard();
  const extension = (n: string) => (/\.([a-z0-9]{1,5})$/i.exec(n)?.[1] ?? s("imageBadge")).toUpperCase();
  // Retry reports the request and spins until the app answers: the upload's status is the app's, never moved here.
  const { pending: retrying, run } = usePending([state, error, progress]);
  // Playing is the card's own toggle, reported so the app can start or stop the audio.
  const [on = false, setOn] = useControllable(playing, onPlayingChange);
  // A thumbnail that will not load falls back to the file card with the image badge, so the file can still be downloaded.
  const [broken, setBroken] = useState<string | null>(null);
  const asFile = kind === "image" && !compact && src !== "" && broken === src;
  // A file's own picture (a PDF's first page, a video's poster) once the file is ready; while it uploads, or if the picture will not load, the file card.
  const pictured = kind === "file" && !compact && state === "ready" && thumbnail !== "" && broken !== thumbnail;
  // A stall or a failure arrives on its own while the person is elsewhere: say it (the percent is not, it would talk over everything).
  const last = useRef(state);
  useEffect(() => {
    if (last.current === state) return;
    last.current = state;
    if (state === "failed") announce(s("statusFailed", { name, error: error || s("error") }), "assertive");
    else if (state === "paused") announce(s("statusPaused", { name, percent: Math.round(progress) }));
  }, [state, name, error, progress, s]);
  const p: Card = {
    kind,
    name,
    fileType: asFile ? "image" : fileType,
    badge: asFile ? extension(name) : badge || s("badge"),
    badgeIcon,
    typeLabel: asFile ? s("image") : typeLabel || s("typeLabel"),
    size,
    status: state,
    progress: Math.min(100, Math.max(0, progress)),
    error: error || s("error"),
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
    downloadable,
    open: () => onOpen?.(),
    download: () => onDownload?.(),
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
    <div data-slot="attachment-card" {...rootProps(rest)} className={cn(rootClass, className)} style={style}>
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
    </div>
  );
}
