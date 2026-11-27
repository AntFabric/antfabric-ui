import { useRef, useState, type CSSProperties, type Ref } from "react";
import { defineVariants, searchFieldSpec, useControllable, useForcedState, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Icon, Spinner } from "../../lib/icon";
import { isComposing } from "../../lib/keys";
import { PartClasses } from "../../lib/part-classes";
import { setRef, splitRootProps, type RootProps } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Kbd } from "../display/kbd";
import { joinIds, useFormField } from "./field";

const searchField = defineVariants(searchFieldSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type SearchFieldSlot = "search-field-icon" | "search-field-spinner" | "search-field-input" | "search-field-clear" | "search-field-shortcut" | "search-field-launcher-label" | "search-field-launcher";

/** `id`, `aria-*` and `ref` name the input (the launcher button with `launcher`); `className` and `data-*` go on the root (`splitRootProps`). */
export interface SearchFieldProps extends RootProps<HTMLInputElement | HTMLButtonElement> {
  /** What is in the box. The field reports every change, and the ✕ through onClear. */
  value?: string;
  /** Say what is searched, not "Search" — the field is the only hint of what a screen holds. */
  placeholder?: string;
  /** Accessible name when it should differ from the placeholder. Falls back to a Field's label, then the placeholder. */
  label?: string;
  /** A key that focuses or opens this search, written once as Mod+K or /. Shown on hover and focus while the field is empty. */
  shortcut?: string;
  /** A search is in flight: the glass becomes a spinner. Off for instant filtering. */
  loading?: boolean;
  /** Mark the edge while the field holds text — for a box narrowing a list you can see. */
  accent?: boolean;
  /** Draw the field as a button that opens the command palette, like the desktop nav rail. */
  launcher?: boolean;
  /** Draws the focused look (edge and shortcut hint) without real focus. */
  focused?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
  onSubmit?: () => void;
  /** launcher only — opens the command palette. */
  onClick?: () => void;
  /** Classes per part, by `data-slot`, merged over each part's own. `className` is the box. */
  classNames?: Partial<Record<SearchFieldSlot, string>>;
  /** This field's built-in text (the clear button's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["search-field"]>;
  style?: CSSProperties;
}

/**
 * The app's one search box: a glass, the input, and a trailing slot that is a clear button or a key hint. Drawn from the parts a product composes
 * (Icon, Spinner, Button, Kbd) inside a box of its own (`searchFieldSpec`).
 *
 *   <SearchField placeholder="Search channels and DMs" shortcut="Mod+K" onValueChange={setQuery} />
 */
export function SearchField({
  value,
  placeholder = "",
  label = "",
  shortcut = "",
  loading = false,
  accent = false,
  launcher = false,
  focused = false,
  disabled = false,
  onValueChange,
  onClear,
  onSubmit,
  onClick,
  classNames,
  strings,
  style,
  ...rest
}: SearchFieldProps) {
  const s = useStrings("search-field", strings);
  const form = useFormField();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one draws it itself (not as `data-af-force`,
  // which would light the clear button's own focus and hover too).
  const forced = useForcedState();
  const [hovered, setHovered] = useState(false);
  const [focusedWithin, setFocusedWithin] = useState(false);
  const [query = "", setQuery] = useControllable(value, onValueChange);
  const isDisabled = disabled || forced === "disabled";
  const isFocused = focused || focusedWithin || forced === "focus";
  const isHovered = hovered || forced === "hover";
  const name = label || placeholder;
  // Its own label first; inside a Field the field's visible label beats the placeholder (WCAG 2.5.3); else the placeholder.
  const named = label ? { "aria-label": label } : form ? { "aria-labelledby": form.labelId } : placeholder ? { "aria-label": placeholder } : {};
  const inputRef = useRef<HTMLInputElement>(null);
  const pass = splitRootProps(rest);
  const { ref, ...control } = pass.control as { ref?: Ref<HTMLInputElement | HTMLButtonElement> } & Record<string, unknown>;
  const { className, ...root } = pass.root as { className?: string } & Record<string, unknown>;
  const {
    "search-field": boxClass,
    "search-field-icon": iconClass,
    "search-field-spinner": spinnerClass,
    "search-field-input": inputClass,
    "search-field-clear": clearClass,
    "search-field-shortcut": shortcutClass,
    "search-field-launcher-label": launcherLabelClass,
    "search-field-launcher": launcherClass,
  } = searchField({ accent: accent && !!query, focused: isFocused, launcher, disabled: isDisabled });
  const {
    "search-field-icon": iconExtra,
    "search-field-spinner": spinnerExtra,
    "search-field-input": inputExtra,
    "search-field-clear": clearExtra,
    "search-field-shortcut": shortcutExtra,
    "search-field-launcher-label": launcherLabelExtra,
    "search-field-launcher": launcherExtra,
  } = classNames ?? {};
  const clear = () => {
    setQuery("");
    onClear?.();
    // The clear button goes away with the text: focus goes to the field, not to the page.
    inputRef.current?.focus({ preventScroll: true });
  };
  return (
    <div
      data-slot="search-field"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocusedWithin(true)}
      onBlur={() => setFocusedWithin(false)}
      {...root}
      className={cn(boxClass, isHovered && !isFocused && forced === "hover" && "bg-raised", className)}
      style={style}
    >
      <PartClasses.Provider
        value={{
          icon: { slot: "search-field-icon", className: cn(iconClass, iconExtra) },
          spinner: { slot: "search-field-spinner", className: cn(spinnerClass, spinnerExtra) },
        }}
      >
        {loading ? <Spinner label={s("loading")} /> : <Icon name="search" />}
      </PartClasses.Provider>
      {launcher ? (
        <span data-slot="search-field-launcher-label" className={cn(launcherLabelClass, launcherLabelExtra)}>
          {placeholder}
        </span>
      ) : (
        <input
          ref={(el) => {
            inputRef.current = el;
            setRef(ref, el);
          }}
          data-slot="search-field-input"
          data-af-input
          type="text"
          role="searchbox"
          {...named}
          aria-busy={loading || undefined}
          aria-invalid={form?.invalid || undefined}
          aria-required={form?.required || undefined}
          placeholder={placeholder}
          value={query}
          disabled={isDisabled}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // An IME's Enter commits its candidate and its Escape cancels it: neither submits nor clears.
            if (isComposing(e)) return;
            if (e.key === "Enter") onSubmit?.();
            // Escape clears first, and stops there (the overlay around the field stays); the second press blurs and goes on to it.
            if (e.key === "Escape") {
              if (query) {
                e.preventDefault();
                e.stopPropagation();
                clear();
              } else e.currentTarget.blur();
            }
          }}
          {...control}
          id={form?.id ?? (control.id as string | undefined)}
          aria-describedby={joinIds(form?.describedBy, control["aria-describedby"] as string | undefined)}
          className={cn(inputClass, inputExtra)}
        />
      )}
      {!launcher && query && (
        <Button
          size="icon-sm"
          variant="ghost"
          data-slot="search-field-clear"
          aria-label={s("clearSearch")}
          onClick={() => clear()}
          disabled={isDisabled}
          className={cn(clearClass, clearExtra)}
        >
          <Icon name="x" />
        </Button>
      )}
      {/* The hint holds its box at rest, so the placeholder never stretches into its space. */}
      {shortcut && !query && (
        <Kbd data-slot="search-field-shortcut" keys={shortcut} className={cn(shortcutClass, isFocused || isHovered ? "opacity-100" : "opacity-0", shortcutExtra)} />
      )}
      {launcher && (
        <button
          type="button"
          data-slot="search-field-launcher"
          data-af-press
          aria-label={name}
          title={name}
          aria-haspopup="dialog"
          disabled={isDisabled}
          onClick={() => onClick?.()}
          {...control}
          ref={(el) => setRef(ref, el)}
          className={cn(launcherClass, launcherExtra)}
        />
      )}
    </div>
  );
}
