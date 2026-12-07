import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { attachmentGlyph, buttonSpec, defineVariants, fileTypeLabel, fileUrlFor, fileViewerButtons, fileViewerSpec, fileViewerZoom, formatFileSize, useControllable, useDirection, useLocale, useStrings, type FileViewerFile, type KitStrings } from "@antfabric/ui-core";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../overlays/dialog";
import { Button } from "../actions/button";
import { Separator } from "../display/separator";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { announce, useAnnounce } from "../../lib/announce";
import { isComposing } from "../../lib/keys";
import { withClassNames } from "../../lib/class-names";
import { cn } from "../../lib/utils";
import type { DialogNaming } from "../../lib/modal";

const fileViewer = defineVariants(fileViewerSpec, { merge: cn });
const { step: stepClass, center: centerClass } = defineVariants(fileViewerButtons, { merge: cn })();
const zoomClass = defineVariants(fileViewerZoom, { merge: cn })();
const button = defineVariants(buttonSpec, { merge: cn });
/** A Button drawn on a link (`asChild`) passes its children through untouched, so the link's icon reads the Button's icon classes here. */
const linkIcon = { icon: button({ variant: "ghost", size: "icon" })["button-icon"], words: button({ variant: "secondary", size: "md" })["button-icon"] };

type FileFamily = NonNullable<FileViewerFile["fileType"]>;

/** Zoom levels, as a share of the fitted size (1 is fitted): the buttons and keys step by a quarter, from a quarter to four times. */
const ZOOM_STEP = 0.25;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;
/** An arrow key pans by this share of the stage, the image moving the other way (→ shows more of its right). */
const PAN_STEP = 0.1;
const PAN_KEYS: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
/** How far a wheel or a trackpad pinch zooms per pixel of its delta, and the most one event counts (a mouse wheel's notch is about one step). */
const WHEEL_RATE = 0.01;
const WHEEL_MOST = 25;
/** A wheel's delta in lines, as pixels. */
const WHEEL_LINE = 16;
/** How long a level rests before it is said: a pinch or the wheel passes through many. */
const SAY_AFTER_MS = 300;

/** Where a zoomable image is: its scale over the fitted size, its offset from the stage's centre in pixels, whether it can be dragged, and whether the change glides. */
interface ZoomView {
  /** The file it belongs to: another file, or closing, starts at fit. */
  key: string;
  z: number;
  x: number;
  y: number;
  pan: boolean;
  glide: boolean;
}

/** Safari's pinch on a trackpad (WebKit's `GestureEvent`, which the DOM's types do not have). */
interface Gesture extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** The family of a file the app did not name one for, read from its content type; the generic file icon when it is not one the kit knows. */
function familyOf(file: FileViewerFile): FileFamily {
  if (file.fileType) return file.fileType;
  const mime = (file.type.split(";")[0] ?? "").trim().toLowerCase();
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf") return "pdf";
  if (/zip|tar|gzip|rar|7z|compressed/.test(mime)) return "archive";
  if (/spreadsheet|excel|csv/.test(mime)) return "sheet";
  if (/presentation|powerpoint|keynote/.test(mime)) return "deck";
  if (/msword|wordprocessing|opendocument\.text|rtf|^text\/(plain|markdown)$/.test(mime)) return "doc";
  if (/json|javascript|typescript|xml|html|css|^text\/x-/.test(mime)) return "code";
  return "other";
}

/**
 * A FileViewer part, by its `data-slot`, and the header's buttons: Previous, Next, Zoom out, Zoom in, Fit, Download and Close are the kit's ghost
 * icon Buttons, which keep their own `data-slot="button"`; their `classNames` keys merge onto the Button, as Composer's do.
 */
export type FileViewerSlot =
  | keyof typeof fileViewerSpec.slots
  | "file-viewer-prev"
  | "file-viewer-next"
  | "file-viewer-zoom-out"
  | "file-viewer-zoom-in"
  | "file-viewer-fit"
  | "file-viewer-download"
  | "file-viewer-close";

