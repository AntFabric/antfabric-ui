/**
 * What FileViewer needs to say about a file and to decide what it may do with its URL, the same on every platform: its size in the reader's
 * locale, a short type name, and whether a URL may be drawn in an img, an iframe or a download link. No fetching: a URL is only ever checked
 * by its scheme.
 */

/** The decimal units a size is written in, smallest first (`Intl.NumberFormat`'s sanctioned unit names). */
const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/**
 * A size in bytes as a reader writes it, in decimal units: `2400000` → `"2.4 MB"`, `512` → `"512 byte"` (`Intl`'s own unit words, in the
 * locale). One decimal under ten of a unit, none above. Not a finite size of zero or more, it is `""`.
 */
export function formatFileSize(bytes: number | undefined, locale: string): string {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) return "";
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit++;
  }
  const digits = unit > 0 && value < 10 ? 1 : 0;
  try {
    return new Intl.NumberFormat(locale, { style: "unit", unit: UNITS[unit], unitDisplay: "short", maximumFractionDigits: digits }).format(value);
  } catch {
    return new Intl.NumberFormat(undefined, { style: "unit", unit: UNITS[unit], unitDisplay: "short", maximumFractionDigits: digits }).format(value);
  }
}

/**
 * A short type name for a file's meta line: the name's extension in capitals (`"Q4 plan.pdf"` → `"PDF"`), else the content type's subtype
 * when it is short (`image/png` → `"PNG"`), else the content type as given. The file's own data, never a word of the kit's.
 */
export function fileTypeLabel(name: string, type: string): string {
  const ext = /\.([a-z0-9]{1,6})$/i.exec(name.trim())?.[1];
  if (ext) return ext.toUpperCase();
  const sub = /^[\w.+-]+\/(?:x-)?([\w.+-]+)/i.exec(type.trim())?.[1]?.replace(/\+.*$/, "");
  if (sub && sub.length <= 6) return sub.toUpperCase();
  return type.trim();
}

/** What a URL is about to be used for: drawn in an `img`, in an `iframe`, played in a `video` or `audio` element, or followed by a download link. */
export type FileUrlUse = "image" | "frame" | "media" | "link";

/**
 * The URL when it may be used for `use`, else `undefined`: a relative path, `http:`, `https:` or `blob:`; a `data:` URL only as an image
 * (`data:image/…`) in an img, a PDF (`data:application/pdf`) in an iframe, a video or a sound (`data:video/…`, `data:audio/…`) in a media
 * element, and anything in a download link. Every other scheme (`javascript:`, `file:`, an app's own) is refused, so the viewer never runs
 * or opens what a file's URL might carry.
 */
export function fileUrlFor(url: string, use: FileUrlUse): string | undefined {
  const href = url.trim();
  if (!href) return undefined;
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(href)?.[1]?.toLowerCase();
  if (scheme === undefined || scheme === "http" || scheme === "https" || scheme === "blob") return href;
  if (scheme !== "data") return undefined;
  if (use === "image") return /^data:image\//i.test(href) ? href : undefined;
  if (use === "frame") return /^data:application\/pdf[;,]/i.test(href) ? href : undefined;
  if (use === "media") return /^data:(?:video|audio)\//i.test(href) ? href : undefined;
  return href;
}
