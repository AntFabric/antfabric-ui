import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, ScrollView, Text, TextInput, View, type ViewStyle } from "react-native";
import { defineVariants, questionPanelPhone, useControllable, usePending, useStrings, type KitStrings, type QuestionOption, type ToolArg } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { announce, useAnnounce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { mergeSlots } from "../../lib/slots";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Button } from "../actions/button";

/** The phone's own geometry (`questionPanelPhone`), over the web's slots, through Uniwind. */
const questionPanel = defineVariants(questionPanelPhone, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type QuestionPanelSlot = Exclude<keyof typeof questionPanelPhone.slots, "question-panel">;

export interface QuestionPanelProps extends RootProps {
  /** "Approve this action?", "Choose one", "Type your answer". */
  title: string;
  /** The agent's display name, for the waiting bar and the paused line: "Invoice agent is paused until you answer." Empty names none. */
  agentName?: string;
  /** The collapsed bar's words. Empty reads the strings' `waiting` (or `waitingNamed` with an `agentName`). */
  waitingLabel?: string;
  /** The region's accessible name. Collapsing hides the question; it keeps this name. Empty reads the strings' `region`. */
  regionLabel?: string;
  /** The tool's own name, drawn as a chip, in the open panel and in the folded bar. Only a gated tool call has one. */
  toolName?: string;
  /** What will happen, or what the question is about. Plain text, never Markdown. */
  details?: string;
  /** The tool call's arguments, printed whole as plain text; a long list scrolls. */
  args?: ToolArg[];
  /** The answer rows. List refusal first. */
  options?: QuestionOption[];
  /** A typed answer instead of rows. */
  field?: boolean;
  /** The typed answer's example. Empty reads the strings' `placeholder`. */
  placeholder?: string;
  /** Type-to-confirm: the row `confirmOption` arms only once this is typed exactly. */
  confirmText?: string;
  /** The key of the row type-to-confirm guards. Empty guards none. */
  confirmOption?: string;
  /** The chosen row's key. Nothing is chosen at first. */
  value?: string;
  /** What has been typed: the answer, or the confirm text. */
  typed?: string;
  /** Moves the screen reader's focus to the question when it appears or expands: for a question that blocks the turn. Off by default; either way the question is announced. */
  autoFocus?: boolean;
  /** The question is shown. False folds it to a bar that says the agent is waiting. */
  expanded?: boolean;
  /** Submit waits: an answer given offline has nowhere to go. */
  offline?: boolean;
  /** The answer is on its way. A press on Submit shows the same until the app answers; the app removes the panel once the answer lands. */
  loading?: boolean;
  onValueChange?: (value: string) => void;
  onTypedChange?: (typed: string) => void;
  onExpandedChange?: (expanded: boolean) => void;
  /** The chosen row's key, or the typed answer, trimmed. Submit shows Sending… until the app answers with `loading` or `offline`, or the returned promise settles. */
  onSubmit?: (answer: string) => void | Promise<unknown>;
  /** Classes over the card (or the folded bar), merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<QuestionPanelSlot, string>>;
  /** This panel's built-in text (the waiting bar, the paused and offline lines, the confirm field's words, Submit) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["question-panel"]>;
  style?: ViewStyle;
}

type Slots = ReturnType<typeof slotsOf>;
const slotsOf = (open: boolean, offline: boolean, classNames: QuestionPanelProps["classNames"]) => mergeSlots(questionPanel({ expanded: open, offline }), classNames, "question-panel");

interface RowProps {
  option: QuestionOption;
  chosen: boolean;
  disabled: boolean;
  c: Slots;
  rowClass: string;
  testID?: string;
  onChoose: () => void;
}

function Row({ option, chosen, disabled, c, rowClass, testID, onChoose }: RowProps) {
  const press = usePress({ disabled });
  return (
    <Pressable
      testID={partId(testID, "question-panel", "row")}
      {...slotProps("question-panel-row")}
      accessibilityRole="radio"
      accessibilityLabel={option.label}
      // What choosing it does is the radio's value, which is read after its name: a hint can be switched off and TalkBack skips it.
      accessibilityValue={option.detail ? { text: option.detail } : undefined}
      accessibilityState={{ checked: chosen, disabled }}
      disabled={disabled}
      onPress={() => onChoose()}
      {...press.handlers}
      className={rowClass}
      data-af-force={press.focused ? "focus-visible" : undefined}
    >
      <View {...slotProps("question-panel-row-text")} className={c.rowText}>
        <Text testID={partId(testID, "question-panel", "rowLabel")} {...slotProps("question-panel-row-label")} className={c.rowLabel}>
          {option.label}
        </Text>
        {option.detail ? (
          <Text testID={partId(testID, "question-panel", "rowDetail")} {...slotProps("question-panel-row-detail")} className={c.rowDetail}>
            {option.detail}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/**
 * The one panel every question an agent asks is answered in, docked above the composer. The phone has no number keys; rows are a 44pt floor. Folded it is
 * a bar that says the agent is waiting, and names the tool. `questionPanelPhone` draws it through Uniwind.
 */
export function QuestionPanel({
  title,
  agentName = "",
  waitingLabel = "",
  regionLabel = "",
  toolName = "",
  details = "",
  args = [],
  options = [],
  field = false,
  placeholder = "",
  confirmText = "",
  confirmOption = "",
  value,
  typed,
  expanded,
  autoFocus = false,
  offline = false,
  loading = false,
  onValueChange,
  onTypedChange,
  onExpandedChange,
  onSubmit,
  classNames,
  className,
  strings,
  style,
  testID,
  ...rest
}: QuestionPanelProps) {
  const { t } = useTheme();
  const str = useStrings("question-panel", strings);
  const [chosen = "", setChosen] = useControllable(value, onValueChange);
  const [entry = "", setEntry] = useControllable(typed, onTypedChange);
  const [open = true, setOpen] = useControllable(expanded, onExpandedChange);
  const shut = !open;
  // Submit reports the answer and waits: `loading` is the app's, and a press waits through usePending until the app answers (a new
  // `loading` or `offline`, or the promise onSubmit returns settling), so a failed send comes back to Submit.
  const { pending, run } = usePending([loading, offline]);
  const busy = loading || pending;
  // Which typed field has the keyboard: it draws the focus ring (a text field is never a Pressable, so `focus-visible:` never matches on a phone).
  const [focus, setFocus] = useState<"field" | "confirm" | null>(null);
  const c = slotsOf(open, offline, classNames);
  const region = regionLabel || str("region");
  const waiting = waitingLabel || (agentName ? str("waitingNamed", { name: agentName }) : str("waiting"));

  const index = options.findIndex((o) => o.key === chosen);
  // Only the guarded row asks for the typing; refusing never does.
  const guarded = !field && confirmText !== "" && index >= 0 && confirmOption !== "" && chosen === confirmOption;
  const matches = entry.trim() === confirmText;
  const armed = field ? entry.trim() !== "" : index >= 0 && (!guarded || matches);
  const canSubmit = armed && !offline && !busy;

  // Going offline while the question waits is said (iOS has no live regions; the footer line is plain text).
  useAnnounce(!shut && offline && str("offline"));
  // A question that blocks the turn is said when it appears or opens (iOS has no live regions), and takes focus when the product asks.
  const heading = useRef<Text>(null);
  useEffect(() => {
    if (shut || busy) return;
    announce(str("asking", { region, title }));
    const node = autoFocus && Platform.OS !== "web" && heading.current ? findNodeHandle(heading.current) : null;
    if (node) AccessibilityInfo.setAccessibilityFocus?.(node);
    // On mount and each time it opens, not on every change of its words.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shut]);

  const submit = () => {
    if (!canSubmit) return;
    const answer = field ? entry.trim() : chosen;
    run(onSubmit && (() => onSubmit(answer)));
  };

  const card = [shadowStyle(t, "raise"), style];
  const tool = splitType(c.tool);
  if (shut) {
    const bar = splitType(c.bar);
    return (
      <View {...rootProps(rest)} testID={partId(testID, "question-panel", "root")} {...slotProps("question-panel")} className={nativeClasses(c.root, className)} style={card}>
        {/* The whole bar expands; the caret is the same action as its own labelled button. */}
        <Pressable {...slotProps("question-panel-bar")} accessibilityRole="button" accessibilityLabel={str("barLabel", { region, waiting })} accessibilityState={{ expanded: false }} onPress={() => setOpen(true)} className={bar.view}>
          <Text testID={partId(testID, "question-panel", "barLabel")} {...slotProps("question-panel-bar-label")} numberOfLines={1} className={c.barLabel}>
            {waiting}
          </Text>
        </Pressable>
        {toolName ? (
          <Text testID={partId(testID, "question-panel", "tool")} {...slotProps("question-panel-tool")} numberOfLines={1} className={nativeClasses(tool.view, tool.text)}>
            {toolName}
          </Text>
        ) : null}
        <Button size="icon-sm" variant="ghost" accessibilityLabel={str("expand")} onPress={() => setOpen(true)}>
          <Icon name="chevron-up" />
        </Button>
      </View>
    );
  }

  const field_ = splitType(c.field);
  const confirmField = splitType(c.confirmField);
  const detailsClasses = splitType(c.details);
  const argsClasses = splitType(c.args);

  return (
    <View accessibilityLabel={region} {...rootProps(rest)} testID={partId(testID, "question-panel", "root")} {...slotProps("question-panel")} className={nativeClasses(c.root, className)} style={card}>
      <View testID={partId(testID, "question-panel", "header")} {...slotProps("question-panel-header")} className={c.header}>
        <Text ref={heading} testID={partId(testID, "question-panel", "title")} {...slotProps("question-panel-title")} accessibilityRole="header" className={c.title}>
          {title}
        </Text>
        <Button size="icon-sm" variant="ghost" accessibilityLabel={str("collapse")} onPress={() => setOpen(false)}>
          <Icon name="chevron-down" />
        </Button>
      </View>

      {toolName || details || args.length > 0 ? (
        <View {...slotProps("question-panel-body")} className={c.body}>
          {toolName ? (
            <Text testID={partId(testID, "question-panel", "tool")} {...slotProps("question-panel-tool")} numberOfLines={1} className={nativeClasses(tool.view, tool.text)}>
              {toolName}
            </Text>
          ) : null}
          {details ? (
            <ScrollView testID={partId(testID, "question-panel", "details")} {...slotProps("question-panel-details")} nestedScrollEnabled className={detailsClasses.view}>
              <Text className={detailsClasses.text}>{details}</Text>
            </ScrollView>
          ) : null}
          {args.length > 0 ? (
            <ScrollView testID={partId(testID, "question-panel", "args")} {...slotProps("question-panel-args")} nestedScrollEnabled className={argsClasses.view} contentContainerClassName={c.argsContent}>
              {args.map((a, i) => (
                <View key={i} {...slotProps("question-panel-arg")} className={c.arg}>
                  <Text testID={partId(testID, "question-panel", "argName")} {...slotProps("question-panel-arg-name")} className={c.argName}>
                    {a.name}
                  </Text>
                  <Text testID={partId(testID, "question-panel", "argValue")} {...slotProps("question-panel-arg-value")} className={c.argValue}>
                    {a.value || str("noValue")}
                  </Text>
                </View>
              ))}
            </ScrollView>
          ) : null}
        </View>
      ) : null}

      {field ? (
        <TextInput
          testID={partId(testID, "question-panel", "field")}
          {...slotProps("question-panel-field")}
          value={entry}
          editable={!busy}
          placeholder={placeholder || str("placeholder")}
          placeholderTextColor={t.color.text.faint}
          accessibilityLabel={title}
          returnKeyType="send"
          onChangeText={setEntry}
          onSubmitEditing={submit}
          onFocus={() => setFocus("field")}
          onBlur={() => setFocus(null)}
          data-af-force={focus === "field" ? "focus-visible" : undefined}
          className={nativeClasses(field_.view, field_.text, busy && "bg-muted")}
          style={focus === "field" ? shadowStyle(t, "focus") : undefined}
        />
      ) : (
        <View testID={partId(testID, "question-panel", "rows")} {...slotProps("question-panel-rows")} accessibilityRole="radiogroup" accessibilityLabel={title} className={c.rows}>
          {options.map((o, i) => (
            <Row
              key={i}
              option={o}
              chosen={i === index}
              disabled={busy}
              c={c}
              rowClass={nativeClasses(questionPanel({ chosen: i === index })["question-panel-row"], classNames?.["question-panel-row"])}
              testID={testID}
              onChoose={() => !busy && setChosen(o.key)}
            />
          ))}
        </View>
      )}

      {guarded ? (
        <View testID={partId(testID, "question-panel", "confirm")} {...slotProps("question-panel-confirm")} className={c.confirm}>
          <View testID={partId(testID, "question-panel", "elbow")} {...slotProps("question-panel-elbow")} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className={c.elbow} />
          <View {...slotProps("question-panel-confirm-body")} className={c.confirmBody}>
            <Text testID={partId(testID, "question-panel", "confirmCaption")} {...slotProps("question-panel-confirm-caption")} className={c.confirmCaption}>
              {str("irreversible")}
            </Text>
            <TextInput
              testID={partId(testID, "question-panel", "confirmField")}
              {...slotProps("question-panel-confirm-field")}
              value={entry}
              editable={!busy}
              placeholder={str("confirmLabel", { text: confirmText })}
              placeholderTextColor={t.color.text.faint}
              accessibilityLabel={str("confirmLabel", { text: confirmText })}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              onChangeText={setEntry}
              onFocus={() => setFocus("confirm")}
              onBlur={() => setFocus(null)}
              data-af-force={focus === "confirm" ? "focus-visible" : undefined}
              className={nativeClasses(confirmField.view, confirmField.text, busy && "bg-muted")}
              style={focus === "confirm" ? shadowStyle(t, "focus") : undefined}
            />
            {entry !== "" && !matches ? (
              <Text testID={partId(testID, "question-panel", "hint")} {...slotProps("question-panel-hint")} className={c.hint}>
                {str("mismatch")}
              </Text>
            ) : null}
          </View>
        </View>
      ) : null}

      <View testID={partId(testID, "question-panel", "footer")} {...slotProps("question-panel-footer")} className={c.footer}>
        {/* Offline replaces the paused line rather than sitting beside it. */}
        <Text testID={partId(testID, "question-panel", "status")} {...slotProps("question-panel-status")} maxFontSizeMultiplier={fontScale.content} className={c.status}>
          {offline ? str("offline") : agentName ? str("pausedNamed", { name: agentName }) : str("paused")}
        </Text>
        <Button variant="primary" size="md" loading={busy} disabled={!canSubmit && !busy} onPress={submit}>{busy ? str("sending") : str("submit")}</Button>
      </View>
    </View>
  );
}
