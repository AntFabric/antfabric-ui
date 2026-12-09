/**
 * Every 2.0 component's variant spec by its component id: the data `defineVariants` turns into classes in each kit, and what `pnpm check`'s
 * variants check reads (the variant names and values against the docs, every slot drawn, semantic utilities only). A converted component's
 * spec is added here in the same change as its kit files.
 */
import type { VariantSpec } from "../variants";
import { buttonBadgeClass, buttonPhone, buttonSpec } from "./actions/button";
import { fabGlass, fabPhone, fabSpec } from "./actions/fab";
import { fileTriggerSpec } from "./actions/file-trigger";
import { barChartPhone, barChartSpec, breakdownParts, breakdownPhone, breakdownSpec, CHART_HEIGHT_STEPS, chartChrome, chartChromeSheet, type ChartHeight, chartSpec, comboChartPhone, comboChartSpec, donutChartKeys, donutChartPhone, donutChartSpec, gaugeChartPhone, gaugeChartSpec, GAUGE_STEPS, type GaugeStep, goalRingsState, goalRingsPhone, goalRingsSpec, metricTabsPhone, metricTabsSpec, metricTabsState, periodComparePhone, periodCompareSpec, RING_SIZE_STEPS, type GoalRingsStep, lineChartPhone, lineChartSpec, radarChartPhone, radarChartSpec, SCALE_STEP } from "./data/chart";
import { dataTableSheet, dataTableSpec, tableSheet, tableSpec } from "./data/table";
import { accordionSpec } from "./display/accordion";
import { aspectRatioSpec } from "./display/aspect-ratio";
import { avatarSpec } from "./display/avatar";
import { avatarStackPressable, avatarStackSpec } from "./display/avatar-stack";
import { badgeSpec } from "./display/badge";
import { cardSpec } from "./display/card";
import { carouselSpec } from "./display/carousel";
import { collapsibleSpec } from "./display/collapsible";
import { itemSpec } from "./display/item";
import { kbdSpec } from "./display/kbd";
import { separatorSpec } from "./display/separator";
import { tagSpec } from "./display/tag";
import { paginationPhone, paginationSpec } from "./data/pagination";
import { deltaSpec, deltaTone, kpiCardPhone, kpiCardSpec, kpiCardTrend, meterPhone, meterSpec, meterTone, metricValueSpec, progressRingPhone, progressRingSpec, RING_STEPS, SPARK_STEPS, sparkBarsSpec, sparklineSpec, statTilePhone, statTileRow, statTileSpec, type RingStep, type SparkStep, type SparkWidth } from "./data/kpi";
export { deltaSpec, deltaTone, kpiCardPhone, kpiCardSpec, kpiCardTrend, meterPhone, meterSpec, meterTone, metricValueSpec, progressRingPhone, progressRingSpec, RING_STEPS, SPARK_STEPS, sparkBarsSpec, sparklineSpec, statTilePhone, statTileRow, statTileSpec, type RingStep, type SparkStep, type SparkWidth };
import { alertSpec } from "./feedback/alert";
import { emptySpec } from "./feedback/empty";
import { progressSpec } from "./feedback/progress";
import { skeletonSpec } from "./feedback/skeleton";
import { toasterSpec, toastSpec } from "./feedback/toast";
import { calendarSheet, calendarSpec } from "./inputs/calendar";
import { checkboxBesideWords, checkboxPhone, checkboxSpec } from "./inputs/checkbox";
import { chipSpec } from "./inputs/chip";
import { comboboxSheet, comboboxSpec } from "./inputs/combobox";
import { datePickerSheet, datePickerSpec } from "./inputs/date-picker";
import { fieldChoiceSheet, fieldSpec } from "./inputs/field";
import { inputSpec } from "./inputs/input";
import { inputGroupSpec } from "./inputs/input-group";
import { inlineEditPhone, inlineEditSpec } from "./inputs/inline-edit";
import { findBarSpec } from "./inputs/find-bar";
import { inputOtpSheet, inputOtpSpec } from "./inputs/input-otp";
import { labelSpec } from "./inputs/label";
import { radioGroupPhone, radioGroupSpec } from "./inputs/radio-group";
import { searchFieldSpec } from "./inputs/search-field";
import { selectSheet, selectSpec } from "./inputs/select";
import { sliderSpec } from "./inputs/slider";
import { switchPhone, switchSpec } from "./inputs/switch";
import { textareaSpec } from "./inputs/textarea";
import { togglePhone, toggleSpec } from "./inputs/toggle";
import { toggleGroupPhone, toggleGroupSpec } from "./inputs/toggle-group";
import { gridSheet, gridSpec, rowSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec } from "./layout/layout";
import { paneHeaderSpec, paneSpec, scrollAreaBars, scrollAreaSpec, sideColumnSpec, textSpec } from "./layout/panes";
import { resizableSpec } from "./layout/resizable";
import { attachmentCardPhone, attachmentCardSpec } from "./messaging/attachment-card";
import { fileViewerButtons, fileViewerPhone, fileViewerSpec, fileViewerZoom } from "./messaging/file-viewer";
import { composerSheet, composerSpec } from "./messaging/composer";
import { swipeRowSpec } from "./messaging/swipe-row";
import { threadSummaryPhone, threadSummarySpec } from "./messaging/thread-summary";
import { typingIndicatorSpec } from "./messaging/typing-indicator";
import { breadcrumbSpec } from "./navigation/breadcrumb";
import { navigationMenuIndicator, navigationMenuSpec } from "./navigation/navigation-menu";
import { tabsPhone, tabsSpec } from "./navigation/tabs";
import { alertDialogSheet, alertDialogSpec } from "./overlays/alert-dialog";
import { commandSpec } from "./overlays/command";
import { contextMenuSheet, contextMenuSpec } from "./overlays/context-menu";
import { dialogSheet, dialogSpec } from "./overlays/dialog";
import { drawerSheet, drawerSpec } from "./overlays/drawer";
import { dropdownMenuSheet, dropdownMenuSpec } from "./overlays/dropdown-menu";
import { emojiPickerSheet, emojiPickerSpec } from "./overlays/emoji-picker";
import { hoverCardSpec } from "./overlays/hover-card";
import { menubarSpec } from "./overlays/menubar";
import { popoverSheet, popoverSpec } from "./overlays/popover";
import { sheetSide, sheetSpec } from "./overlays/sheet";
import { tooltipSpec } from "./overlays/tooltip";
import { appMenuBarGlass, appMenuBarOs, appMenuBarSpec, appMenuBarVibrancy } from "./shell/app-menu-bar";
import { mobileHeaderSpec } from "./shell/mobile-header";
import { appShellSpec } from "./shell/app-shell";
import { sidePanelSheet, sidePanelSpec } from "./shell/side-panel";
import { navRailSpec } from "./shell/nav-rail";
import { tabBarPhone, tabBarSpec } from "./shell/tab-bar";
import { workspaceSwitcherPhone, workspaceSwitcherSpec } from "./shell/workspace-switcher";
import { titleBarGlass, titleBarSpec } from "./shell/title-bar";
import { sidebarSpec } from "./shell/sidebar";
import { webTopBarSpec } from "./shell/web-top-bar";
import { agentStepsPhone, agentStepsSpec } from "./agent/agent-steps";
import { thinkingIndicatorPhone, thinkingIndicatorSpec } from "./agent/thinking-indicator";

