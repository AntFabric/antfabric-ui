import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Pressable, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { defineVariants, fieldChoiceSheet, fieldSpec, StringsProvider, useStrings, type KitStrings } from "@antfabric/ui-core";
import { createStyles, useTheme } from "../../theme";
import { announce } from "../../lib/a11y";
import { phoneClasses } from "../../lib/choice";
import { Icon } from "../../lib/icon";
import { Enter } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";

const field = defineVariants(fieldSpec, { merge: nativeClasses });
const { "choice-checkbox": CHECKBOX_ROW, "choice-radio": RADIO_ROW, "choice-radio-label": RADIO_LABEL, "choice-radio-chosen": RADIO_CHOSEN } = defineVariants(fieldChoiceSheet, { merge: nativeClasses })();

/** A horizontal field's label: one step larger on the phone. */
const { "field-label": HORIZONTAL_LABEL } = field({ orientation: "horizontal" });

/** The control a horizontal row is for: a Field reads it from its children (`fieldChoice` on Checkbox, Switch and RadioGroupItem). */
export type FieldChoice = "checkbox" | "switch" | "radio";

/** The value of the chosen item of the radio group around a Field: what tells a radio's label it is chosen (the phone has no `data-state`). */
export const ChosenContext = createContext<string | undefined>(undefined);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), for a vertical field. A horizontal one changes only its root and its label. */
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
/** A row of the footer shares its width: the description takes what the counter leaves. */
const GROW = "grow shrink";

type Wired = "label" | "description" | "error" | "counter";

export type FieldOrientation = "vertical" | "horizontal";

/** What a control inside a Field reads: its name, what to read after it, and what the field says about it. */
export interface FieldContextValue {
  /** The field's label: the name of a control that has none of its own. */
  label: string;
  /** The description, then the error, then "Required", as one hint read after the control's name. */
  hint: string | undefined;
  /** An error is showing, or the field was given `invalid`. */
  invalid: boolean;
  /** The control is required. */
  required: boolean;
  /** The label is faint; the box takes the muted fill. */
  disabled: boolean;
  /** `horizontal` for a row of a control and its words (a checkbox, a switch, a radio). */
  orientation: FieldOrientation;
  /** The control a horizontal row is for, when the Field can tell. */
  choice: FieldChoice | undefined;
  /** The row is a radio's and it is the chosen one. */
  chosen: boolean;
  /** What a press on the row's words does: the control in the row puts its own toggle here (a horizontal field's row is its tap target). */
  toggle: MutableRefObject<(() => void) | null>;
  /** A part tells the field its words (the label, the description, the error), for a composition the field cannot read from its children. */
  register: (part: Wired, text: string) => () => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);
const FooterContext = createContext(false);

/** The Field this control sits in, or `null`. InputGroupInput, SearchField, Select, Checkbox, Switch, Textarea and RadioGroup read it. */
export function useFormField(): FieldContextValue | null {
  return useContext(FieldContext);
}

/** The words a part of this type holds in the children (its string child), `undefined` when there is none. */
function wordsOf(children: ReactNode, type: unknown): string | undefined {
  let found: string | undefined;
  Children.forEach(children, (child) => {
    if (found !== undefined || !isValidElement(child)) return;
    const kids = (child.props as { children?: ReactNode }).children;
    if (child.type === type) found = typeof kids === "string" ? kids : "";
    else found = wordsOf(kids, type);
  });
  return found;
}

/** The control a row is for (the first descendant whose type names itself with `fieldChoice`) and, for a radio, its `value`. */
function choiceOf(children: ReactNode): { choice: FieldChoice; value?: string } | undefined {
  let found: { choice: FieldChoice; value?: string } | undefined;
  Children.forEach(children, (child) => {
    if (found || !isValidElement(child)) return;
    const own = (child.type as { fieldChoice?: FieldChoice }).fieldChoice;
    const props = child.props as { children?: ReactNode; value?: string };
    found = own ? { choice: own, value: props.value } : choiceOf(props.children);
  });
  return found;
}

