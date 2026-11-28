/**
 * Every 2.0 component's variant spec by its component id: the data `defineVariants` turns into classes in each kit, and what `pnpm check`'s
 * variants check reads (the variant names and values against the docs, every slot drawn, semantic utilities only). A converted component's
 * spec is added here in the same change as its kit files; the recipes in `../recipes` keep serving the components not converted yet.
 */
import type { VariantSpec } from "../variants";
import { buttonBadgeClass, buttonPhone, buttonSpec } from "./actions/button";
import { avatarSpec } from "./display/avatar";
import { accordionSpec } from "./display/accordion";
import { aspectRatioSpec } from "./display/aspect-ratio";
import { carouselSpec } from "./display/carousel";
import { resizableSpec } from "./layout/resizable";
import { badgeSpec } from "./display/badge";
import { collapsibleSpec } from "./display/collapsible";
import { cardSpec } from "./display/card";
import { itemSpec } from "./display/item";
import { kbdSpec } from "./display/kbd";
import { tagSpec } from "./display/tag";
import { dataTableSheet, dataTableSpec, tableSheet, tableSpec } from "./data/table";
import { deltaSpec, deltaTone, meterPhone, meterSpec, meterTone, metricValueSpec, progressRingPhone, progressRingSpec, RING_STEPS, SPARK_STEPS, sparkBarsSpec, sparklineSpec, type RingStep, type SparkStep } from "./data/kpi";
export { deltaSpec, deltaTone, meterPhone, meterSpec, meterTone, metricValueSpec, progressRingPhone, progressRingSpec, RING_STEPS, SPARK_STEPS, sparkBarsSpec, sparklineSpec, type RingStep, type SparkStep };
import { barChartPhone, barChartSpec, donutChartKeys, donutChartPhone, donutChartSpec, CHART_HEIGHT_STEPS, chartChrome, chartChromeSheet, chartSpec, lineChartPhone, lineChartSpec, SCALE_STEP, type ChartHeight } from "./data/chart";
import { alertSpec } from "./feedback/alert";
import { emptySpec } from "./feedback/empty";
import { progressSpec } from "./feedback/progress";
import { skeletonSpec } from "./feedback/skeleton";
import { toasterSpec, toastSpec } from "./feedback/toast";
import { separatorSpec } from "./display/separator";
import { calendarSheet, calendarSpec } from "./inputs/calendar";
import { chipSpec } from "./inputs/chip";
import { comboboxSheet, comboboxSpec } from "./inputs/combobox";
import { datePickerSheet, datePickerSpec } from "./inputs/date-picker";
import { inputOtpSheet, inputOtpSpec } from "./inputs/input-otp";
import { checkboxBesideWords, checkboxPhone, checkboxSpec } from "./inputs/checkbox";
import { fieldChoiceSheet, fieldSpec } from "./inputs/field";
import { inputSpec } from "./inputs/input";
import { inputGroupSpec } from "./inputs/input-group";
import { labelSpec } from "./inputs/label";
import { radioGroupPhone, radioGroupSpec } from "./inputs/radio-group";
import { selectSheet, selectSpec } from "./inputs/select";
import { gridSheet, gridSpec, rowSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec } from "./layout/layout";
import { sliderSpec } from "./inputs/slider";
import { switchPhone, switchSpec } from "./inputs/switch";
import { textareaSpec } from "./inputs/textarea";
import { togglePhone, toggleSpec } from "./inputs/toggle";
import { toggleGroupPhone, toggleGroupSpec } from "./inputs/toggle-group";
import { paneHeaderSpec, paneSpec, scrollAreaBars, scrollAreaSpec, sideColumnSpec, textSpec } from "./layout/panes";
import { breadcrumbSpec } from "./navigation/breadcrumb";
import { navigationMenuIndicator, navigationMenuSpec } from "./navigation/navigation-menu";
import { tabsPhone, tabsSpec } from "./navigation/tabs";
import { alertDialogSheet, alertDialogSpec } from "./overlays/alert-dialog";
import { commandSpec } from "./overlays/command";
import { dialogSheet, dialogSpec } from "./overlays/dialog";
import { drawerSheet, drawerSpec } from "./overlays/drawer";
import { contextMenuSheet, contextMenuSpec } from "./overlays/context-menu";
import { dropdownMenuSheet, dropdownMenuSpec } from "./overlays/dropdown-menu";
import { menubarSpec } from "./overlays/menubar";
import { sheetSpec } from "./overlays/sheet";
import { hoverCardSpec } from "./overlays/hover-card";
import { emojiPickerSheet, emojiPickerSpec } from "./overlays/emoji-picker";
import { popoverSheet, popoverSpec } from "./overlays/popover";
import { tooltipSpec } from "./overlays/tooltip";
import { sidebarSpec } from "./shell/sidebar";
import { searchFieldSpec } from "./inputs/search-field";
import { composerSheet, composerSpec } from "./messaging/composer";
import { attachmentCardPhone, attachmentCardSpec } from "./messaging/attachment-card";
import { swipeRowSpec } from "./messaging/swipe-row";
import { threadSummaryPhone, threadSummarySpec } from "./messaging/thread-summary";
import { typingIndicatorSpec } from "./messaging/typing-indicator";

export { attachmentCardPhone, attachmentCardSpec, swipeRowSpec, threadSummaryPhone, threadSummarySpec, typingIndicatorSpec };