import { approvalItemPhone, approvalItemSpec } from "./agent/approval-item";

import { questionPanelPhone, questionPanelSpec } from "./agent/question-panel";

import { connectionBannerPhone, connectionBannerSpec } from "./system/connection-banner";

import { sessionStatePhone, sessionStateSpec } from "./system/session-state";

import { updateBannerPhone, updateBannerSpec } from "./system/update-banner";

export { agentStepsPhone, agentStepsSpec };
export { updateBannerPhone, updateBannerSpec };
export { sessionStatePhone, sessionStateSpec };
export { connectionBannerPhone, connectionBannerSpec };
export { questionPanelPhone, questionPanelSpec };
export { approvalItemPhone, approvalItemSpec };
export { thinkingIndicatorPhone, thinkingIndicatorSpec };
import { appBadgeSpec, inAppBannerSpec, notificationItemSpec, notificationScheduleSpec, osNotificationSpec, permissionPromptSpec, trayMenuSpec } from "./notifications";

export { attachmentCardPhone, attachmentCardSpec, fileViewerButtons, fileViewerPhone, fileViewerSpec, fileViewerZoom, swipeRowSpec, threadSummaryPhone, threadSummarySpec, typingIndicatorSpec };

export { accordionSpec, alertDialogSheet, appShellSpec, alertDialogSpec, alertSpec, appMenuBarGlass, appMenuBarOs, appMenuBarSpec, appMenuBarVibrancy, aspectRatioSpec, avatarSpec, avatarStackPressable, avatarStackSpec, badgeSpec, breadcrumbSpec, buttonBadgeClass, buttonPhone, buttonSpec, calendarSheet, calendarSpec, cardSpec, carouselSpec, checkboxBesideWords, checkboxPhone, checkboxSpec, chipSpec, collapsibleSpec, comboboxSheet, comboboxSpec, commandSpec, composerSheet, composerSpec, contextMenuSheet, contextMenuSpec, dataTableSheet, dataTableSpec, datePickerSheet, datePickerSpec, dialogSheet, dialogSpec, drawerSheet, drawerSpec, dropdownMenuSheet, dropdownMenuSpec, emojiPickerSheet, emojiPickerSpec, emptySpec, fabGlass, fabPhone, fabSpec, fieldChoiceSheet, fieldSpec, gridSheet, gridSpec, hoverCardSpec, inputGroupSpec, inputOtpSheet, inputOtpSpec, inputSpec, itemSpec, kbdSpec, labelSpec, menubarSpec, mobileHeaderSpec, navigationMenuIndicator, navigationMenuSpec, navRailSpec, paneHeaderSpec, paneSpec, popoverSheet, popoverSpec, progressSpec, radioGroupPhone, radioGroupSpec, resizableSpec, rowSpec, scrollAreaBars, scrollAreaSpec, searchFieldSpec, selectSheet, selectSpec, separatorSpec, sheetSide, sheetSpec, sidebarSpec, sideColumnSpec, sidePanelSheet, sidePanelSpec, skeletonSpec, sliderSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec, switchPhone, switchSpec, tabBarPhone, tabBarSpec, tableSheet, tableSpec, tabsPhone, tabsSpec, tagSpec, textareaSpec, textSpec, titleBarGlass, titleBarSpec, toasterSpec, toastSpec, toggleGroupPhone, toggleGroupSpec, togglePhone, toggleSpec, tooltipSpec, webTopBarSpec, workspaceSwitcherPhone, workspaceSwitcherSpec };
import { messagePhone, messageSpec } from "./messaging/message";
import { messageActionsSpec } from "./messaging/message-actions";
import { messageDividerPhone, messageDividerSpec } from "./messaging/message-divider";
import { reactionPillPhone, reactionPillSpec } from "./messaging/reaction-pill";
import { richTextPhone, richTextSpec } from "./messaging/rich-text";
export { messagePhone, messageSpec, messageActionsSpec, messageDividerPhone, messageDividerSpec, reactionPillPhone, reactionPillSpec, richTextPhone, richTextSpec };
export { paginationPhone, paginationSpec };
export { findBarSpec, inlineEditPhone, inlineEditSpec };
export { fileTriggerSpec };
export { barChartPhone, barChartSpec, CHART_HEIGHT_STEPS, chartChrome, chartChromeSheet, type ChartHeight, chartSpec, breakdownParts, breakdownPhone, breakdownSpec, comboChartPhone, comboChartSpec, donutChartKeys, donutChartPhone, donutChartSpec, gaugeChartPhone, gaugeChartSpec, GAUGE_STEPS, type GaugeStep, goalRingsState, goalRingsPhone, goalRingsSpec, metricTabsPhone, metricTabsSpec, metricTabsState, periodComparePhone, periodCompareSpec, RING_SIZE_STEPS, type GoalRingsStep, lineChartPhone, lineChartSpec, radarChartPhone, radarChartSpec, SCALE_STEP };