export interface FieldProps extends RootProps {
  /** The parts and the control: a FieldHeader, a control (an InputGroup, a Select, a Switch), a FieldDescription or a FieldError, a FieldCounter. */
  children?: ReactNode;
  /** Marks the control invalid. Left out, a field that draws a FieldError is invalid. */
  invalid?: boolean;
  /** Marks the control required (read after its name). A FieldTag with no words says "Required". */
  required?: boolean;
  /** The label goes faint, and an InputGroup takes the muted fill. Disable the control itself too. */
  disabled?: boolean;
  /** `vertical` is the column of the label, the control, the description and the error. `horizontal` is a row for a control that carries its words beside it (a checkbox, a switch, a radio): the control and a FieldContent of the label and the description. The row is the control's own field, and pressing its words presses the control. */
  orientation?: FieldOrientation;
  /** Classes over the root, merged over the field's own. */
  className?: string;
  /** The built-in text of the field's parts (the word "Required", the counter) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
  style?: ViewStyle;
}

/**
 * The column around one control: the label, the description, the error. The phone has no `for` and no `aria-describedby`: the field gives the
 * control its name (the label's words, when it has none of its own) and one hint (the description, the error and "Required", read after the
 * name), which the control reads as its accessibility label and hint.
 */
export function Field({ invalid, required = false, disabled = false, orientation = "vertical", className, children, strings, style, testID, ...rest }: FieldProps) {
  const str = useStrings("field", strings);
  // The words the parts hold, read from the children (what a server render sees) and from the parts themselves once mounted (what a wrapper
  // component hides from the children).
  const [told, setTold] = useState<Partial<Record<Wired, string>>>({});
  const register = useCallback((part: Wired, text: string) => {
    setTold((now) => (now[part] === text ? now : { ...now, [part]: text }));
    return () => setTold((now) => (part in now ? Object.fromEntries(Object.entries(now).filter(([k]) => k !== part)) : now));
  }, []);
  const parent = useFormField();
  const label = wordsOf(children, FieldLabel) ?? told.label ?? "";
  const description = wordsOf(children, FieldDescription) ?? told.description ?? "";
  const error = wordsOf(children, FieldError) ?? told.error ?? "";
  const hint = [description, error, required ? str("required") : ""].filter(Boolean).join(". ");
  const toggle = useRef<(() => void) | null>(null);
  const group = useContext(ChosenContext);
  const horizontal = orientation === "horizontal";
  const row = horizontal ? choiceOf(children) : undefined;
  const chosen = row?.choice === "radio" && row.value !== undefined && row.value === group;
  const value: FieldContextValue = { label, hint: hint || undefined, invalid: invalid ?? !!error, required, disabled, orientation, choice: row?.choice, chosen, toggle, register };
  const classes = nativeClasses(splitType(phoneClasses(field({ orientation }).field)).view, row?.choice === "checkbox" && CHECKBOX_ROW, row?.choice === "radio" && phoneClasses(RADIO_ROW), className);
  const root = horizontal ? (
    // The row is the tap target, as 1.2's was: a press on its words presses the control, which is its own accessible element.
    <Pressable testID={partId(testID, "field", "root")} {...slotProps("field")} accessible={false} onPress={() => (disabled ? undefined : toggle.current?.())} {...rootProps(rest)} className={classes} style={style}>
      {children}
    </Pressable>
  ) : (
    <View testID={partId(testID, "field", "root")} {...slotProps("field")} {...rootProps(rest)} className={classes} style={style}>
      {children}
    </View>
  );
  // A horizontal field is a control's own row: it wires its own label and description to its own control, even inside another Field.
  const wired = parent && !horizontal ? root : <FieldContext.Provider value={value}>{root}</FieldContext.Provider>;
  return <StringsProvider strings={strings ? { field: strings } : undefined}>{wired}</StringsProvider>;
}

export interface FieldHeaderProps extends RootProps {
  /** The words of the row: a FieldLabel, and a FieldTag at its end. */
  children?: ReactNode;
  /** Keep the label for screen readers (the field gives the control its name) but do not draw it. */
  hideLabel?: boolean;
  className?: string;
}

/** The row of the label and its tag. */
export function FieldHeader({ hideLabel = false, className, children, testID }: FieldHeaderProps) {
  if (hideLabel) return null;
  return (
    <View testID={partId(testID, "field", "header")} {...slotProps("field-header")} className={nativeClasses(HEADER, className)}>
      {children}
    </View>
  );
}

export interface FieldLabelProps extends RootProps {
  /** The field's name. */
  children?: ReactNode;
  className?: string;
  style?: TextStyle;
}

/** The field's name, which a control inside the Field takes as its accessibility label when it has none of its own. */
export function FieldLabel({ className, children, style, testID }: FieldLabelProps) {
  const f = useFormField();
  const register = f?.register;
  const words = typeof children === "string" ? children : "";
  useEffect(() => (words ? register?.("label", words) : undefined), [register, words]);
  return (
    <Text testID={partId(testID, "field", "label")} {...slotProps("field-label")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(f?.orientation === "horizontal" ? nativeClasses(phoneClasses(HORIZONTAL_LABEL), f.choice === "radio" && RADIO_LABEL, f.chosen && RADIO_CHOSEN) : LABEL, className)} data-af-force={f?.disabled ? "disabled" : undefined} style={style}>
      {children}
    </Text>
  );
}

export interface FieldTagProps extends RootProps {
  /** The word: "Optional", "Beta". Left out, it says "Required" and is hidden from screen readers: the control is already read as required. */
  children?: ReactNode;
  className?: string;
  /** This part's built-in text (the word "Required") over the field's, the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
}

/** The pill beside the label. */
export function FieldTag({ children, className, strings, testID }: FieldTagProps) {
  const str = useStrings("field", strings);
  const { view, text } = splitType(TAG);
  return (
    <View testID={partId(testID, "field", "tag")} {...slotProps("field-tag")} aria-hidden={children === undefined ? true : undefined} className={nativeClasses(view, className)}>
      <Text maxFontSizeMultiplier={fontScale.chrome} className={nativeClasses(text, TAG_LINE)}>
        {children ?? str("required")}
      </Text>
    </View>
  );
}

export interface FieldDescriptionProps extends RootProps {
  /** One clause under the control. */
  children?: ReactNode;
  className?: string;
}

/** The helper line. It is part of the control's hint, read after its name. */
export function FieldDescription({ className, children, testID }: FieldDescriptionProps) {
  const f = useFormField();
  const register = f?.register;
  const words = typeof children === "string" ? children : "";
  useEffect(() => (words ? register?.("description", words) : undefined), [register, words]);
  const footer = useContext(FooterContext);
  return (
    <Text testID={partId(testID, "field", "description")} {...slotProps("field-description")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(DESCRIPTION, footer && GROW, className)}>
      {children}
    </Text>
  );
}

const useStyles = createStyles((t) => ({
  // The error arrives with an entrance (Animated), which a class cannot say: its layout is the 1.2 style's.
  error: { flexDirection: "row", alignItems: "flex-start", gap: t.space["2xs"] },
  grow: { flexGrow: 1, flexShrink: 1 },
  errorText: { flexShrink: 1 },
}));

export interface FieldErrorProps extends RootProps {
  /** What is wrong and how to fix it: a sentence. Said once when it arrives (iOS has no live regions). */
  children?: ReactNode;
  className?: string;
}

/** What is wrong, with its icon. It marks the field invalid and is announced once when it arrives. */
export function FieldError({ children, testID }: FieldErrorProps) {
  const { t } = useTheme();
  const s = useStyles();
  const f = useFormField();
  const register = f?.register;
  const footer = useContext(FooterContext);
  const words = typeof children === "string" ? children : "";
  useEffect(() => (words ? register?.("error", words) : undefined), [register, words]);
  useEffect(() => {
    if (words) announce(words);
  }, [words]);
  return (
    <Enter testID={partId(testID, "field", "error")} {...slotProps("field-error")} motion="fade" style={[s.error, footer && s.grow]}>
      <PartClasses.Provider value={{ icon: { slot: "field-error-icon", className: ERROR_ICON, colorClassName: ERROR, testID: partId(testID, "field", "errorIcon"), style: { marginTop: t.space["3xs"] } } }}>
        <Icon name="circle-alert" />
      </PartClasses.Provider>
      <Text testID={partId(testID, "field", "errorText")} {...slotProps("field-error-text")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(ERROR_TEXT)} style={s.errorText}>
        {children}
      </Text>
    </Enter>
  );
}

export interface FieldContentProps extends RootProps {
  /** The FieldLabel and the FieldDescription, one above the other. */
  children?: ReactNode;
  className?: string;
}

/** The column of a horizontal field's label and description, beside its control. */
export function FieldContent({ className, children, testID }: FieldContentProps) {
  return (
    <View testID={partId(testID, "field", "content")} {...slotProps("field-content")} className={nativeClasses(CONTENT, className)}>
      {children}
    </View>
  );
}

export interface FieldFooterProps extends RootProps {
  /** The FieldDescription or the FieldError, and the FieldCounter. */
  children?: ReactNode;
  className?: string;
}

/** The row under a control: the description or the error takes the width, the counter sits at the end. */
export function FieldFooter({ className, children, testID }: FieldFooterProps) {
  return (
    <FooterContext.Provider value>
      <View testID={partId(testID, "field", "footer")} {...slotProps("field-footer")} className={nativeClasses(FOOTER, className)}>
        {children}
      </View>
    </FooterContext.Provider>
  );
}

/** How long typing must pause before the characters left are said. */
const SAID_MS = 600;

export interface FieldCounterProps extends RootProps {
  /** How many characters are typed. */
  current: number;
  /** The limit. Cap the input with its own `maxLength`. */
  max: number;
  className?: string;
  /** This part's built-in text (the count, what is said near the limit) over the field's, the tree's and the English defaults. */
  strings?: Partial<KitStrings["field"]>;
}

/** The characters typed against the limit. Near the limit, once typing pauses, the characters left are said; at the limit, that it was reached. */
export function FieldCounter({ current, max, className, strings, testID }: FieldCounterProps) {
  const str = useStrings("field", strings);
  const left = max - current;
  const near = max > 0 && left <= Math.max(5, Math.ceil(max * 0.1));
  const said = left <= 0 ? str("limitReached") : str("charactersLeft", { count: left });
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
    <Text testID={partId(testID, "field", "counter")} {...slotProps("field-counter")} maxFontSizeMultiplier={fontScale.content} className={nativeClasses(COUNTER, className)}>
      {str("characterCount", { current, max })}
    </Text>
  );
}
