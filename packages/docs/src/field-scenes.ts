/**
 * The composed scenes the docs draw a text field with: `Field` > `FieldHeader` (`FieldLabel`, `FieldTag`) + `InputGroup` (`Icon`,
 * `InputGroupText`, `InputGroupInput`, `InputGroupAddon`) + `FieldFooter` (`FieldError` or `FieldDescription`, `FieldCounter`), written from the
 * flat props 1.2's TextField took, so an example reads as the field it draws. Every composition here is the parts a product writes by hand;
 * nothing in a kit reads these helpers.
 */
import type { Scene } from "./types";

/** The flat props 1.2's TextField and FormField took, as the docs' compositions still say them. */
export interface TextFieldScene {
  label?: string;
  /** A one-word pill beside the label. */
  tag?: string;
  /** Draws a "Required" pill when no `tag` is given, and sets `aria-required`. */
  required?: boolean;
  hideLabel?: boolean;
  value?: string;
  placeholder?: string;
  type?: string;
  name?: string;
  autoComplete?: string;
  inputMode?: string;
  prefix?: string;
  leadingIcon?: string;
  /** Scenes drawn at the end of the box. */
  trailing?: Scene[];
  /** A Show button at the end of the box (the app flips `type` and the words when it is pressed). */
  reveal?: boolean;
  helper?: string;
  error?: string;
  invalid?: boolean;
  maxLength?: number;
  size?: "lg" | "sm";
  disabled?: boolean;
  readOnly?: boolean;
  focused?: boolean;
}

/** A scene of one of a component's parts (`field.label`), or of its root drawn bare (`field.root`). */
const part = (use: string, props?: Record<string, unknown>, children?: Scene[]): Scene => ({
  el: "component",
  use,
  ...(props && Object.keys(props).length ? { props } : {}),
  ...(children?.length ? { children } : {}),
});

/** The box and its input, as the docs draw a text field's. */
export function inputGroupScenes(p: TextFieldScene = {}): Scene[] {
  const input: Record<string, unknown> = {
    type: p.type ?? "text",
    defaultValue: p.value ?? "",
    placeholder: p.placeholder ?? "",
    ...(p.name && { name: p.name }),
    ...(p.autoComplete && { autoComplete: p.autoComplete }),
    ...(p.inputMode && { inputMode: p.inputMode }),
    ...(p.disabled && { disabled: true }),
    ...(p.readOnly && { readOnly: true }),
    ...((p.maxLength ?? 0) > 0 && { maxLength: p.maxLength }),
  };
  const reveal = p.reveal && p.type === "password";
  const trailing: Scene[] = [
    ...(p.trailing ?? []),
    ...(reveal ? [part("input-group.button", { "aria-label": "Show password", ...(p.disabled && { disabled: true }), children: "Show" })] : []),
  ];
  return [
    ...(p.leadingIcon ? [{ el: "icon" as const, icon: p.leadingIcon }] : []),
    ...(p.prefix ? [part("input-group.text", { children: p.prefix })] : []),
    part("input-group.input", input),
    ...(trailing.length ? [part("input-group.addon", {}, trailing)] : []),
  ];
}

/**
 * A text field as a Field's props: `{ required, invalid, disabled, children }`, the children being the header, the box and the footer 1.2's
 * TextField drew (the footer holds the error while it is invalid and has one, else the helper, and the counter at its end).
 */
export function textFieldProps(p: TextFieldScene = {}): Record<string, unknown> {
  const showError = !!p.invalid && !!p.error;
  const counter = (p.maxLength ?? 0) > 0;
  const header: Scene[] = [...(p.label ? [part("field.label", { children: p.label })] : []), ...(p.tag || p.required ? [part("field.tag", p.tag ? { children: p.tag } : {})] : [])];
  const footer: Scene[] = [
    ...(showError ? [part("field.error", { children: p.error })] : p.helper ? [part("field.description", { children: p.helper })] : []),
    ...(counter ? [part("field.counter", { current: (p.value ?? "").length, max: p.maxLength })] : []),
  ];
  return {
    ...(p.required && { required: true }),
    ...(p.invalid && { invalid: true }),
    ...(p.disabled && { disabled: true }),
    children: [
      ...(header.length ? [part("field.header", p.hideLabel ? { hideLabel: true } : {}, header)] : []),
      part("input-group.root", { ...(p.size === "sm" && { size: "sm" }), ...(p.focused && { focused: true }), ...(p.invalid && { invalid: true }), ...(p.disabled && { disabled: true }), ...(p.readOnly && { readOnly: true }) }, inputGroupScenes(p)),
      ...(footer.length ? [part("field.footer", {}, footer)] : []),
    ],
  };
}

/** A text field drawn by `Field`, as a scene (the 1.2 `use: "text-field"` scene it replaces, in its own box). */
export const textField = (p: TextFieldScene = {}): Scene => ({ el: "component", use: "field", props: textFieldProps(p) });

/**
 * What 1.2's TextField drew before a scene said anything: the label, the placeholder, the prefix and the helper its docs gave as samples.
 * A scene, an example, a matrix row and a flow frame are written over it, as they were over 1.2's props.
 */
export const TEXT_FIELD_REST: TextFieldScene = {
  label: "Channel name",
  placeholder: "launch-plan",
  prefix: "#",
  helper: "Lower case, no spaces. We will tidy it for you.",
};

/** A text field over the rest, as a scene: what `{ use: "text-field", props }` drew in 1.2. */
export const textFieldAtRest = (p: TextFieldScene = {}): Scene => textField({ ...TEXT_FIELD_REST, ...p });

/** What 1.2's FormField took around one control. */
export interface FormFieldScene {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  hideLabel?: boolean;
  /** The one control, as a scene (a Select, a SearchField, a Switch), or a text field's props (drawn in a Field of its own, as a TextField was). */
  control: Scene | TextFieldScene;
}

const isScene = (c: Scene | TextFieldScene): c is Scene => "el" in c;

/** A control inside a Field, as a Field's props: the header with the label and the required pill, the description, the control, the error. */
export function formFieldProps(p: FormFieldScene): Record<string, unknown> {
  return {
    ...(p.required && { required: true }),
    children: [
      part("field.header", p.hideLabel ? { hideLabel: true } : {}, [part("field.label", { children: p.label }), ...(p.required ? [part("field.tag")] : [])]),
      ...(p.description ? [part("field.description", { children: p.description })] : []),
      isScene(p.control) ? p.control : textField(p.control),
      ...(p.error ? [part("field.error", { children: p.error })] : []),
    ],
  };
}
