import { useRef, useState } from "react";
import { TextInput, View, type ViewStyle } from "react-native";
import { defineVariants, searchFieldSpec, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, setRef, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Button } from "../actions/button";
import { useFormField } from "./field";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const searchField = defineVariants(searchFieldSpec, { merge: nativeClasses });

/** The input on a phone is a TextInput: no fill and no resize handle to restate. */
const withoutWebFill = (classes: string): string => classes.split(" ").filter((c) => c !== "bg-transparent" && c !== "resize-none").join(" ");

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type SearchFieldSlot = "search-field-icon" | "search-field-spinner" | "search-field-input" | "search-field-clear";

/** `nativeID`, the accessibility label and hint, and `ref` name the input; `testID` and `style` stay on the root. */
export interface SearchFieldProps extends RootProps<TextInput> {
  /** What is in the box. The field reports every change, and the ✕ through onClear. */
  value?: string;
  /** Say what is searched, not "Search" — the field is the only hint of what a screen holds. */
  placeholder?: string;
  /** Accessibility label when it should differ from the placeholder. Falls back to a Field's label, then the placeholder. */
  label?: string;
  /** A search is in flight: the glass becomes a spinner. Off for instant filtering. */
  loading?: boolean;
  /** Mark the edge while the field holds text — for a box narrowing a list you can see. */
  accent?: boolean;
  /** Draws the focused look without real focus. */
  focused?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
  /** The keyboard's Search key. */
  onSubmit?: () => void;
  /** Classes over the root, merged over the box's own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. `className` is the box. */
  classNames?: Partial<Record<SearchFieldSlot, string>>;
  /** This field's built-in text (the clear button's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["search-field"]>;
  style?: ViewStyle;
}

export function SearchField({
  value,
  placeholder = "",
  label = "",
  loading = false,
  accent = false,
  focused = false,
  disabled = false,
  onValueChange,
  onClear,
  onSubmit,
  className,
  classNames,
  strings,
  style,
  testID,
  ...rest
}: SearchFieldProps) {
  const { t } = useTheme();
  const form = useFormField();
  const inputRef = useRef<TextInput>(null);
  const str = useStrings("search-field", strings);
  const [query = "", setQuery] = useControllable(value, onValueChange);
  const [hasFocus, setFocus] = useState(false);
  const isFocused = focused || hasFocus;
  const { "search-field": boxClass, "search-field-icon": iconClass, "search-field-spinner": spinnerClass, "search-field-input": inputClass, "search-field-clear": clearClass } = searchField({ accent: accent && !!query, disabled });
  const { "search-field-icon": iconExtra, "search-field-spinner": spinnerExtra, "search-field-input": inputExtra, "search-field-clear": clearExtra } = classNames ?? {};
  // The phone has no `focus-within:`: the box is drawn focused from here (the edge, and the inner ring over the hairline shadow it keeps).
  const force = isFocused ? "focus-visible" : undefined;
  const ring = isFocused ? { boxShadow: `inset 0 0 0 1px ${t.color.border.selected}, ${t.elevation.shadow.hairline}` } : shadowStyle(t, "hairline");
  return (
    <View
      testID={partId(testID, "search-field", "root")}
      {...slotProps("search-field")}
      data-af-force={force}
      className={splitType(nativeClasses(boxClass, isFocused ? "border-border-selected" : "", className)).view}
      style={[ring, style]}
    >
      <PartClasses.Provider
        value={{
          icon: { slot: "search-field-icon", className: nativeClasses(iconClass, iconExtra), colorClassName: iconClass, testID: partId(testID, "search-field", "icon") },
          spinner: { slot: "search-field-spinner", className: nativeClasses(spinnerClass, spinnerExtra), colorClassName: spinnerClass, testID: partId(testID, "search-field", "spinner") },
        }}
      >
        {loading ? <Spinner label={str("loading")} /> : <Icon name="search" />}
      </PartClasses.Provider>
      <TextInput
        testID={partId(testID, "search-field", "input")}
        {...slotProps("search-field-input")}
        accessibilityRole="search"
        // Inside a Field its visible label beats the placeholder (WCAG 2.5.3).
        accessibilityLabel={label || form?.label || placeholder || undefined}
        maxFontSizeMultiplier={fontScale.content}
        accessibilityState={{ disabled, busy: loading }}
        value={query}
        onChangeText={(next) => setQuery(next)}
        placeholder={placeholder}
        placeholderTextColor={t.color.text.placeholder}
        editable={!disabled}
        returnKeyType="search"
        onSubmitEditing={() => onSubmit?.()}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        {...rootProps(rest)}
        ref={(el) => {
          inputRef.current = el;
          setRef(rest.ref, el);
        }}
        accessibilityHint={[form?.hint, rest.accessibilityHint].filter(Boolean).join(". ") || undefined}
        className={withoutWebFill(nativeClasses(inputClass, inputExtra))}
      />
      {query ? (
        <Button
          size="icon-sm"
          variant="ghost"
          accessibilityLabel={str("clearSearch")}
          onPress={() => {
            setQuery("");
            onClear?.();
            // The clear button goes away with the text: focus stays in the field.
            inputRef.current?.focus();
          }}
          testID={partId(testID, "search-field", "clear")}
          data-slot="search-field-clear"
          disabled={disabled}
          className={nativeClasses(clearClass, clearExtra)}
        >
          <Icon name="x" />
        </Button>
      ) : null}
    </View>
  );
}
