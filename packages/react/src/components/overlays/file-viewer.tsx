import { useState, type CSSProperties } from "react";
import { defineVariants, fileViewerSpec, useStrings, type Attachment, type KitStrings } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { withClassNames } from "../../lib/class-names";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../feedback/empty";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./dialog";

/** The part names a `classNames` entry is keyed by. */
export type FileViewerSlot = keyof typeof fileViewerSpec.slots;

const fileViewer = defineVariants(fileViewerSpec, { merge: cn });

/** A file to preview: the conversation's `Attachment` (a Message's `onAttachmentOpen` passes one), and who shared it and when. */
export interface FileViewerFile extends Attachment {
  /** Who shared it: "Priya Raman". */
  sharedBy?: string;
  /** When, in the app's own words: "yesterday at 4:12 PM". */
  sharedAt?: string;
}

export interface FileViewerProps {
  /** Open, when the app holds it (with `onOpenChange`). */
  open?: boolean;
  /** Reports every open and close: the ✕, Escape and a press on the scrim. */
  onOpenChange?: (open: boolean) => void;
  /**
   * The file: an image (`kind: "image"`, or `fileType: "image"`) is drawn from `src`; a PDF (`fileType: "pdf"`) from `src` or `url` in the
   * browser's own viewer; anything else, or an image that fails to load, draws the no-preview panel with a download.
   */
  file?: FileViewerFile;
  /** Download was pressed (the header's button, or the no-preview panel's), with the file. The app starts the download. */
  onDownload?: (file: FileViewerFile) => void;
  /** The dialog's id. */
  id?: string;
  /** The dialog's accessible name when it should not be the file's name. */
  "aria-label"?: string;
  /** This viewer's built-in text (the download button, the no-preview panel) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["file-viewer"]>;
  /** Classes per part (`file-viewer-header`, `file-viewer-title`, `file-viewer-stage`, `file-viewer-image`, …), merged over each part's own. */
  classNames?: Partial<Record<FileViewerSlot, string>>;
  /** Classes over the dialog's panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** An address the viewer may load: the web's own, a blob the app made, an image as data, or a path on the app's own origin. Never a script. */
function loadable(src: string | undefined, image: boolean): string | undefined {
  if (!src) return undefined;
  const at = src.trim();
  if (/^(?:https?:|blob:)/i.test(at) || (image && /^data:image\//i.test(at))) return at;
  return /^[a-z][a-z0-9+.-]*:/i.test(at) ? undefined : at;
}

/**
 * A large dialog that previews a file: an image, a PDF in the browser's own viewer, or a no-preview panel with a download for anything else.
 * The kit's Dialog, Button and Empty; it draws only what the app passes and asks the app to download (`onDownload`).
 *
 *   <FileViewer open={!!file} onOpenChange={(o) => !o && setFile(null)} file={file} onDownload={download} />
 */
export function FileViewer({ open, onOpenChange, file = {}, onDownload, id, "aria-label": ariaLabel, strings, classNames, className, style }: FileViewerProps) {
  const s = useStrings("file-viewer", strings);
  const classes = withClassNames(fileViewer(), classNames);
  const name = file.name ?? file.title ?? "";
  const image = file.kind === "image" || file.fileType === "image";
  const pdf = !image && file.fileType === "pdf";
  const src = loadable(image ? file.src : (file.src ?? file.url), image);
  // An image that fails to load is drawn as a file with no preview; a new file is tried afresh.
  const [failed, setFailed] = useState<string | null>(null);
  const broken = !!src && failed === src;
  const sharer = file.sharedBy ? (file.sharedAt ? s("sharedByAt", { name: file.sharedBy, when: file.sharedAt }) : s("sharedBy", { name: file.sharedBy })) : "";
  const meta = [file.typeLabel, file.size, sharer].filter(Boolean).join(s("separator"));
  const download = () => onDownload?.(file);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} id={id} aria-label={ariaLabel}>
      <DialogContent data-slot="file-viewer" showCloseButton={false} className={cn(classes["file-viewer"], className)} style={style}>
        <div data-slot="file-viewer-header" className={classes["file-viewer-header"]}>
          <div data-slot="file-viewer-heading" className={classes["file-viewer-heading"]}>
            <DialogTitle data-slot="file-viewer-title" className={classes["file-viewer-title"]}>
              {name}
            </DialogTitle>
            <DialogDescription data-slot="file-viewer-meta" className={classes["file-viewer-meta"]}>
              {meta}
            </DialogDescription>
          </div>
          <Button data-slot="file-viewer-download" variant="ghost" size="icon" aria-label={s("downloadFile", { name })} onClick={download} className={classes["file-viewer-download"]}>
            <Icon name="download" />
          </Button>
          <DialogClose asChild>
            <Button data-slot="file-viewer-close" variant="ghost" size="icon" aria-label={s("close")} className={classes["file-viewer-close"]}>
              <Icon name="x" />
            </Button>
          </DialogClose>
        </div>
        <div data-slot="file-viewer-stage" className={classes["file-viewer-stage"]}>
          {src && image && !broken ? (
            <img data-slot="file-viewer-image" src={src} alt={file.description || name} onError={() => setFailed(src)} className={classes["file-viewer-image"]} />
          ) : src && pdf ? (
            <iframe data-slot="file-viewer-frame" src={src} title={name} className={classes["file-viewer-frame"]} />
          ) : (
            <Empty data-slot="file-viewer-empty" className={classes["file-viewer-empty"]}>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Icon name="file" />
                </EmptyMedia>
                <EmptyTitle headingLevel={3}>{s("noPreview")}</EmptyTitle>
                <EmptyDescription>{s("noPreviewDetail")}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" onClick={download}>
                  <Icon name="download" />
                  {s("download")}
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