export const variantSpecs = {
  button: buttonSpec,
  "agent-steps": agentStepsSpec,
  "update-banner": updateBannerSpec,
  "session-state": sessionStateSpec,
  "connection-banner": connectionBannerSpec,
  "question-panel": questionPanelSpec,
  "approval-item": approvalItemSpec,
  "thinking-indicator": thinkingIndicatorSpec,
  "search-field": searchFieldSpec,
  composer: composerSpec,
  "attachment-card": attachmentCardSpec,
  "file-viewer": fileViewerSpec,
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
  breakdown: breakdownSpec,
  pagination: paginationSpec,
  "combo-chart": comboChartSpec,
  "radar-chart": radarChartSpec,
  "gauge-chart": gaugeChartSpec,
  "goal-rings": goalRingsSpec,
  "metric-tabs": metricTabsSpec,
  "period-compare": periodCompareSpec,
  "metric-value": metricValueSpec,
  delta: deltaSpec,
  sparkline: sparklineSpec,
  "spark-bars": sparkBarsSpec,
  meter: meterSpec,
  "kpi-card": kpiCardSpec,
  "stat-tile": statTileSpec,
  "progress-ring": progressRingSpec,
  separator: separatorSpec,
  avatar: avatarSpec,
  "avatar-stack": avatarStackSpec,
  fab: fabSpec,
  "file-trigger": fileTriggerSpec,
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
  "inline-edit": inlineEditSpec,
  "find-bar": findBarSpec,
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
  "web-top-bar": webTopBarSpec,
  "title-bar": titleBarSpec,
  "app-menu-bar": appMenuBarSpec,
  "app-shell": appShellSpec,
  "side-panel": sidePanelSpec,
  "nav-rail": navRailSpec,
  "tab-bar": tabBarSpec,
  "workspace-switcher": workspaceSwitcherSpec,
  "mobile-header": mobileHeaderSpec,
  "message-divider": messageDividerSpec,
  "reaction-pill": reactionPillSpec,
  "message-actions": messageActionsSpec,
  message: messageSpec,
  "rich-text": richTextSpec,
  "app-badge": appBadgeSpec,
  "os-notification": osNotificationSpec,
  "in-app-banner": inAppBannerSpec,
  "notification-item": notificationItemSpec,
  "permission-prompt": permissionPromptSpec,
  "tray-menu": trayMenuSpec,
  "notification-schedule": notificationScheduleSpec,
} as const satisfies Record<string, VariantSpec>;