export { accordionSpec, alertDialogSheet, alertDialogSpec, alertSpec, aspectRatioSpec, avatarSpec, badgeSpec, breadcrumbSpec, buttonBadgeClass, buttonPhone, buttonSpec, calendarSheet, calendarSpec, cardSpec, carouselSpec, checkboxBesideWords, checkboxPhone, checkboxSpec, chipSpec, collapsibleSpec, comboboxSheet, comboboxSpec, commandSpec, composerSheet, composerSpec, contextMenuSheet, contextMenuSpec, dataTableSheet, dataTableSpec, datePickerSheet, datePickerSpec, dialogSheet, dialogSpec, drawerSheet, drawerSpec, dropdownMenuSheet, dropdownMenuSpec, emojiPickerSheet, emojiPickerSpec, emptySpec, fieldChoiceSheet, fieldSpec, gridSheet, gridSpec, hoverCardSpec, inputGroupSpec, inputOtpSheet, inputOtpSpec, inputSpec, itemSpec, kbdSpec, labelSpec, menubarSpec, navigationMenuIndicator, navigationMenuSpec, paneHeaderSpec, paneSpec, popoverSheet, popoverSpec, progressSpec, radioGroupPhone, radioGroupSpec, resizableSpec, rowSpec, scrollAreaBars, scrollAreaSpec, searchFieldSpec, selectSheet, selectSpec, separatorSpec, sheetSpec, sidebarSpec, sideColumnSpec, skeletonSpec, sliderSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec, switchPhone, switchSpec, tableSheet, tableSpec, tabsPhone, tabsSpec, tagSpec, textareaSpec, textSpec, toasterSpec, toastSpec, toggleGroupPhone, toggleGroupSpec, togglePhone, toggleSpec, tooltipSpec };
import { messageDividerPhone, messageDividerSpec } from "./messaging/message-divider";
import { messageActionsSpec } from "./messaging/message-actions";
import { messagePhone, messageSpec } from "./messaging/message";
import { reactionPillPhone, reactionPillSpec } from "./messaging/reaction-pill";
export { messagePhone, messageSpec, messageActionsSpec, messageDividerPhone, messageDividerSpec, reactionPillPhone, reactionPillSpec };
export { barChartPhone, barChartSpec, CHART_HEIGHT_STEPS, chartChrome, chartChromeSheet, type ChartHeight, chartSpec, donutChartKeys, donutChartPhone, donutChartSpec, lineChartPhone, lineChartSpec, SCALE_STEP };

export const variantSpecs = {
  button: buttonSpec,
  "search-field": searchFieldSpec,
  composer: composerSpec,
  "attachment-card": attachmentCardSpec,
  "swipe-row": swipeRowSpec,
  "thread-summary": threadSummarySpec,
  "typing-indicator": typingIndicatorSpec,
  carousel: carouselSpec,
  resizable: resizableSpec,
  table: tableSpec,
  "data-table": dataTableSpec,
  chart: chartSpec,
  "bar-chart": barChartSpec,
  "line-chart": lineChartSpec,
  "donut-chart": donutChartSpec,
  "metric-value": metricValueSpec,
  delta: deltaSpec,
  sparkline: sparklineSpec,
  "spark-bars": sparkBarsSpec,
  meter: meterSpec,
  "progress-ring": progressRingSpec,
  separator: separatorSpec,
  avatar: avatarSpec,
  badge: badgeSpec,
  kbd: kbdSpec,
  tag: tagSpec,
  chip: chipSpec,
  skeleton: skeletonSpec,
  progress: progressSpec,
  alert: alertSpec,
  toast: toastSpec,
  toaster: toasterSpec,
  card: cardSpec,
  item: itemSpec,
  label: labelSpec,
  input: inputSpec,
  "input-group": inputGroupSpec,
  field: fieldSpec,
  select: selectSpec,
  calendar: calendarSpec,
  combobox: comboboxSpec,
  "date-picker": datePickerSpec,
  "input-otp": inputOtpSpec,
  checkbox: checkboxSpec,
  switch: switchSpec,
  textarea: textareaSpec,
  toggle: toggleSpec,
  "toggle-group": toggleGroupSpec,
  slider: sliderSpec,
  "radio-group": radioGroupSpec,
  dialog: dialogSpec,
  "alert-dialog": alertDialogSpec,
  sheet: sheetSpec,
  drawer: drawerSpec,
  "dropdown-menu": dropdownMenuSpec,
  "context-menu": contextMenuSpec,
  command: commandSpec,
  menubar: menubarSpec,
  stack: stackSpec,
  row: rowSpec,
  grid: gridSpec,
  spacer: spacerSpec,
  surface: surfaceSpec,
  popover: popoverSpec,
  "emoji-picker": emojiPickerSpec,
  tooltip: tooltipSpec,
  "hover-card": hoverCardSpec,
  text: textSpec,
  "scroll-area": scrollAreaSpec,
  "pane-header": paneHeaderSpec,
  pane: paneSpec,
  "side-column": sideColumnSpec,
  tabs: tabsSpec,
  breadcrumb: breadcrumbSpec,
  "navigation-menu": navigationMenuSpec,
  collapsible: collapsibleSpec,
  empty: emptySpec,
  accordion: accordionSpec,
  "aspect-ratio": aspectRatioSpec,
  sidebar: sidebarSpec,
  "message-divider": messageDividerSpec,
  "reaction-pill": reactionPillSpec,
  "message-actions": messageActionsSpec,
  message: messageSpec,
} as const satisfies Record<string, VariantSpec>;
