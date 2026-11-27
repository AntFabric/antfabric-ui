import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { defineVariants, fieldChoiceSheet, fieldSpec, StringsProvider, useStrings, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Label as LabelPrimitive } from "../../primitives/label";

const field = defineVariants(fieldSpec, { merge: cn });
const { "choice-checkbox": CHECKBOX_ROW, "choice-radio": RADIO_ROW, "choice-radio-label": RADIO_LABEL } = defineVariants(fieldChoiceSheet, { merge: cn })();

/** What a horizontal row adds, and its label, for the control the row is for (`fieldChoiceSheet`). */
const ROW: Record<FieldChoice, string | undefined> = { checkbox: CHECKBOX_ROW, switch: undefined, radio: RADIO_ROW };
const LABEL_FOR: Record<FieldChoice, string | undefined> = { checkbox: undefined, switch: undefined, radio: RADIO_LABEL };

/** A horizontal field's label: one step larger on the phone. */
const { "field-label": HORIZONTAL_LABEL } = field({ orientation: "horizontal" });

/** The control a horizontal row is for: a Field reads it from its children (`fieldChoice` on Checkbox, Switch and RadioGroupItem). */
export type FieldChoice = "checkbox" | "switch" | "radio";

/** The spec's classes, one string per part, for a vertical field. A horizontal one changes only its root and its label (`field({ orientation })`). */
const {
  field: ROOT,
  "field-header": HEADER,
  "field-label": LABEL,
  "field-tag": TAG,
  "field-description": DESCRIPTION,
  "field-error": ERROR,
  "field-error-icon": ERROR_ICON,
  "field-error-text": ERROR_TEXT,
  "field-content": CONTENT,
  "field-footer": FOOTER,
  "field-counter": COUNTER,
} = field();

/** The pill's line height as 1.2 wrote it (a ratio no type role has). */
const TAG_LINE = "leading-[1.2]";
/** A row of the footer shares its width: the description and the error take what the counter leaves. */
const GROW = "grow";
/** Out of sight, in reach of a screen reader. */
const SR_ONLY = "sr-only";

type Wired = "description" | "error" | "counter";

export type FieldOrientation = "vertical" | "horizontal";

/** What a control inside a Field reads: the ids to wire up and what the field says about it. */
export interface FieldContextValue {
  /** The control's `id`: the label's `for` points at it. */
  id: string;
  /** The label's `id`, for a control that is not a native field (a listbox, a radio group) and names itself with `aria-labelledby`. */
  labelId: string;
  /** The ids of the description, the error and the counter that are drawn, for `aria-describedby`. */
  describedBy: string | undefined;
  /** The ids each of those parts takes. */
  descriptionId: string;
  errorId: string;
  counterId: string;
  /** An error is showing, or the field was given `invalid`: `aria-invalid`. */
  invalid: boolean;
  /** `aria-required`. */
  required: boolean;
  /** The label is faint. The control keeps its own `disabled`. */
  disabled: boolean;
  /** `horizontal` for a row of a control and its words (a checkbox, a switch, a radio). */
  orientation: FieldOrientation;
  /** The control a horizontal row is for, when the Field can tell. */
  choice: FieldChoice | undefined;
  /** A part tells the field it is drawn (a description, an error, a counter), for a composition the field cannot read from its children. */
  register: (part: Wired) => () => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);
const FooterContext = createContext(false);

/**
 * The Field this control sits in, or `null` when it sits in none. Input and InputGroupInput, SearchField, Select, Checkbox, Switch, Textarea
 * and RadioGroup read it; a product's own control can too, to take the same `id`, `aria-describedby`, `aria-invalid` and `aria-required`.
 */
export function useFormField(): FieldContextValue | null {
  return useContext(FieldContext);
}

/** Joins ids for `aria-describedby`, leaving out the empty ones; `undefined` when none is left. */
export function joinIds(...ids: (string | false | null | undefined)[]): string | undefined {
  const out = ids.filter(Boolean).join(" ");
  return out || undefined;
}

/** Whether a part of this type is drawn anywhere in the children: what the description and the error are for `aria-describedby`. */
function drawn(children: ReactNode, type: unknown): boolean {
  let found = false;
  Children.forEach(children, (child) => {
    if (found || !isValidElement(child)) return;
    if (child.type === type) found = true;
    else found = drawn((child.props as { children?: ReactNode }).children, type);
  });
  return found;
}

/** The control a row is for: the first descendant whose type names itself (`fieldChoice`). */
function choiceOf(children: ReactNode): FieldChoice | undefined {
  let found: FieldChoice | undefined;
  Children.forEach(children, (child) => {
    if (found || !isValidElement(child)) return;
    const own = (child.type as { fieldChoice?: FieldChoice }).fieldChoice;
    found = own ?? choiceOf((child.props as { children?: ReactNode }).children);
  });
  return found;
}

