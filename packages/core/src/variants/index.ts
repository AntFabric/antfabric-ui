/**
 * Every 2.0 component's variant spec by its component id: the data `defineVariants` turns into classes in each kit, and what `pnpm check`'s
 * variants check reads (the variant names and values against the docs, every slot drawn, semantic utilities only). A converted component's
 * spec is added here in the same change as its kit files; the recipes in `../recipes` keep serving the components not converted yet.
 */
import type { VariantSpec } from "../variants";
import { buttonSpec } from "./actions/button";
import { badgeSpec } from "./display/badge";
import { cardSpec } from "./display/card";
import { kbdSpec } from "./display/kbd";
import { separatorSpec } from "./display/separator";
import { fieldSpec } from "./inputs/field";
import { inputSpec } from "./inputs/input";
import { inputGroupSpec } from "./inputs/input-group";
import { labelSpec } from "./inputs/label";
import { selectSheet, selectSpec } from "./inputs/select";
import { gridSheet, gridSpec, rowSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec } from "./layout/layout";
import { alertDialogSheet, alertDialogSpec } from "./overlays/alert-dialog";
import { dialogSheet, dialogSpec } from "./overlays/dialog";
import { drawerSheet, drawerSpec } from "./overlays/drawer";
import { sheetSpec } from "./overlays/sheet";
import { hoverCardSpec } from "./overlays/hover-card";
import { popoverSheet, popoverSpec } from "./overlays/popover";
import { tooltipSpec } from "./overlays/tooltip";

export { alertDialogSheet, alertDialogSpec, badgeSpec, buttonSpec, cardSpec, dialogSheet, dialogSpec, drawerSheet, drawerSpec, fieldSpec, gridSheet, gridSpec, hoverCardSpec, inputGroupSpec, inputSpec, kbdSpec, labelSpec, popoverSheet, popoverSpec, rowSpec, selectSheet, selectSpec, separatorSpec, sheetSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec, tooltipSpec };

export const variantSpecs = {
  button: buttonSpec,
  separator: separatorSpec,
  badge: badgeSpec,
  kbd: kbdSpec,
  card: cardSpec,
  label: labelSpec,
  input: inputSpec,
  "input-group": inputGroupSpec,
  field: fieldSpec,
  select: selectSpec,
  dialog: dialogSpec,
  "alert-dialog": alertDialogSpec,
  sheet: sheetSpec,
  drawer: drawerSpec,
  stack: stackSpec,
  row: rowSpec,
  grid: gridSpec,
  spacer: spacerSpec,
  surface: surfaceSpec,
  popover: popoverSpec,
  tooltip: tooltipSpec,
  "hover-card": hoverCardSpec,
} as const satisfies Record<string, VariantSpec>;
