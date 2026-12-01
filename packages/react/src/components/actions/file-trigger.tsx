import { useRef, type ChangeEvent, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { defineVariants, fileTriggerSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

const fileTrigger = defineVariants(fileTriggerSpec, { merge: cn });
const { "file-trigger": ROOT_CLASS, "file-trigger-input": INPUT_CLASS } = fileTrigger();

/** A `<span>`'s props pass through to the root (it takes no box); the ones the docs name are spelt out here. */
export interface FileTriggerProps extends Omit<ComponentProps<"span">, "children" | "onSelect"> {
  /** The file types the picker offers, as the input's `accept`: MIME types and extensions, `"image/*,.pdf"`. Left out, any file. */
  accept?: string;
  /** More than one file at a time. */
  multiple?: boolean;
  /** A whole folder instead of files: every file in it, its subfolders included (`webkitdirectory`). */
  directory?: boolean;
  /** The control is disabled (it is given `disabled`) and the picker does not open. */
  disabled?: boolean;
  /** Files were chosen, as a list (one file without `multiple`). Not called when the picker is cancelled. */
  onSelect?: (files: File[]) => void;
  /** The one control that opens the picker, a `<Button>`: it keeps its own name and role, and its own press handler runs first. */
  children: ReactNode;
  /** Classes over the root, merged over its own (it takes no box: `contents`). */
  className?: string;
}

/**
 * The app's control and the kit's file input: pressing the control opens the system's file picker, and choosing calls `onSelect` with the
 * files. The input is reset after each choice, so the same file can be chosen again. It is never drawn, focused or read by assistive tech:
 * the control is what a person reaches and hears.
 */
export function FileTrigger({ accept, multiple = false, directory = false, disabled = false, onSelect, children, className, ...props }: FileTriggerProps) {
  const input = useRef<HTMLInputElement>(null);
  const open = (e: MouseEvent<HTMLElement>) => {
    // The control's own handler ran first: it may keep the picker shut.
    if (e.defaultPrevented || disabled) return;
    input.current?.click();
  };
  const chosen = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files ?? []);
    // Emptied, so choosing the same file again is a change too.
    e.currentTarget.value = "";
    if (files.length > 0) onSelect?.(files);
  };
  // `webkitdirectory` is not in React's types; every engine the kit runs in reads it.
  const folder = directory ? ({ webkitdirectory: "" } as Record<string, string>) : {};
  return (
    <span data-slot="file-trigger" {...props} className={cn(ROOT_CLASS, className)}>
      <Slot.Root onClick={open} {...(disabled ? { disabled: true } : {})}>
        {children}
      </Slot.Root>
      <input
        ref={input}
        type="file"
        data-slot="file-trigger-input"
        className={INPUT_CLASS}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        {...folder}
        onChange={chosen}
        // The click the control hands it stops here: a row or card around the trigger is not pressed twice.
        onClick={(e) => e.stopPropagation()}
      />
    </span>
  );
}