export interface FieldProps extends ComponentProps<"div"> {
  /** The parts and the control: a FieldHeader, a control (an InputGroup, a Select, a Switch), a FieldDescription or a FieldError, a FieldCounter. */
  children?: ReactNode;
  /** Marks the control `aria-invalid`. Left out, a field that draws a FieldError is invalid. */
  invalid?: boolean;
  /** Marks the control `aria-required`. A FieldTag with no words says "Required". */
  required?: boolean;
  /** The label goes faint. Disable the control itself too. */
  disabled?: boolean;
  /** `vertical` is the column of the label, the control, the description and the error. `horizontal` is a row for a control that carries its words beside it (a checkbox, a switch, a radio): the control and a FieldContent of the label and the description; the row is the control's own field, with its own ids, even inside another Field. */
  orientation?: FieldOrientation;
  /** Classes over the root, merged over the field's own. */
  className?: string;
  /** The built-in text of the field's parts (the word "Required", the counter) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
}

/**
 * The column around one control: the label, the description, the error, and the wiring that makes them true for a screen reader. The label is
 * a real label for the control, the description, the error and the counter are what it is described by, and an error marks it invalid.
 *
 *   <Field>
 *     <FieldHeader><FieldLabel>Channel name</FieldLabel></FieldHeader>
 *     <InputGroup><InputGroupInput placeholder="launch-plan" /></InputGroup>
 *     <FieldDescription>Lower case, no spaces.</FieldDescription>
 *   </Field>
 */
export function Field({ invalid, required = false, disabled = false, orientation = "vertical", className, children, strings, ...props }: FieldProps) {
  const base = useId();
  const parent = useFormField();
  // The parts a composition draws, read from its children (what server rendering can see) and from the parts themselves once mounted (what a
  // wrapper component hides from the children).
  const [told, setTold] = useState<ReadonlySet<Wired>>(new Set());
  const register = useCallback((part: Wired) => {
    setTold((now) => (now.has(part) ? now : new Set(now).add(part)));
    return () => setTold((now) => (now.has(part) ? new Set([...now].filter((p) => p !== part)) : now));
  }, []);
  const description = drawn(children, FieldDescription) || told.has("description");
  const error = drawn(children, FieldError) || told.has("error");
  const counter = drawn(children, FieldCounter) || told.has("counter");
  const row = orientation === "horizontal" ? choiceOf(children) : undefined;
  const value: FieldContextValue = {
    id: `${base}-control`,
    labelId: `${base}-label`,
    describedBy: joinIds(description && `${base}-description`, error && `${base}-error`, counter && `${base}-counter`),
    descriptionId: `${base}-description`,
    errorId: `${base}-error`,
    counterId: `${base}-counter`,
    invalid: invalid ?? error,
    required,
    disabled,
    orientation,
    choice: row,
    register,
  };
  const root = (
    <div data-slot="field" className={cn(field({ orientation }).field, row && ROW[row], className)} {...props}>
      {children}
    </div>
  );
  // A Field inside a Field is a plain column: what is inside takes the outer field's wiring. A horizontal one is a control's own row: it wires
  // its own label and description to its own control. Its words reach the parts as the tree's.
  const wired = parent && orientation === "vertical" ? root : <FieldContext.Provider value={value}>{root}</FieldContext.Provider>;
  return <StringsProvider strings={strings ? { field: strings } : undefined}>{wired}</StringsProvider>;
}

export interface FieldHeaderProps extends ComponentProps<"div"> {
  /** The words of the row: a FieldLabel, and a FieldTag at its end. */
  children?: ReactNode;
  /** Keep the label for screen readers but do not draw it, when a heading above already asks. */
  hideLabel?: boolean;
  className?: string;
}

/** The row of the label and its tag. */
export function FieldHeader({ hideLabel = false, className, ...props }: FieldHeaderProps) {
  return <div data-slot="field-header" className={cn(hideLabel ? SR_ONLY : HEADER, className)} {...props} />;
}

export interface FieldLabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /** The field's name. */
  children?: ReactNode;
  /** The id of the control it names. Inside a Field it is the field's. */
  htmlFor?: string;
  className?: string;
}

/** The field's name: a `<label>` for the control inside the Field, which a press on it focuses (or toggles). Built on Label. */
export function FieldLabel({ className, ...props }: FieldLabelProps) {
  const f = useFormField();
  return <LabelPrimitive.Root data-slot="field-label" id={f?.labelId} htmlFor={f?.id} data-disabled={f?.disabled ? "true" : undefined} className={cn(f?.orientation === "horizontal" ? cn(HORIZONTAL_LABEL, f.choice && LABEL_FOR[f.choice]) : LABEL, className)} {...props} />;
}