export interface FileViewerProps extends DialogNaming {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the viewer holds its own, starting closed. */
  open?: boolean;
  /** Every open and close: the close button, Esc and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /** The file to show: its name, URL, content type and size in bytes. With `items`, the one the viewer opens at. */
  file: FileViewerFile;
  /** Download was pressed, with the file shown. Left out, Download is a plain link to the file's URL with the `download` attribute. */
  onDownload?: (file: FileViewerFile) => void;
  /** Several files to step through (← and →, the buttons, and "2 of 5"). Left out, the viewer shows `file` alone. */
  items?: FileViewerFile[];
  /** Which of `items` is shown, when the app holds it (with `onIndexChange`). Left out, the viewer starts at `file`'s place in `items`. */
  index?: number;
  /** Called with the index a step leaves. */
  onIndexChange?: (index: number) => void;
  /**
   * The fuller header: an icon tile for the file's family before the name, Download as a labelled Button followed by a divider before Close, and
   * a hint under the no-preview text. Default: the plain header, the icon-only Download.
   */
  detailed?: boolean;
  /**
   * An image can be zoomed: Zoom out, the level, Zoom in and Fit in the header; `+` / `=`, `-` and `0`; ⌘ or Ctrl with the wheel, and a
   * trackpad's or a touch screen's pinch, about the pointer. Zoomed, the image is dragged (or scrolled, or moved with the arrow keys) to pan.
   * Levels are a share of the fitted size, from 25% to 400%; another file, or closing, starts at fit. A PDF or a video has no zoom.
   */
  zoomable?: boolean;
  /** Classes over the panel, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`. */
  classNames?: Partial<Record<FileViewerSlot, string>>;
  style?: CSSProperties;
  /** This viewer's built-in text over the tree's and the English defaults. */
  strings?: Partial<KitStrings["file-viewer"]>;
}

/** The empty state's Download: the kit's Button telling the app, or drawn on a link to the file when the app passes no handler. */
function EmptyDownload({ file, onDownload, children }: { file: FileViewerFile; onDownload?: (file: FileViewerFile) => void; children: ReactNode }) {
  if (onDownload)
    return (
      <Button variant="secondary" className={centerClass} onClick={() => onDownload(file)}>
        {children}
      </Button>
    );
  const href = fileUrlFor(file.url, "link");
  if (!href) return null;
  return (
    <Button asChild variant="secondary" className={centerClass}>
      <a href={href} download={file.name}>
        <PartClasses.Provider value={{ icon: { slot: "button-icon", className: linkIcon.words } }}>{children}</PartClasses.Provider>
      </a>
    </Button>
  );
}

/**
 * One file opened over the page, on the kit's Dialog: an image or a PDF previewed, a video played with the browser's controls, anything else
 * (or a file that will not load) the no-preview state with Download. With `items`, ← and → and the header's buttons step between files; with
 * `zoomable`, an image zooms and pans.
 *
 *   <FileViewer open={open} onOpenChange={setOpen} file={{ name, url, type: "application/pdf", size }} onDownload={save} />
 *
 * Nothing is fetched: the URL is only drawn in an img, an iframe or a video, and only when its scheme is a web, blob or relative one (`fileUrlFor`).
 */
