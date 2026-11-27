import { Children, createContext, isValidElement, useContext, useId, type ComponentProps, type ReactNode } from "react";
import { defineVariants, radioGroupSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { cn } from "../../lib/utils";
import { RadioGroup as RadioGroupPrimitive } from "../../primitives/radio-group";
import { joinIds, useFormField } from "./field";

export type RadioGroupAppearance = "list" | "pills" | "cards";

const radio = defineVariants(radioGroupSpec, { merge: cn });


/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** What the items read from their group: how they are drawn. */
/** A card's parts draw the same classes whatever the group says, so they are read once. */
const {
  "radio-group-card-preview": CARD_PREVIEW,
  "radio-group-card-head": CARD_HEAD,
  "radio-group-card-label": CARD_LABEL,
  "radio-group-card-tags": CARD_TAGS,
  "radio-group-card-description": CARD_DESCRIPTION,
} = radio({ appearance: "cards" });

const AppearanceContext = createContext<RadioGroupAppearance>("list");

/** What a card's parts read from their card: the ids its name and description are wired to. */
const CardContext = createContext<{ labelId: string; tagsId: string; descriptionId: string } | null>(null);

/** Whether a part of this type is drawn anywhere in the children: what a card's name and description are wired to. */
function drawn(children: ReactNode, type: unknown): boolean {
  let found = false;
  Children.forEach(children, (child) => {
    if (found || !isValidElement(child)) return;
    if (child.type === type) found = true;
    else found = drawn((child.props as { children?: ReactNode }).children, type);
  });
  return found;
}

/** Every prop of Radix's `RadioGroup.Root` (a `<div role="radiogroup">`) passes through; the ones the docs name are spelt out here. */
export interface RadioGroupProps extends Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, "onValueChange"> {
  /** The `RadioGroupItem`s, each in its own horizontal Field with its label (a pill or a card is the whole item). */
  children?: ReactNode;
  /** The chosen item's `value`. Empty or left out, nothing is chosen: an unanswered question is genuinely unanswered. Left out and uncontrolled, the group holds its own (start it with `defaultValue`). */
  value?: string;
  /** The starting choice of an uncontrolled group. */
  defaultValue?: string;
  /** Called with the `value` of the item the press or the arrow key chose. */
  onValueChange?: (value: string) => void;
  /** list is a ring and a label per row. pills is the desktop's ChoicePills: a wrapping row of short answers. cards is a card per option, in as many columns as fit, for a choice that needs a picture or a few words more. */
  appearance?: RadioGroupAppearance;
  /** The whole group, for a write in flight or a person who may read but not change it. Say why near it. */
  disabled?: boolean;
  /** A form refuses to submit while nothing is chosen. */
  required?: boolean;
  /** The name a form posts the chosen value under. */
  name?: string;
  /** The id a FieldLabel's `for` would point at. Inside a Field it is the field's. */
  id?: string;
  /** The group's accessible name when no FieldLabel names it. */
  "aria-label"?: string;
  /** Classes over the group, merged over its own. */
  className?: string;
}

/**
 * One choice among a few. Radix owns the behaviour: Tab lands on the chosen item (or the first), the arrow keys move to the next enabled item
 * and choose it, wrapping, as a native radio group does. The group's name is a FieldLabel above it in a Field.
 *
 *   <Field>
 *     <FieldHeader><FieldLabel>Notify me about</FieldLabel></FieldHeader>
 *     <RadioGroup value={level} onValueChange={setLevel}>
 *       <Field orientation="horizontal">
 *         <RadioGroupItem value="mentions" />
 *         <FieldContent><FieldLabel>Mentions only</FieldLabel></FieldContent>
 *       </Field>
 *     </RadioGroup>
 *   </Field>
 */
export function RadioGroup({ appearance = "list", className, id, ...props }: RadioGroupProps) {
  const { "radio-group": groupClass } = radio({ appearance });
  const form = useFormField();
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return (
    <AppearanceContext.Provider value={appearance}>
      <RadioGroupPrimitive.Root
        data-slot="radio-group"
        id={id ?? form?.id}
        // Inside a Field with no name of its own, the field's label names it.
        aria-labelledby={!named && form ? form.labelId : undefined}
        aria-invalid={form?.invalid || undefined}
        aria-required={form?.required || undefined}
        className={cn(groupClass, className)}
        {...props}
        aria-describedby={joinIds(form?.describedBy, props["aria-describedby"])}
      />
    </AppearanceContext.Provider>
  );
}

/** Every prop of Radix's `RadioGroup.Item` (a `<button role="radio">`) passes through; the ones the docs name are spelt out here. */
export interface RadioGroupItemProps extends ComponentProps<typeof RadioGroupPrimitive.Item> {
  /** What a pill or a card holds: a pill's words, or a card's `RadioGroupCardPreview`, `RadioGroupCardHead` and `RadioGroupCardDescription`. A ring draws only its dot, so leave it out there. */
  children?: ReactNode;
  /** The key this item chooses: what the group's `value` is when this one is chosen. */
  value: string;
  /** This one option, for a choice the person may not make (a plan they are not on). Say why in its description. */
  disabled?: boolean;
  /** The id a `<Label htmlFor>` or a FieldLabel points at. Inside a Field it is the field's. */
  id?: string;
  /** Classes over the item, merged over its own. */
  className?: string;
}

/**
 * One option. In a `list` group it is the ring and its dot: the label beside it is a FieldLabel in a horizontal Field. In `pills` it is the
 * whole pill, its words the children. In `cards` it is the whole card, its parts the children, and its name is the card's label and tags.
 */
export function RadioGroupItem({ className, id, children, ...props }: RadioGroupItemProps) {
  const appearance = useContext(AppearanceContext);
  const form = useFormField();
  const forced = useForcedState();
  const own = useId();
  const { "radio-group-item": itemClass, "radio-group-indicator": dotClass } = radio({ appearance });
  const card = appearance === "cards";
  const ids = { labelId: `${own}-label`, tagsId: `${own}-tags`, descriptionId: `${own}-description` };
  const item = (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      id={id ?? form?.id}
      className={cn(itemClass, className)}
      // A card is named by its label and its tags ("Sidebar In use"), never by its description, which is its description.
      aria-labelledby={card ? joinIds(drawn(children, RadioGroupCardLabel) && ids.labelId, drawn(children, RadioGroupCardTags) && ids.tagsId) : undefined}
      aria-describedby={card ? (drawn(children, RadioGroupCardDescription) ? ids.descriptionId : undefined) : joinIds(form?.describedBy, props["aria-describedby"])}
      aria-invalid={form?.invalid || undefined}
      {...props}
    >
      {appearance === "list" ? <RadioGroupPrimitive.Indicator forceMount data-slot="radio-group-indicator" className={dotClass} /> : children}
    </RadioGroupPrimitive.Item>
  );
  return card ? <CardContext.Provider value={ids}>{item}</CardContext.Provider> : item;
}

/** What a horizontal Field reads to lay out its row for this control. */
RadioGroupItem.fieldChoice = "radio" as const;

export interface RadioGroupCardPreviewProps extends ComponentProps<"span"> {
  /** The picture: a small drawing of a layout, a theme's colours. Decorative: the card's label names the option. */
  children?: ReactNode;
  className?: string;
}

/** A card's picture, at its top. Hidden from assistive technology. */
export function RadioGroupCardPreview({ className, ...props }: RadioGroupCardPreviewProps) {
  return <span aria-hidden data-slot="radio-group-card-preview" className={cn(CARD_PREVIEW, className)} {...props} />;
}

export interface RadioGroupCardHeadProps extends ComponentProps<"span"> {
  /** The `RadioGroupCardLabel` and its `RadioGroupCardTags`, on one wrapping row. */
  children?: ReactNode;
  className?: string;
}

/** The row of a card's label and its tags. */
export function RadioGroupCardHead({ className, ...props }: RadioGroupCardHeadProps) {
  return <span data-slot="radio-group-card-head" className={cn(CARD_HEAD, className)} {...props} />;
}

export interface RadioGroupCardLabelProps extends ComponentProps<"span"> {
  /** The option's name. */
  children?: ReactNode;
  className?: string;
}

/** A card's name: what the card is called. */
export function RadioGroupCardLabel({ className, ...props }: RadioGroupCardLabelProps) {
  const card = useContext(CardContext);
  return <span id={card?.labelId} data-slot="radio-group-card-label" className={cn(CARD_LABEL, className)} {...props} />;
}

export interface RadioGroupCardTagsProps extends ComponentProps<"span"> {
  /** Tag chips ("In use", "Default", "Coming soon"). */
  children?: ReactNode;
  className?: string;
}

/** The chips after a card's label. They are read as part of its name. */
export function RadioGroupCardTags({ className, ...props }: RadioGroupCardTagsProps) {
  const card = useContext(CardContext);
  return <span id={card?.tagsId} data-slot="radio-group-card-tags" className={cn(CARD_TAGS, className)} {...props} />;
}

export interface RadioGroupCardDescriptionProps extends ComponentProps<"span"> {
  /** A few words more. */
  children?: ReactNode;
  className?: string;
}

/** A card's description, read after its name. */
export function RadioGroupCardDescription({ className, ...props }: RadioGroupCardDescriptionProps) {
  const card = useContext(CardContext);
  return <span id={card?.descriptionId} data-slot="radio-group-card-description" className={cn(CARD_DESCRIPTION, className)} {...props} />;
}