export interface FieldTagProps extends ComponentProps<"span"> {
  /** The word: "Optional", "Beta". Left out, it says "Required" and is hidden from screen readers, as the control's `aria-required` says it. */
  children?: ReactNode;
  className?: string;
  /** This part's built-in text (the word "Required") over the field's, the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
}

/** The pill beside the label. */
export function FieldTag({ children, className, strings, ...props }: FieldTagProps) {
  const s = useStrings("field", strings);
  return (
    <span data-slot="field-tag" aria-hidden={children === undefined ? true : undefined} className={cn(TAG, TAG_LINE, className)} {...props}>
      {children ?? s("required")}
    </span>
  );
}

export interface FieldDescriptionProps extends ComponentProps<"p"> {
  /** One clause under the control. */
  children?: ReactNode;
  className?: string;
}

/** The helper line. It is read after the control's name. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  const f = useFormField();
  const register = f?.register;
  useEffect(() => register?.("description"), [register]);
  const footer = useContext(FooterContext);
  return <p id={f?.descriptionId} data-slot="field-description" className={cn(DESCRIPTION, footer && GROW, className)} {...props} />;
}

export interface FieldErrorProps extends ComponentProps<"div"> {
  /** What is wrong and how to fix it: a sentence. Said once, politely, when it arrives. */
  children?: ReactNode;
  className?: string;
}

/** What is wrong, with its icon. It marks the field invalid and is announced once when it arrives. */
export function FieldError({ children, className, ...props }: FieldErrorProps) {
  const f = useFormField();
  const register = f?.register;
  useEffect(() => register?.("error"), [register]);
  const footer = useContext(FooterContext);
  // A message that arrives is said once; a region that mounts holding its text is not read.
  const said = typeof children === "string" ? children : "";
  useEffect(() => {
    if (said) announce(said);
  }, [said]);
  return (
    <div id={f?.errorId} data-slot="field-error" className={cn(ERROR, footer && GROW, className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: "field-error-icon", className: ERROR_ICON } }}>
        <Icon name="circle-alert" />
      </PartClasses.Provider>
      <span data-slot="field-error-text" className={ERROR_TEXT}>
        {children}
      </span>
    </div>
  );
}

export interface FieldContentProps extends ComponentProps<"div"> {
  /** The FieldLabel and the FieldDescription, one above the other. */
  children?: ReactNode;
  className?: string;
}

/** The column of a horizontal field's label and description, beside its control. */
export function FieldContent({ className, ...props }: FieldContentProps) {
  return <div data-slot="field-content" className={cn(CONTENT, className)} {...props} />;
}

export interface FieldFooterProps extends ComponentProps<"div"> {
  /** The FieldDescription or the FieldError, and the FieldCounter. */
  children?: ReactNode;
  className?: string;
}

/** The row under a control: the description or the error takes the width, the counter sits at the end. */
export function FieldFooter({ className, ...props }: FieldFooterProps) {
  return (
    <FooterContext.Provider value>
      <div data-slot="field-footer" className={cn(FOOTER, className)} {...props} />
    </FooterContext.Provider>
  );
}

/** How long typing must pause before the characters left are said. */
const SAID_MS = 600;

export interface FieldCounterProps extends Omit<ComponentProps<"span">, "children"> {
  /** How many characters are typed. */
  current: number;
  /** The limit. Cap the input with its own `maxLength`. */
  max: number;
  className?: string;
  /** This part's built-in text (the count, what is said near the limit) over the field's, the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
}

/**
 * The characters typed against the limit. It is part of the control's description, not a live region: near the limit, once typing pauses, the
 * characters left are said, and reaching the limit is said once. Never on each keystroke.
 */
export function FieldCounter({ current, max, className, strings, ...props }: FieldCounterProps) {
  const f = useFormField();
  const s = useStrings("field", strings);
  const register = f?.register;
  useEffect(() => register?.("counter"), [register]);
  const left = max - current;
  const near = max > 0 && left <= Math.max(5, Math.ceil(max * 0.1));
  const said = left <= 0 ? s("limitReached") : s("charactersLeft", { count: left });
  const mounted = useRef(false);
  useEffect(() => {
    // The first render is not typing.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!near) return;
    const timer = setTimeout(() => announce(said), SAID_MS);
    return () => clearTimeout(timer);
  }, [near, said]);
  return (
    <span id={f?.counterId} data-slot="field-counter" className={cn(COUNTER, className)} {...props}>
      {s.parts("characterCount", { current, max })}
    </span>
  );
}
