/**
 * The composed scenes the docs draw a checkbox, a switch and a radio with: a horizontal `Field` around the control, its words in a `FieldContent`
 * (`FieldLabel`, `FieldDescription`), written from the flat props 1.2's Checkbox, Switch and RadioGroup took (`label`, `description`, `icon`,
 * `options`), so an example reads as the row it draws. Every composition here is the parts a product writes by hand; nothing in a kit reads
 * these helpers.
 */
import type { Scene } from "./types";

/** A scene of one of a component's parts (`field.label`), or of its root drawn bare (`checkbox`). */
const part = (use: string, props?: Record<string, unknown>, children?: Scene[]): Scene => ({
  el: "component",
  use,
  ...(props && Object.keys(props).length ? { props } : {}),
  ...(children?.length ? { children } : {}),
});

/** What 1.2's Checkbox and Switch drew beside the control. */
export interface ChoiceWords {
  label: string;
  description?: string;
  /** A switch's leading glyph (a lucide name). */
  icon?: string;
}

const content = (w: ChoiceWords): Scene =>
  part("field.content", {}, [part("field.label", { children: w.label }), ...(w.description ? [part("field.description", { children: w.description })] : [])]);

/** A checkbox in its row: the box, then the label and the description. `disabled` fades the label too, as the field's `disabled` does. */
export function checkboxField(w: ChoiceWords, box: Record<string, unknown> = {}, field: Record<string, unknown> = {}): Scene {
  return part("field", { orientation: "horizontal", ...(box.disabled ? { disabled: true } : {}), ...field }, [part("checkbox", box), content(w)]);
}

/** A switch in its row: an optional glyph, the label and the description, then the track at the end. */
export function switchField(w: ChoiceWords, track: Record<string, unknown> = {}, field: Record<string, unknown> = {}): Scene {
  return part("field", { orientation: "horizontal", className: "items-center", ...(track.disabled ? { disabled: true } : {}), ...field }, [
    ...(w.icon ? [{ el: "icon" as const, icon: w.icon, props: { className: "size-icon-md text-muted-foreground mobile:size-icon-default" } }] : []),
    content(w),
    part("switch", track),
  ]);
}

/** One radio in its row: the ring, then the label and the description. */
export function radioField(value: string, w: ChoiceWords, item: Record<string, unknown> = {}): Scene {
  return part("field", { orientation: "horizontal", ...(item.disabled ? { disabled: true } : {}) }, [part("radio-group.item", { value, ...item }), content(w)]);
}

/** What 1.2's RadioGroup took for an option. */
export interface ChoiceOption {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
  /** `cards` only: a picture at the top of the card. */
  preview?: Scene;
  /** `cards` only: the chips after the label. */
  tags?: { label: string; tone?: string }[];
}

/** The items of a group, as 1.2's `options` drew them: a ring and its words per row, a pill, or a card with its parts. */
export function radioItems(options: ChoiceOption[], appearance: "list" | "pills" | "cards" = "list"): Scene[] {
  if (appearance === "pills") return options.map((o) => part("radio-group.item", { value: o.key, ...(o.disabled ? { disabled: true } : {}), children: o.label }));
  if (appearance === "cards")
    return options.map((o) =>
      part("radio-group.item", { value: o.key, ...(o.disabled ? { disabled: true } : {}) }, [
        ...(o.preview ? [part("radio-group.cardPreview", {}, [o.preview])] : []),
        part("radio-group.cardHead", {}, [
          part("radio-group.cardLabel", { children: o.label }),
          ...(o.tags?.length ? [part("radio-group.cardTags", {}, o.tags.map((g) => part("tag", { children: g.label, ...(g.tone ? { tone: g.tone } : {}), size: "sm" })))] : []),
        ]),
        ...(o.description ? [part("radio-group.cardDescription", { children: o.description })] : []),
      ]),
    );
  return options.map((o) => radioField(o.key, { label: o.label, description: o.description }, o.disabled ? { disabled: true } : {}));
}

/** A group's props as 1.2's RadioGroup took them: the chosen key, the appearance, and its options as the items' children. */
export function radioGroupProps(p: { options: ChoiceOption[]; value?: string; appearance?: "list" | "pills" | "cards"; disabled?: boolean; label?: string }): Record<string, unknown> {
  return {
    ...(p.value !== undefined ? { value: p.value } : {}),
    ...(p.appearance && p.appearance !== "list" ? { appearance: p.appearance } : {}),
    ...(p.disabled ? { disabled: true } : {}),
    ...(p.label ? { "aria-label": p.label } : {}),
    children: radioItems(p.options, p.appearance),
  };
}
