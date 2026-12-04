import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Image, Linking, Platform, ScrollView, Text, View, findNodeHandle, type ViewStyle } from "react-native";
import { attachmentGlyph, defineVariants, fileTypeLabel, fileUrlFor, fileViewerPhone, fileViewerSpec, formatFileSize, useControllable, useDirection, useLocale, useStrings, type FileViewerFile, type KitStrings } from "@antfabric/ui-core";
import { Dialog, DialogContent } from "../overlays/dialog";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { useAnnounce } from "../../lib/a11y";
import { useSheetClose } from "../../lib/modal";
import { partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import { useTheme } from "../../theme";

const fileViewer = defineVariants(fileViewerSpec, { merge: nativeClasses });
const phone = defineVariants(fileViewerPhone, { merge: nativeClasses })();
const base = fileViewer();
/** The parts this file draws, by the names it uses, and their slots. */
const SLOTS = {
  root: "file-viewer",
  header: "file-viewer-header",
  tile: "file-viewer-icon",
  iconGlyph: "file-viewer-icon-glyph",
  titles: "file-viewer-titles",
  name: "file-viewer-name",
  meta: "file-viewer-meta",
  stepper: "file-viewer-stepper",
  prev: "file-viewer-prev",
  counter: "file-viewer-counter",
  next: "file-viewer-next",
  download: "file-viewer-download",
  close: "file-viewer-close",
  body: "file-viewer-body",
  image: "file-viewer-image",
  empty: "file-viewer-empty",
  emptyGlyph: "file-viewer-empty-icon",
  emptyText: "file-viewer-empty-text",
  emptyHint: "file-viewer-empty-hint",
} as const;
/**
 * What the phone draws in place of the spec's classes: the image's own, and, for the header's buttons (the kit's icon Buttons, which
 * draw their own look), only `center`; they keep `data-slot="button"`, and their `classNames` keys merge onto the Button).
 */
const PHONE: Partial<Record<keyof typeof SLOTS, string>> = { prev: phone.center, next: phone.center, download: phone.center, close: phone.center, image: phone.image };
const own = (part: keyof typeof SLOTS, slot: string): string => PHONE[part] ?? (base as Record<string, string>)[slot] ?? "";
/** Each part's classes: the spec's (or the phone's own), with the product's `classNames` for its slot over them. */
const parts = (extra: Partial<Record<FileViewerSlot, string>>) =>
  Object.fromEntries(Object.entries(SLOTS).map(([part, slot]) => [part, nativeClasses(own(part as keyof typeof SLOTS, slot), extra[slot])])) as Record<keyof typeof SLOTS, string>;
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

/** Without `onDownload`, the phone hands only a web link to the OS (its browser downloads it), never another scheme a file's URL carried. */
const OPENABLE = /^https?:/i;
/** With `zoomable` on iOS, how far the system's pinch may zoom past the fitted image (the web's highest level, 400%); it springs back to fitted below it. */
const ZOOM_MAX = 4;

/** A FileViewer part, by its `data-slot`, and the header's buttons, whose `classNames` keys merge onto the kit's Button. */
export type FileViewerSlot = keyof typeof fileViewerSpec.slots | "file-viewer-prev" | "file-viewer-next" | "file-viewer-download" | "file-viewer-close";

export interface FileViewerProps extends RootProps {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the viewer holds its own, starting closed. */
  open?: boolean;
  /** Every open and close: the close button, the handle, Android's back and the screen reader's escape. */
  onOpenChange?: (open: boolean) => void;
  /** The file to show: its name, URL, content type and size in bytes. With `items`, the one the viewer opens at. */
  file: FileViewerFile;
  /** Download was pressed, with the file shown. Left out, a web link (http, https) is handed to the OS. */
  onDownload?: (file: FileViewerFile) => void;
  /** Several files to step through (the buttons and "2 of 5"). Left out, the viewer shows `file` alone. */
  items?: FileViewerFile[];
  /** Which of `items` is shown, when the app holds it (with `onIndexChange`). Left out, the viewer starts at `file`'s place in `items`. */
  index?: number;
  /** Called with the index a step leaves. */
  onIndexChange?: (index: number) => void;
  /**
   * The fuller header: an icon tile for the file's family before the name, and a hint under the no-preview text. The labelled Download and the
   * divider are not drawn on the phone (the sheet's header is narrow, and the no-preview state already has a labelled Download).
   */
  detailed?: boolean;
  /**
   * An image can be zoomed: on iOS with the system's pinch (React Native's ScrollView zoom), from fitted to 400%, and dragged while zoomed;
   * another file, or closing, starts fitted. Android's ScrollView has no zoom, so there the image stays fitted. No zoom buttons are drawn.
   */
  zoomable?: boolean;
  /** Classes over the viewer inside the sheet, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`. */
  classNames?: Partial<Record<FileViewerSlot, string>>;
  style?: ViewStyle;
  /** This viewer's built-in text over the tree's and the English defaults. */
  strings?: Partial<KitStrings["file-viewer"]>;
}

/**
 * The phone's FileViewer: the Dialog's bottom sheet holding the file's name and meta, an image previewed, and for anything else (or an
 * image that will not load) the no-preview state with Download. A PDF or a video is not previewed on the phone (React Native draws neither).
 * With `items`, the header's buttons step between files; with `zoomable`, an image pinches to zoom on iOS.
 */
export function FileViewer({ open, onOpenChange, file, items, index, onIndexChange, testID, nativeID, accessibilityLabel, ...rest }: FileViewerProps) {
  const [isOpen = false, setOpen] = useControllable(open, onOpenChange);
  const list = items && items.length > 0 ? items : [file];
  const [at, setAt] = useControllable(index, onIndexChange);
  const start = Math.max(0, list.findIndex((f) => f.url === file.url && f.name === file.name));
  const current = Math.min(Math.max(at ?? start, 0), list.length - 1);
  return (
    <Dialog open={isOpen} onOpenChange={setOpen} nativeID={nativeID} accessibilityLabel={accessibilityLabel}>
      <DialogContent testID={testID} accessibilityLabel={(list[current] ?? file).name}>
        <Viewer {...rest} testID={testID} list={list} current={current} file={list[current] ?? file} onStep={(next) => setAt(next)} />
      </DialogContent>
    </Dialog>
  );
}

type ViewerProps = Omit<FileViewerProps, "open" | "onOpenChange" | "items" | "index" | "onIndexChange" | "nativeID" | "accessibilityLabel"> & { list: FileViewerFile[]; current: number; onStep: (next: number) => void };

/** The sheet's insides, below its root so the close button reaches the sheet's own close. */
function Viewer({ file, list, current, onStep, onDownload, detailed = false, zoomable = false, testID, className, classNames, style, strings }: ViewerProps) {
  const s = useStrings("file-viewer", strings);
  const { os } = useTheme();
  const locale = useLocale();
  const rtl = useDirection() === "rtl";
  const close = useSheetClose();
  const part = (name: string) => partId(testID, "file-viewer", name);
  const several = list.length > 1;
  const step = (by: -1 | 1) => {
    const next = current + by;
    if (next >= 0 && next < list.length) onStep(next);
  };

  // A screen reader starts at the file's name when the sheet opens, as at a dialog's title.
  const heading = useRef<Text>(null);
  useEffect(() => {
    const node = Platform.OS === "web" || !heading.current ? null : findNodeHandle(heading.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  }, []);

  const [failed, setFailed] = useState<string | null>(null);
  const broken = failed === file.url;
  const mime = (file.type.split(";")[0] ?? "").trim().toLowerCase();
  const image = mime.startsWith("image/") ? fileUrlFor(file.url, "image") : undefined;

  const count = new Intl.NumberFormat(locale);
  const position = s("position", { n: count.format(current + 1), m: count.format(list.length) });
  const type = fileTypeLabel(file.name, file.type);
  const size = formatFileSize(file.size, locale);
  const meta = type && size ? s("meta", { type, size }) : type || size;
  // A step is said with where it lands.
  useAnnounce(several && s("withDetail", { label: file.name, detail: position }));

  const href = OPENABLE.test(file.url.trim()) ? file.url.trim() : undefined;
  const canDownload = !!onDownload || !!href;
  const download = () => {
    if (onDownload) onDownload(file);
    else if (href) void Linking.openURL(href).catch(() => {});
  };

  const p = parts(classNames ?? {});
  const empty = splitType(p.empty);
  const emptyGlyph = splitType(p.emptyGlyph);
  const iconGlyph = splitType(p.iconGlyph);

  return (
    <View testID={part("root")} {...slotProps("file-viewer")} className={nativeClasses(p.root, className)} style={style}>
      <View testID={part("header")} {...slotProps("file-viewer-header")} className={p.header}>
        {detailed ? (
          <View testID={part("icon")} {...slotProps("file-viewer-icon")} className={p.tile}>
            <PartClasses.Provider value={{ icon: { slot: "file-viewer-icon-glyph", className: iconGlyph.view, colorClassName: iconGlyph.text, testID: part("iconGlyph") } }}>
              <Icon name={attachmentGlyph[familyOf(file)]} />
            </PartClasses.Provider>
          </View>
        ) : null}
        <View {...slotProps("file-viewer-titles")} className={p.titles}>
          <Text ref={heading} testID={part("name")} {...slotProps("file-viewer-name")} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={p.name}>
            {file.name}
          </Text>
          {meta ? (
            <Text testID={part("meta")} {...slotProps("file-viewer-meta")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={p.meta}>
              {meta}
            </Text>
          ) : null}
        </View>
        {several ? (
          <View testID={part("stepper")} {...slotProps("file-viewer-stepper")} className={p.stepper}>
            <Button size="icon-sm" variant="ghost" accessibilityLabel={s("previous")} disabled={current === 0} className={p.prev} onPress={() => step(-1)}>
              <Icon name={rtl ? "chevron-right" : "chevron-left"} />
            </Button>
            <Text testID={part("counter")} {...slotProps("file-viewer-counter")} maxFontSizeMultiplier={fontScale.chrome} className={p.counter}>
              {position}
            </Text>
            <Button size="icon-sm" variant="ghost" accessibilityLabel={s("next")} disabled={current === list.length - 1} className={p.next} onPress={() => step(1)}>
              <Icon name={rtl ? "chevron-left" : "chevron-right"} />
            </Button>
          </View>
        ) : null}
        {canDownload ? (
          <Button size="icon" variant="ghost" accessibilityLabel={s("download")} className={p.download} onPress={download}>
            <Icon name="download" />
          </Button>
        ) : null}
        <Button size="icon" variant="ghost" accessibilityLabel={s("close")} className={p.close} onPress={() => close()}>
          <Icon name="x" />
        </Button>
      </View>
      <View testID={part("body")} {...slotProps("file-viewer-body")} className={p.body}>
        {image && !broken ? (
          zoomable && os === "ios" ? (
            // The system's zoom: pinch, drag while zoomed, and the spring back. A new file is a new ScrollView, so it starts fitted.
            <ScrollView key={file.url} className={phone.zoom} minimumZoomScale={1} maximumZoomScale={ZOOM_MAX} bouncesZoom centerContent showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
              <Image testID={part("image")} {...slotProps("file-viewer-image")} source={{ uri: image }} resizeMode="contain" accessibilityRole="image" accessibilityLabel={file.name} className={p.image} onError={() => setFailed(file.url)} />
            </ScrollView>
          ) : (
            <Image key={file.url} testID={part("image")} {...slotProps("file-viewer-image")} source={{ uri: image }} resizeMode="contain" accessibilityRole="image" accessibilityLabel={file.name} className={p.image} onError={() => setFailed(file.url)} />
          )
        ) : (
          <View testID={part("empty")} {...slotProps("file-viewer-empty")} className={empty.view}>
            <PartClasses.Provider value={{ icon: { slot: "file-viewer-empty-icon", className: emptyGlyph.view, colorClassName: emptyGlyph.text, testID: part("emptyIcon") } }}>
              <Icon name="file" />
            </PartClasses.Provider>
            <Text testID={part("emptyText")} {...slotProps("file-viewer-empty-text")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(p.emptyText, empty.text)}>
              {s("noPreview")}
            </Text>
            {detailed && canDownload ? (
              <Text testID={part("emptyHint")} {...slotProps("file-viewer-empty-hint")} maxFontSizeMultiplier={fontScale.content} className={p.emptyHint}>
                {s("noPreviewHint")}
              </Text>
            ) : null}
            {canDownload ? (
              <Button variant="secondary" className={phone.center} onPress={download}>
                <Icon name="download" />
                {s("download")}
              </Button>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}
