import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { attachmentGlyph, buttonSpec, defineVariants, fileTypeLabel, fileUrlFor, fileViewerButtons, fileViewerSpec, formatFileSize, useControllable, useDirection, useLocale, useStrings, type FileViewerFile, type KitStrings } from "@antfabric/ui-core";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../overlays/dialog";
import { Button } from "../actions/button";
import { Separator } from "../display/separator";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useAnnounce } from "../../lib/announce";
import { isComposing } from "../../lib/keys";
import { withClassNames } from "../../lib/class-names";
import { cn } from "../../lib/utils";
import type { DialogNaming } from "../../lib/modal";

const fileViewer = defineVariants(fileViewerSpec, { merge: cn });
const { step: stepClass } = defineVariants(fileViewerButtons, { merge: cn })();
const button = defineVariants(buttonSpec, { merge: cn });
/** A Button drawn on a link (`asChild`) passes its children through untouched, so the link's icon reads the Button's icon classes here. */
const linkIcon = { icon: button({ variant: "ghost", size: "icon" })["button-icon"], words: button({ variant: "secondary", size: "md" })["button-icon"] };

type FileFamily = NonNullable<FileViewerFile["fileType"]>;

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
 * A FileViewer part, by its `data-slot`, and the header's buttons: Previous, Next, Download and Close are the kit's ghost icon Buttons, which
 * keep their own `data-slot="button"`; their `classNames` keys merge onto the Button, as Composer's do.
 */
export type FileViewerSlot = keyof typeof fileViewerSpec.slots | "file-viewer-prev" | "file-viewer-next" | "file-viewer-download" | "file-viewer-close";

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
      <Button variant="secondary" onClick={() => onDownload(file)}>
        {children}
      </Button>
    );
  const href = fileUrlFor(file.url, "link");
  if (!href) return null;
  return (
    <Button asChild variant="secondary">
      <a href={href} download={file.name}>
        <PartClasses.Provider value={{ icon: { slot: "button-icon", className: linkIcon.words } }}>{children}</PartClasses.Provider>
      </a>
    </Button>
  );
}

/**
 * One file opened over the page, on the kit's Dialog: an image or a PDF previewed, anything else (or a file that will not load) the
 * no-preview state with Download. With `items`, ← and → and the header's buttons step between files.
 *
 *   <FileViewer open={open} onOpenChange={setOpen} file={{ name, url, type: "application/pdf", size }} onDownload={save} />
 *
 * Nothing is fetched: the URL is only drawn in an img or an iframe, and only when its scheme is a web, blob or relative one (`fileUrlFor`).
 */
export function FileViewer({ open, onOpenChange, file, onDownload, items, index, onIndexChange, detailed = false, className, classNames, style, strings, ...naming }: FileViewerProps) {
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

  const count = new Intl.NumberFormat(locale);
  const position = s("position", { n: count.format(current + 1), m: count.format(list.length) });
  const type = fileTypeLabel(shown.name, shown.type);
  const size = formatFileSize(shown.size, locale);
  const meta = type && size ? s("meta", { type, size }) : type || size;
  // A step is said with where it lands; opening is not (focus moving into the dialog reads its name).
  useAnnounce(several && s("withDetail", { label: shown.name, detail: position }));

  const c = withClassNames({ ...fileViewer(), "file-viewer-prev": "", "file-viewer-next": "", "file-viewer-download": "", "file-viewer-close": "" }, classNames);
  const href = fileUrlFor(shown.url, "link");
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!several || e.defaultPrevented || isComposing(e) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const on = rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key !== back && e.key !== on) return;
    e.preventDefault();
    step(e.key === back ? -1 : 1);
  };

  let body: ReactNode;
  if (image && !broken) {
    body = <img key={shown.url} data-slot="file-viewer-image" src={image} alt={shown.name} referrerPolicy="no-referrer" className={c["file-viewer-image"]} onError={() => setFailed(shown.url)} />;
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
              <Button size="icon-sm" variant="ghost" aria-label={s("previous")} aria-disabled={first || undefined} className={cn(stepClass, c["file-viewer-prev"])} onClick={() => step(-1)}>
                <Icon name={rtl ? "chevron-right" : "chevron-left"} />
              </Button>
              <span data-slot="file-viewer-counter" className={c["file-viewer-counter"]}>
                {position}
              </span>
              <Button size="icon-sm" variant="ghost" aria-label={s("next")} aria-disabled={last || undefined} className={cn(stepClass, c["file-viewer-next"])} onClick={() => step(1)}>
                <Icon name={rtl ? "chevron-left" : "chevron-right"} />
              </Button>
            </div>
          ) : null}
          {onDownload ? (
            detailed ? (
              <Button variant="secondary" size="md" className={c["file-viewer-download"]} onClick={() => onDownload(shown)}>
                <Icon name="download" />
                {s("download")}
              </Button>
            ) : (
              <Button size="icon" variant="ghost" aria-label={s("download")} className={c["file-viewer-download"]} onClick={() => onDownload(shown)}>
                <Icon name="download" />
              </Button>
            )
          ) : href ? (
            <Button asChild size={detailed ? "md" : "icon"} variant={detailed ? "secondary" : "ghost"} aria-label={detailed ? undefined : s("download")} className={c["file-viewer-download"]}>
              <a href={href} download={shown.name}>
                <PartClasses.Provider value={{ icon: { slot: "button-icon", className: detailed ? linkIcon.words : linkIcon.icon } }}>
                  <Icon name="download" />
                  {detailed ? s("download") : null}
                </PartClasses.Provider>
              </a>
            </Button>
          ) : null}
          {detailed && (onDownload || href) ? <Separator orientation="vertical" decorative data-slot="file-viewer-divider" className={c["file-viewer-divider"]} /> : null}
          <Button size="icon" variant="ghost" aria-label={s("close")} className={c["file-viewer-close"]} onClick={() => setOpen(false)}>
            <Icon name="x" />
          </Button>
        </div>
        <div data-slot="file-viewer-body" className={c["file-viewer-body"]}>
          {body}
        </div>
      </DialogContent>
    </Dialog>
  );
}
