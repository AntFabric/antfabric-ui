import { defineRecipe } from "../../recipe";

/**
 * The phone's bottom sheet, which its Dialog and AlertDialog parts draw (`packages/react-native/src/lib/modal.tsx`): the scrim (`root`), the
 * sheet and its handle, the title, the description (`body`), the error line, the home inset and the keyboard stand-in. Web and desktop draw
 * both from their 2.0 specs (`variants/overlays/dialog.ts`, `alert-dialog.ts`); 1.2's web parts and the stacked stand-in are gone
 * (MISSING_COMPONENTS §4 item 3). The title's face, weight and tracking are the web's on the phone (item 43); only its line height is the sheet's.
 */
export const dialog = defineRecipe({
  parts: ["root", "sheet", "handle", "title", "body", "error", "errorIcon", "errorText", "home", "keyboard", "keyboardLabel"],
  styles: {
    root: { base: { bg: "$color.background.scrim.default", font: "$font.family.sans" } },
    sheet: { on: ["mobile"], base: { bg: "$color.background.card", paddingX: "$space.gutter.pane", radiusTop: "$radius.sheet" } },
    handle: { on: ["mobile"], base: { width: "$sheet.grabberWidth", height: "$sheet.grabberHeight", radius: "$radius.pill", bg: "$color.border.muted" } },
    title: {
      base: { font: "$font.family.display", size: "$font.size.lead", line: "$font.lineHeight.lead", weight: "$font.weight.bold", tracking: "$font.letterSpacing.tight", fg: "$color.text.strong" },
      platforms: { mobile: { base: { line: "$sheet.titleLineHeight" } } }, // idiom: the sheet's title line
    },
    body: {
      base: { size: "$font.size.bodySm", fg: "$color.text.muted" },
      platforms: { mobile: { base: { line: "$font.lineHeight.bodySm", weight: "$font.weight.normal", marginBottom: "$dialog.bodyGap" } } },
    },
    error: { base: { radius: "$radius.control", bg: "$color.background.danger.soft", fg: "$color.text.danger" } },
    errorIcon: { base: { square: "$size.icon.md" } },
    errorText: {
      base: { size: "$font.size.bodySm", line: "$font.lineHeight.bodySm", weight: "$font.weight.medium" },
      // On the phone the words carry the colour themselves; on the web they inherit it from the box.
      platforms: { mobile: { base: { fg: "$color.text.danger" } } },
    },
    home: { on: ["mobile"], base: { height: "$size.layout.homeIndicator" } },
    keyboard: { on: ["mobile"], base: { bg: "$color.background.muted", borderTopWidth: "$border.width.hairline", borderTopColor: "$color.border.subtle" } },
    keyboardLabel: { on: ["mobile"], base: { size: "$font.size.caption", weight: "$font.weight.normal", fg: "$color.text.faint" } },
  },
});