export function FileViewer({ open, onOpenChange, file, onDownload, items, index, onIndexChange, detailed = false, zoomable = false, className, classNames, style, strings, ...naming }: FileViewerProps) {
  const s = useStrings("file-viewer", strings);
  const locale = useLocale();
  const rtl = useDirection() === "rtl";
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const list = items && items.length > 0 ? items : [file];
  const [at, setAt] = useControllable(index, onIndexChange);
  const start = Math.max(0, list.findIndex((f) => f.url === file.url && f.name === file.name));
  const current = Math.min(Math.max(at ?? start, 0), list.length - 1);
  const shown = list[current] ?? file;
  const several = list.length > 1;
  const first = current === 0;
  const last = current === list.length - 1;
  const step = (by: -1 | 1) => {
    const next = current + by;
    if (next >= 0 && next < list.length) setAt(next);
  };

  // A preview that would not load turns to the no-preview state; another file starts afresh.
  const [failed, setFailed] = useState<string | null>(null);
  const broken = failed === shown.url;
  const mime = (shown.type.split(";")[0] ?? "").trim().toLowerCase();
  const image = mime.startsWith("image/") ? fileUrlFor(shown.url, "image") : undefined;
  const frame = mime === "application/pdf" ? fileUrlFor(shown.url, "frame") : undefined;
  const video = mime.startsWith("video/") ? fileUrlFor(shown.url, "media") : undefined;
  const poster = video && shown.poster ? fileUrlFor(shown.poster, "image") : undefined;

  // A video stops when the viewer closes (stepping away removes it, which stops it too).
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!isOpen) videoRef.current?.pause();
  }, [isOpen]);

  // Zoom: held per file, and dropped when the file changes or the viewer closes, so each file starts fitted.
  const zoomOn = zoomable && isOpen && !!image && !broken;
  const viewKey = `${current}:${shown.url}`;
  const fitView: ZoomView = { key: viewKey, z: 1, x: 0, y: 0, pan: false, glide: true };
  const [held, setHeld] = useState<ZoomView | null>(null);
  const view = zoomOn && held && held.key === viewKey ? held : fitView;
  // What the pointer, the wheel and the keys start from: set at once on every change, as their events may come faster than a render.
  const viewRef = useRef(view);
  viewRef.current = view;
  const commit = (next: ZoomView) => {
    viewRef.current = next;
    setHeld(next);
  };
  const fitted = view.z === 1;
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  // The pointers down on the stage, and what they hold: a drag (where it started) or a pinch (the level and the fingers' distance then).
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const grip = useRef<{ pinch: false; x: number; y: number; vx: number; vy: number } | { pinch: true; z: number; apart: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    setHeld(null);
    pointers.current.clear();
    grip.current = null;
    setDragging(false);
  }, [viewKey, zoomOn]);

  /** A view at level `z` and offset `x`, `y`, kept so the image leaves no gap at an edge it can cover (centred on an axis where it fits). */
  const place = (z: number, x: number, y: number, glide: boolean): ZoomView => {
    const level = clamp(Math.round(z * 100) === 100 ? 1 : z, ZOOM_MIN, ZOOM_MAX);
    const img = imageRef.current;
    const reachX = stage && img ? Math.max(0, (img.offsetWidth * level - stage.clientWidth) / 2) : 0;
    const reachY = stage && img ? Math.max(0, (img.offsetHeight * level - stage.clientHeight) / 2) : 0;
    return { key: viewKey, z: level, x: clamp(x, -reachX, reachX), y: clamp(y, -reachY, reachY), pan: reachX > 0 || reachY > 0, glide };
  };
  /** The view zoomed to `z` about a point of the stage (from its centre), which stays where it is under the pointer. */
  const zoomAt = (from: ZoomView, z: number, px: number, py: number, glide: boolean): ZoomView => {
    const level = clamp(Math.round(z * 100) === 100 ? 1 : z, ZOOM_MIN, ZOOM_MAX);
    const k = level / from.z;
    return place(level, px - k * (px - from.x), py - k * (py - from.y), glide);
  };
  /** A point on the screen as an offset from the stage's centre. */
  const point = (clientX: number, clientY: number) => {
    const r = stage?.getBoundingClientRect();
    return r ? { x: clientX - (r.left + r.width / 2), y: clientY - (r.top + r.height / 2) } : { x: 0, y: 0 };
  };
  const zoomIn = () => {
    const v = viewRef.current;
    if (v.z < ZOOM_MAX) commit(zoomAt(v, (Math.floor(v.z / ZOOM_STEP + 1e-6) + 1) * ZOOM_STEP, 0, 0, true));
  };
  const zoomOut = () => {
    const v = viewRef.current;
    if (v.z > ZOOM_MIN) commit(zoomAt(v, (Math.ceil(v.z / ZOOM_STEP - 1e-6) - 1) * ZOOM_STEP, 0, 0, true));
  };
  const fit = () => commit(fitView);
  const pan = (dx: number, dy: number) => {
    const v = viewRef.current;
    if (stage) commit(place(v.z, v.x + dx * stage.clientWidth * PAN_STEP, v.y + dy * stage.clientHeight * PAN_STEP, true));
  };

  // ⌘ or Ctrl with the wheel (and Chrome's and Firefox's trackpad pinch, which arrives as one) zooms about the pointer; a plain wheel pans a
  // zoomed image; Safari's pinch arrives as gesture events. Listened to here, not through React, as only a listener that is not passive may
  // keep the page from zooming or scrolling.
  useEffect(() => {
    if (!stage || !zoomOn) return;
    const wheel = (e: WheelEvent) => {
      const v = viewRef.current;
      const unit = e.deltaMode === 1 ? WHEEL_LINE : e.deltaMode === 2 ? stage.clientHeight : 1;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const p = point(e.clientX, e.clientY);
        commit(zoomAt(v, v.z * Math.exp(-clamp(e.deltaY * unit, -WHEEL_MOST, WHEEL_MOST) * WHEEL_RATE), p.x, p.y, false));
      } else if (v.pan) {
        e.preventDefault();
        commit(place(v.z, v.x - e.deltaX * unit, v.y - e.deltaY * unit, false));
      }
    };
    let pinchFrom = 1;
    const gestureStart = (e: Event) => {
      e.preventDefault();
      pinchFrom = viewRef.current.z;
    };
    const gestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Gesture;
      const p = point(g.clientX, g.clientY);
      commit(zoomAt(viewRef.current, pinchFrom * g.scale, p.x, p.y, false));
    };
    const gestureEnd = (e: Event) => e.preventDefault();
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("gesturestart", gestureStart);
    stage.addEventListener("gesturechange", gestureChange);
    stage.addEventListener("gestureend", gestureEnd);
    return () => {
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("gesturestart", gestureStart);
      stage.removeEventListener("gesturechange", gestureChange);
      stage.removeEventListener("gestureend", gestureEnd);
    };
    // The helpers read `stage`, the refs and `viewKey`; listening again when the file changes keeps the key current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, zoomOn, viewKey]);

  // A drag pans a zoomed image; two fingers on a touch screen pinch it. Pointer events, so a mouse, a pen and a finger are one path.
  const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
  const regrip = () => {
    const v = viewRef.current;
    const [a, b] = [...pointers.current.values()];
    grip.current = a && b ? { pinch: true, z: v.z, apart: apart(a, b) } : a && v.pan ? { pinch: false, x: a.x, y: a.y, vx: v.x, vy: v.y } : null;
    setDragging(!!grip.current && !grip.current.pinch);
  };
  const pointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    regrip();
  };
  const pointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = grip.current;
    const v = viewRef.current;
    if (!g) return;
    if (g.pinch) {
      const [a, b] = [...pointers.current.values()];
      if (!a || !b) return;
      const p = point((a.x + b.x) / 2, (a.y + b.y) / 2);
      commit(zoomAt(v, (g.z * apart(a, b)) / g.apart, p.x, p.y, false));
    } else commit(place(v.z, g.vx + e.clientX - g.x, g.vy + e.clientY - g.y, false));
  };
  const pointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    regrip();
  };

  // The level is said once it rests, never when a file opens or a new one starts fitted.
  const count = new Intl.NumberFormat(locale);
  const levelText = s("zoomLevel", { n: count.format(Math.round(view.z * 100)) });
  const said = useRef<{ key: string; level: string } | null>(null);
  useEffect(() => {
    if (!zoomOn) return void (said.current = null);
    if (!said.current || said.current.key !== viewKey) return void (said.current = { key: viewKey, level: levelText });
    if (said.current.level === levelText) return;
    const timer = setTimeout(() => {
      said.current = { key: viewKey, level: levelText };
      announce(levelText);
    }, SAY_AFTER_MS);
    return () => clearTimeout(timer);
  }, [zoomOn, viewKey, levelText]);

  const position = s("position", { n: count.format(current + 1), m: count.format(list.length) });
  const type = fileTypeLabel(shown.name, shown.type);
  const size = formatFileSize(shown.size, locale);
  const meta = type && size ? s("meta", { type, size }) : type || size;
  // A step is said with where it lands; opening is not (focus moving into the dialog reads its name).
  useAnnounce(several && s("withDetail", { label: shown.name, detail: position }));

  const c = withClassNames(
    { ...fileViewer(), "file-viewer-prev": "", "file-viewer-next": "", "file-viewer-zoom-out": "", "file-viewer-zoom-in": "", "file-viewer-fit": "", "file-viewer-download": "", "file-viewer-close": "" },
    classNames,
  );
  const href = fileUrlFor(shown.url, "link");
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || isComposing(e) || e.altKey || e.ctrlKey || e.metaKey) return;
    // A video's own controls take their keys (the arrows seek).
    if ((e.target as Element).closest?.("video")) return;
    if (zoomOn && (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "0")) {
      e.preventDefault();
      if (e.key === "0") fit();
      else if (e.key === "-") zoomOut();
      else zoomIn();
      return;
    }
    if (e.shiftKey) return;
    // Zoomed, the arrows pan (they step between files only while the image is fitted).
    if (zoomOn && !fitted) {
      const by = PAN_KEYS[e.key];
      if (!by) return;
      e.preventDefault();
      pan(by[0], by[1]);
      return;
    }
    if (!several) return;
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const on = rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key !== back && e.key !== on) return;
    e.preventDefault();
    step(e.key === back ? -1 : 1);
  };

  let body: ReactNode;
  if (image && !broken) {
    const moved = view.z !== 1 || view.x !== 0 || view.y !== 0;
    body = (
      <img
        key={shown.url}
        ref={imageRef}
        data-slot="file-viewer-image"
        src={image}
        alt={shown.name}
        referrerPolicy="no-referrer"
        className={zoomOn ? cn(fileViewer()["file-viewer-image"], view.glide && zoomClass.glide, classNames?.["file-viewer-image"]) : c["file-viewer-image"]}
        style={zoomOn && moved ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` } : undefined}
        onError={() => setFailed(shown.url)}
      />
    );
  } else if (video && !broken) {
    body = (
      <video
        key={shown.url}
        ref={videoRef}
        data-slot="file-viewer-video"
        src={video}
        poster={poster}
        controls
        preload="metadata"
        playsInline
        aria-label={shown.name}
        className={c["file-viewer-video"]}
        onError={() => setFailed(shown.url)}
      />
    );
  } else if (frame && !broken) {
    body = <iframe key={shown.url} data-slot="file-viewer-frame" src={frame} title={shown.name} referrerPolicy="no-referrer" className={c["file-viewer-frame"]} onError={() => setFailed(shown.url)} />;
  } else {
    body = (
      <div data-slot="file-viewer-empty" className={c["file-viewer-empty"]}>
        <PartClasses.Provider value={{ icon: { slot: "file-viewer-empty-icon", className: c["file-viewer-empty-icon"] } }}>
          <Icon name="file" />
        </PartClasses.Provider>
        <p data-slot="file-viewer-empty-text" className={c["file-viewer-empty-text"]}>
          {s("noPreview")}
        </p>
        {detailed && (onDownload || href) ? (
          <p data-slot="file-viewer-empty-hint" className={c["file-viewer-empty-hint"]}>
            {s("noPreviewHint")}
          </p>
        ) : null}
        <EmptyDownload file={shown} onDownload={onDownload}>
          <Icon name="download" />
          {s("download")}
        </EmptyDownload>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen} {...naming}>
      <DialogContent data-slot="file-viewer" showCloseButton={false} className={cn(c["file-viewer"], className)} style={style} onKeyDown={keys}>
        <div data-slot="file-viewer-header" className={c["file-viewer-header"]}>
          {detailed ? (
            <span aria-hidden data-slot="file-viewer-icon" className={c["file-viewer-icon"]}>
              <PartClasses.Provider value={{ icon: { slot: "file-viewer-icon-glyph", className: c["file-viewer-icon-glyph"] } }}>
                <Icon name={attachmentGlyph[familyOf(shown)]} />
              </PartClasses.Provider>
            </span>
          ) : null}
          <div data-slot="file-viewer-titles" className={c["file-viewer-titles"]}>
            <DialogTitle data-slot="file-viewer-name" className={c["file-viewer-name"]}>
              {shown.name}
            </DialogTitle>
            <DialogDescription data-slot="file-viewer-meta" className={c["file-viewer-meta"]}>
              {meta}
            </DialogDescription>
          </div>
          {several ? (
            <div data-slot="file-viewer-stepper" className={c["file-viewer-stepper"]}>
              <Button size="icon-sm" variant="ghost" aria-label={s("previous")} aria-disabled={first || undefined} className={cn(centerClass, stepClass, c["file-viewer-prev"])} onClick={() => step(-1)}>
                <Icon name={rtl ? "chevron-right" : "chevron-left"} />
              </Button>
              <span data-slot="file-viewer-counter" className={c["file-viewer-counter"]}>
                {position}
              </span>
              <Button size="icon-sm" variant="ghost" aria-label={s("next")} aria-disabled={last || undefined} className={cn(centerClass, stepClass, c["file-viewer-next"])} onClick={() => step(1)}>
                <Icon name={rtl ? "chevron-left" : "chevron-right"} />
              </Button>
            </div>
          ) : null}
          {zoomOn ? (
            <div data-slot="file-viewer-zoom" className={c["file-viewer-zoom"]}>
              <Button size="icon-sm" variant="ghost" aria-label={s("zoomOut")} aria-disabled={view.z <= ZOOM_MIN || undefined} className={cn(centerClass, stepClass, c["file-viewer-zoom-out"])} onClick={zoomOut}>
                <Icon name="minus" />
              </Button>
              <span data-slot="file-viewer-zoom-level" className={c["file-viewer-zoom-level"]}>
                {levelText}
              </span>
              <Button size="icon-sm" variant="ghost" aria-label={s("zoomIn")} aria-disabled={view.z >= ZOOM_MAX || undefined} className={cn(centerClass, stepClass, c["file-viewer-zoom-in"])} onClick={zoomIn}>
                <Icon name="plus" />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={s("fit")} aria-pressed={fitted} className={cn(centerClass, c["file-viewer-fit"])} onClick={fit}>
                <Icon name="maximize" />
              </Button>
            </div>
          ) : null}
          {onDownload ? (
            detailed ? (
              <Button variant="secondary" size="md" className={cn(centerClass, c["file-viewer-download"])} onClick={() => onDownload(shown)}>
                <Icon name="download" />
                {s("download")}
              </Button>
            ) : (
              <Button size="icon" variant="ghost" aria-label={s("download")} className={cn(centerClass, c["file-viewer-download"])} onClick={() => onDownload(shown)}>
                <Icon name="download" />
              </Button>
            )
          ) : href ? (
            <Button asChild size={detailed ? "md" : "icon"} variant={detailed ? "secondary" : "ghost"} aria-label={detailed ? undefined : s("download")} className={cn(centerClass, c["file-viewer-download"])}>
              <a href={href} download={shown.name}>
                <PartClasses.Provider value={{ icon: { slot: "button-icon", className: detailed ? linkIcon.words : linkIcon.icon } }}>
                  <Icon name="download" />
                  {detailed ? s("download") : null}
                </PartClasses.Provider>
              </a>
            </Button>
          ) : null}
          {detailed && (onDownload || href) ? <Separator orientation="vertical" decorative data-slot="file-viewer-divider" className={c["file-viewer-divider"]} /> : null}
          <Button size="icon" variant="ghost" aria-label={s("close")} className={cn(centerClass, c["file-viewer-close"])} onClick={() => setOpen(false)}>
            <Icon name="x" />
          </Button>
        </div>
        <div
          ref={setStage}
          data-slot="file-viewer-body"
          className={zoomOn ? cn(fileViewer()["file-viewer-body"], zoomClass.stage, view.pan && (dragging ? zoomClass.grabbing : zoomClass.grab), classNames?.["file-viewer-body"]) : c["file-viewer-body"]}
          {...(zoomOn ? { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerUp, onPointerCancel: pointerUp, onDragStart: (e: DragEvent) => e.preventDefault() } : {})}
        >
          {body}
        </div>
      </DialogContent>
    </Dialog>
  );
}
