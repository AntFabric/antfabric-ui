import { Children, createContext, isValidElement, useContext, useEffect, useMemo, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import { commandSpec, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Command as CommandPrimitive, useCommandState } from "../../primitives/command";
import { announce, useAnnounce } from "../../lib/announce";
import { Dialog as DialogPrimitive } from "../../primitives/dialog";
import { inlinePortal } from "../../primitives/portal-mode";
import { Icon, Spinner } from "../../lib/icon";
import { ModalShellContext, Scrim, useFocusReturn, useModalShell, useModalState, wantsEscape } from "../../lib/modal";
import { PartClasses } from "../../lib/part-classes";
import { visuallyHidden } from "../../lib/style";
import { cn } from "../../lib/utils";
import { Kbd } from "../display/kbd";

const command = defineVariants(commandSpec, { merge: cn });
const { "command-dialog-overlay": overlayClass } = command();

/** Radix's portal, drawn in place under `AntFabricRoot portal={false}` (a catalogue, a server render). */
const Portal = inlinePortal(DialogPrimitive.Portal);

/** Whether the field is the one of a `CommandDialog`: it then draws the Esc key cap that closes it. */
const InDialog = createContext(false);
/** The root's `strings`, for the parts that say words of their own. */
const Overrides = createContext<Partial<KitStrings["command"]> | undefined>(undefined);
/** What the Command says about itself to its parts: the agent Enter asks when nothing matches (it words the empty line and its announcement) and whether only this device is searched. */
const AgentName = createContext({ agentName: "", offline: false });

export interface CommandProps extends Omit<ComponentProps<typeof CommandPrimitive>, "className" | "ref"> {
  /** The field, the list and what goes with them. */
  children?: ReactNode;
  /** The highlighted row's `value` (the first result while nothing else is chosen). Left out, the Command holds its own. */
  value?: string;
  /** Called with the highlighted row's `value` as the arrows, the pointer or a new result list move it. */
  onValueChange?: (value: string) => void;
  /** Filters and ranks the rows by the field's text. Off, the rows are the app's own results (a server search), shown as given. */
  shouldFilter?: boolean;
  /** Replaces the match: returns 0 to hide a row, up to 1 for the best match. */
  filter?: (value: string, search: string, keywords?: string[]) => number;
  /** ↑ from the first row goes to the last and ↓ from the last to the first. */
  loop?: boolean;
  /** The Command's accessible name. */
  label?: string;
  ref?: Ref<HTMLDivElement>;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** The agent that Enter asks when nothing matches. Set, the empty line says "No matches. Press Enter to ask {name}" (the app draws the ask row itself) and so does the announcement. */
  agentName?: string;
  /** Only what is on this device can be found: said politely when the Command mounts with it and when it turns on. The app draws the strip (an Alert). */
  offline?: boolean;
  /** This Command's built-in text (the input's placeholder, the list's name, the empty line, the ESC key cap) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["command"]>;
}

/** How long typing must pause before the result count is said (1.2's 400ms): never per keystroke. */
const PAUSE = 400;

/**
 * Says how many results there are, or that there are none, once typing pauses; and offline when it is news. Draws nothing. It sits in the
 * field (a part every palette has) so the Command's own children, and the ids React numbers for them, are as they were.
 */
function Announcements({ field, strings }: { field: { current: HTMLElement | null }; strings?: Partial<KitStrings["command"]> }) {
  const { agentName, offline } = useContext(AgentName);
  const s = useStrings("command", strings);
  const search = useCommandState((st) => st.search);
  const count = useCommandState((st) => st.filtered.count);
  useEffect(() => {
    if (search === "") return;
    const wait = setTimeout(() => {
      // A search still running (a CommandLoading is drawn) is not done: its count is not the answer.
      if (field.current?.closest('[data-slot="command"]')?.querySelector('[data-slot="command-loading"]')) return;
      announce(count ? s("resultCount", { count }) : agentName ? s("emptyAsk", { name: agentName }) : s("empty"));
    }, PAUSE);
    return () => clearTimeout(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, count]);
  // Offline is news when the palette opens with it, and when it changes while open.
  useAnnounce(offline && s("offline"), "polite", { initial: true });
  return null;
}

/**
 * A field over a list of results the keyboard moves through: ↑ ↓ move the highlight (it starts on the first result), Enter chooses it, the pointer
 * moves it too. Focus stays in the field. `cmdk` owns the behaviour; compose it from its parts, in a `CommandDialog` for ⌘K:
 *
 *   <CommandDialog open={open} onOpenChange={setOpen}>
 *     <CommandInput placeholder="Search people, channels…" />
 *     <CommandList>
 *       <CommandEmpty />
 *       <CommandGroup heading="Channels"><CommandItem value="release-train" onSelect={go}><Icon name="hash" />release-train<CommandShortcut>Channel</CommandShortcut></CommandItem></CommandGroup>
 *     </CommandList>
 *   </CommandDialog>
 */
export function Command({ className, ref, strings, agentName = "", offline = false, ...props }: CommandProps) {
  const { command: rootClass } = command();
  const said = useMemo(() => ({ agentName, offline }), [agentName, offline]);
  return (
    <Overrides.Provider value={strings}>
      <AgentName.Provider value={said}>
        <CommandPrimitive data-slot="command" ref={ref} className={cn(rootClass, className)} {...props} />
      </AgentName.Provider>
    </Overrides.Provider>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, "className" | "ref"> {
  /** Open, when the app holds it (with `onOpenChange`). Left out, the palette holds its own, starting from `defaultOpen`. */
  open?: boolean;
  /** Where an uncontrolled palette starts. */
  defaultOpen?: boolean;
  /** Every open and close: Esc, a press on the backdrop and the app's own. */
  onOpenChange?: (open: boolean) => void;
  /** The field, the list and what goes with them. */
  children?: ReactNode;
  /** The highlighted row's `value` (the first result while nothing else is chosen). */
  value?: string;
  /** Called with the highlighted row's `value` as the arrows, the pointer or a new result list move it. */
  onValueChange?: (value: string) => void;
  /** Filters and ranks the rows by the field's text. Off, the rows are the app's own results (a server search), shown as given. */
  shouldFilter?: boolean;
  /** ↑ from the first row goes to the last and ↓ from the last to the first. */
  loop?: boolean;
  /** The page behind is inert and does not scroll, and focus stays inside. Off, the page stays usable while the palette is open. */
  modal?: boolean;
  /** The palette's accessible name. Default: the `label` string ("Command palette"). */
  "aria-label"?: string;
  /** The agent that Enter asks when nothing matches: the empty line and its announcement say so. */
  agentName?: string;
  /** Only what is on this device can be found: said politely when the palette opens with it and when it turns on. */
  offline?: boolean;
  /** This palette's built-in text (its name, the Esc key cap) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["command"]>;
  /** Classes over the panel, merged over its own: a width (`w-dialog-md`). */
  className?: string;
  /** Classes over the backdrop, merged over its own: how far from the top of the window the palette drops (`pt-24`; the default is 56px). */
  overlayClassName?: string;
  /** Focus returns to this when the palette closes, when it is not the control that had focus. */
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * The palette: a Command in a window that drops from the top of the page over a blurred backdrop, so the field never moves as the results change.
 * A press on the backdrop closes it, and so does Esc, which first clears what was typed. Focus moves to the field when it opens, Tab stays inside, and
 * focus goes back to the control that had it when it closes.
 */
export function CommandDialog({ open, defaultOpen, onOpenChange, modal = true, children, className, overlayClassName, "aria-label": ariaLabel, strings, onCloseAutoFocus, ...commandProps }: CommandDialogProps) {
  const s = useStrings("command", strings);
  const name = ariaLabel ?? s("label");
  const shell = useModalState(open, defaultOpen, onOpenChange, modal, "", { "aria-label": name });
  return (
    <DialogPrimitive.Root open={shell.open} onOpenChange={shell.setOpen} modal={shell.modal}>
      <ModalShellContext.Provider value={shell}>
        <Panel name={name} className={className} overlayClassName={overlayClassName} onCloseAutoFocus={onCloseAutoFocus} commandProps={{ ...commandProps, strings }}>
          {children}
        </Panel>
      </ModalShellContext.Provider>
    </DialogPrimitive.Root>
  );
}

/** The palette's backdrop and panel; the root's state is the shell's. */
function Panel({ name, className, overlayClassName, onCloseAutoFocus, commandProps, children }: { name: string; className?: string; overlayClassName?: string; onCloseAutoFocus?: (e: Event) => void; commandProps: Omit<CommandProps, "children">; children?: ReactNode }) {
  const shell = useModalShell("CommandDialog");
  const panel = useRef<HTMLDivElement | null>(null);
  const restore = useFocusReturn(panel, shell.open, shell.picture);
  const { "command-dialog-content": contentClass } = command();
  return (
    <Portal>
      <Scrim slot="command-dialog-overlay" spec={overlayClass} className={overlayClassName}>
        <DialogPrimitive.Content
          data-slot="command-dialog-content"
          aria-modal={shell.modal || undefined}
          aria-label={name}
          // The panel has no description: its rows are what it says (Radix would warn for the missing one).
          aria-describedby={undefined}
          className={cn(contentClass, className)}
          ref={(el: HTMLDivElement | null) => {
            panel.current = el;
          }}
          onEscapeKeyDown={(e) => {
            if (shell.picture) return e.preventDefault();
            // Esc clears what was typed first, and closes from an empty field.
            const input = panel.current?.querySelector<HTMLInputElement>("input");
            if (input && input.value !== "") {
              e.preventDefault();
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
              input.dispatchEvent(new Event("input", { bubbles: true }));
            } else if (e.target !== input && wantsEscape(e)) e.preventDefault(); // a control inside that is expanded closes itself first (the field is a combobox: it is always expanded)
          }}
          // The backdrop decides a press outside (down and up on it); a picture is never closed from the page around it.
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (shell.picture) e.preventDefault();
          }}
          // Focus goes to the field (the first control), and a picture keeps the page's.
          onOpenAutoFocus={(e) => {
            if (shell.picture) return e.preventDefault();
            const field = panel.current?.querySelector<HTMLElement>("input");
            if (field) {
              e.preventDefault();
              field.focus({ preventScroll: true });
            }
          }}
          onCloseAutoFocus={(e) => {
            onCloseAutoFocus?.(e);
            if (!e.defaultPrevented) restore(e);
          }}
        >
          <DialogPrimitive.Title style={visuallyHidden}>{name}</DialogPrimitive.Title>
          <InDialog.Provider value>
            <Command {...commandProps} label={name}>
              {children}
            </Command>
          </InDialog.Provider>
        </DialogPrimitive.Content>
      </Scrim>
    </Portal>
  );
}

export interface CommandInputProps extends Omit<ComponentProps<typeof CommandPrimitive.Input>, "className" | "ref" | "children" | "value" | "onValueChange"> {
  /** What the field holds, when the app holds it (with `onValueChange`). Left out, the field holds its own. */
  value?: string;
  /** Called with the field's text at every change: the app's search. */
  onValueChange?: (value: string) => void;
  /** Shown while the field is empty. Default: the `placeholder` string ("Search"). */
  placeholder?: string;
  /** Draws the Esc key cap that closes the palette at the end of the field. Default: on inside a `CommandDialog`, off elsewhere. */
  escapeHint?: boolean;
  /** The results are still coming: a spinner (named by this) sits at the end of the field. Empty draws none. */
  searching?: string;
  /** What trails the field after the spinner and the Esc key cap: a filter button, a count. */
  children?: ReactNode;
  ref?: Ref<HTMLInputElement>;
  /** Classes over the input, merged over its own. */
  className?: string;
}

/** The search field: a magnifier, the input, and at the end a spinner while results are coming and the Esc key cap. The hairline under it darkens while the keyboard is in it. */
export function CommandInput({ className, placeholder, escapeHint, searching, children, ref, ...props }: CommandInputProps) {
  const strings = useContext(Overrides);
  const s = useStrings("command", strings);
  const dialog = useContext(InDialog);
  const field = useRef<HTMLDivElement | null>(null);
  const { "command-input-field": fieldClass, "command-input-icon": iconClass, "command-input": inputClass, "command-loading-icon": spinnerClass } = command();
  return (
    <div data-slot="command-input-field" ref={field} className={fieldClass}>
      <PartClasses.Provider value={{ icon: { slot: "command-input-icon", className: iconClass }, spinner: { slot: "command-loading-icon", className: spinnerClass } }}>
        <Icon name="search" />
      </PartClasses.Provider>
      <CommandPrimitive.Input data-slot="command-input" data-af-input ref={ref} placeholder={placeholder ?? s("placeholder")} className={cn(inputClass, className)} {...props} />
      {searching && (
        <PartClasses.Provider value={{ spinner: { slot: "command-loading-icon", className: cn(spinnerClass, "text-foreground-faint") } }}>
          <Spinner decorative label={searching} />
        </PartClasses.Provider>
      )}
      {(escapeHint ?? dialog) && <Kbd aria-hidden>{s("escape")}</Kbd>}
      {children}
      <Announcements field={field} strings={strings} />
    </div>
  );
}

export interface CommandListProps extends Omit<ComponentProps<typeof CommandPrimitive.List>, "className" | "ref"> {
  /** The groups, rows, an empty state and a loading line. */
  children?: ReactNode;
  /** The list's accessible name. Default: the `results` string ("Search results"). */
  "aria-label"?: string;
  ref?: Ref<HTMLDivElement>;
  /** Classes over the list, merged over its own: its largest height (`max-h-64`; the default is 340px). */
  className?: string;
}

/** The scrolling column of results, 340px at most. The highlighted row is kept in view as the arrows move it. */
export function CommandList({ className, "aria-label": ariaLabel, ...props }: CommandListProps) {
  const strings = useContext(Overrides);
  const s = useStrings("command", strings);
  const { "command-list": listClass } = command();
  return <CommandPrimitive.List data-slot="command-list" data-af-scroll label={ariaLabel ?? s("results")} className={cn(listClass, className)} {...props} />;
}

export interface CommandEmptyProps extends Omit<ComponentProps<typeof CommandPrimitive.Empty>, "className" | "ref"> {
  /** What it says when nothing matched. Default: the `empty` string ("No matches"). */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/** What the list says when no row matched: drawn only then. */
export function CommandEmpty({ className, children, ...props }: CommandEmptyProps) {
  const strings = useContext(Overrides);
  const s = useStrings("command", strings);
  const { agentName } = useContext(AgentName);
  const { "command-empty": emptyClass } = command();
  return (
    <CommandPrimitive.Empty data-slot="command-empty" className={cn(emptyClass, className)} {...props}>
      {children ?? (agentName ? s("emptyAsk", { name: agentName }) : s("empty"))}
    </CommandPrimitive.Empty>
  );
}

export interface CommandGroupProps extends Omit<ComponentProps<typeof CommandPrimitive.Group>, "className" | "ref" | "heading"> {
  /** The group's heading, which names it for a screen reader. Left out, the group has none. */
  heading?: ReactNode;
  /** The group's rows. */
  children?: ReactNode;
  /** Draws the group even when none of its rows match. */
  forceMount?: boolean;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/** Rows under one heading; a hairline parts it from the group above. A group none of whose rows match is not drawn. */
export function CommandGroup({ className, heading, ...props }: CommandGroupProps) {
  const { "command-group": groupClass, "command-group-heading": headingClass } = command();
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      heading={heading ? <span data-slot="command-group-heading" className={headingClass}>{heading}</span> : undefined}
      className={cn(groupClass, className)}
      {...props}
    />
  );
}

/** What a row's children are: its leading icon or avatar, its words, a status after them, and what trails. */
interface RowParts {
  plain: boolean;
  leading: ReactNode[];
  words: ReactNode[];
  status: ReactNode[];
  trailing: ReactNode[];
}

/** Children before the first words lead the row (an `<Icon>`, an `<Avatar>`); the words are its label; a `CommandItemStatus` is the line after them; anything after (a `CommandShortcut`) trails. */
function splitRow(children: ReactNode): RowParts {
  const list = Children.toArray(children);
  const first = list.findIndex((c) => typeof c === "string" || typeof c === "number");
  if (first < 0) return { plain: true, leading: [], words: [], status: [], trailing: [] };
  const words: ReactNode[] = [];
  const status: ReactNode[] = [];
  const trailing: ReactNode[] = [];
  for (const c of list.slice(first)) {
    if (typeof c === "string" || typeof c === "number") words.push(c);
    else if (isValidElement(c) && c.type === CommandItemStatus) status.push(c);
    else trailing.push(c);
  }
  return { plain: false, leading: list.slice(0, first), words, status, trailing };
}

export interface CommandItemProps extends Omit<ComponentProps<typeof CommandPrimitive.Item>, "className" | "ref" | "onSelect"> {
  /** In order: an `<Icon>` or an `<Avatar>`, the words, a `CommandItemStatus`, a `CommandShortcut`. */
  children?: ReactNode;
  /** What the row is known by: what `onValueChange` reports and what the field's text is matched against. Default: its words. */
  value?: string;
  /** Extra words the field's text also matches (an alias, a person's handle). */
  keywords?: string[];
  /** Faded; the arrows skip it and Enter does nothing. */
  disabled?: boolean;
  /** Called with the row's `value` when it is chosen: a press, or Enter on the highlighted row. */
  onSelect?: (value: string) => void;
  /** Draws the row even when the field's text does not match it (the ask row, a result the server ranked). */
  forceMount?: boolean;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/** A result row: a leading slot, the words (one line, truncated), a status after them and what trails. The highlighted row is washed. */
export function CommandItem({ className, children, ...props }: CommandItemProps) {
  const { "command-item": itemClass, "command-item-slot": slotClass, "command-item-icon": iconClass, "command-item-text": textClass, "command-item-label": labelClass } = command();
  const parts = splitRow(children);
  return (
    <CommandPrimitive.Item data-slot="command-item" className={cn(itemClass, className)} {...props}>
      {parts.plain ? (
        children
      ) : (
        <>
          {parts.leading.length > 0 && (
            <span aria-hidden data-slot="command-item-slot" className={slotClass}>
              <PartClasses.Provider value={{ icon: { slot: "command-item-icon", className: iconClass } }}>{parts.leading}</PartClasses.Provider>
            </span>
          )}
          <span data-slot="command-item-text" className={textClass}>
            <span data-slot="command-item-label" className={labelClass}>
              {parts.words}
            </span>
            {parts.status}
          </span>
          {parts.trailing}
        </>
      )}
    </CommandPrimitive.Item>
  );
}

export interface CommandItemStatusProps extends ComponentProps<"span"> {
  /** The line after the row's words: a person's status. It shares the row's height. */
  children?: ReactNode;
  className?: string;
}

/** A row's status, faint, inline after its words so the rows keep one height. */
export function CommandItemStatus({ className, ...props }: CommandItemStatusProps) {
  const { "command-item-status": statusClass } = command();
  return <span data-slot="command-item-status" className={cn(statusClass, className)} {...props} />;
}

export interface CommandShortcutProps extends ComponentProps<"span"> {
  /** What trails the row: a `<Kbd variant="bare">` for a shortcut, or a word saying what Enter will do (Channel, Open). */
  children?: ReactNode;
  className?: string;
}

/** What trails a row's words, faint, on the same line. It is for eyes: a row that owns a shortcut sets `aria-keyshortcuts` itself. */
export function CommandShortcut({ className, ...props }: CommandShortcutProps) {
  const { "command-shortcut": shortcutClass } = command();
  return <span data-slot="command-shortcut" className={cn(shortcutClass, className)} {...props} />;
}

export interface CommandSeparatorProps extends Omit<ComponentProps<typeof CommandPrimitive.Separator>, "className" | "ref"> {
  /** Draws the hairline even while the field has text (cmdk hides it then). */
  alwaysRender?: boolean;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/** The hairline between two groups. It is drawn while the field is empty; typing hides it, as the groups it parts are being filtered. */
export function CommandSeparator({ className, ...props }: CommandSeparatorProps) {
  const { "command-separator": separatorClass } = command();
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn(separatorClass, className)} {...props} />;
}

export interface CommandLoadingProps extends Omit<ComponentProps<typeof CommandPrimitive.Loading>, "className" | "ref" | "progress"> {
  /** The spinner's name (a screen reader says it) and the words beside it: "Searching…". */
  children?: ReactNode;
  /** 0 to 100, when the load has a measure. */
  progress?: number;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/** The line under the results while a search is still running: rows already known stay above it. Said once through the page's announcer by the app. */
export function CommandLoading({ className, children, ...props }: CommandLoadingProps) {
  const { "command-loading": loadingClass, "command-loading-icon": spinnerClass } = command();
  return (
    <CommandPrimitive.Loading data-slot="command-loading" className={cn(loadingClass, className)} {...props}>
      <PartClasses.Provider value={{ spinner: { slot: "command-loading-icon", className: spinnerClass } }}>
        <Spinner decorative />
      </PartClasses.Provider>
      {children}
    </CommandPrimitive.Loading>
  );
}

export interface CommandFooterProps extends ComponentProps<"div"> {
  /** The strip's content: key hints (`<Kbd>` and a word each), what Enter asks. */
  children?: ReactNode;
  className?: string;
}

/** The strip along the foot of the palette, on the recessed fill with a hairline above. Not read by a screen reader: the keys are in the field's own help. */
export function CommandFooter({ className, ...props }: CommandFooterProps) {
  const { "command-footer": footerClass } = command();
  return <div aria-hidden data-slot="command-footer" className={cn(footerClass, className)} {...props} />;
}
