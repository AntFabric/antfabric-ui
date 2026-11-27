/**
 * Every 2.0 component's variant spec by its component id: the data `defineVariants` turns into classes in each kit, and what `pnpm check`'s
 * variants check reads (the variant names and values against the docs, every slot drawn, semantic utilities only). A converted component's
 * spec is added here in the same change as its kit files; the recipes in `../recipes` keep serving the components not converted yet.
 */
import type { VariantSpec } from "../variants";
import { buttonSpec } from "./actions/button";
import { separatorSpec } from "./display/separator";
import { fieldSpec } from "./inputs/field";
import { inputSpec } from "./inputs/input";
import { inputGroupSpec } from "./inputs/input-group";
import { labelSpec } from "./inputs/label";
import { selectSheet, selectSpec } from "./inputs/select";
import { gridSheet, gridSpec, rowSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec } from "./layout/layout";
import { paneHeaderSpec, paneSpec, scrollAreaBars, scrollAreaSpec, sideColumnSpec, textSpec } from "./layout/panes";
import { alertDialogSheet, alertDialogSpec } from "./overlays/alert-dialog";
import { dialogSheet, dialogSpec } from "./overlays/dialog";

export { paneHeaderSpec, paneSpec, scrollAreaBars, scrollAreaSpec, sideColumnSpec, textSpec, alertDialogSheet, alertDialogSpec, buttonSpec, dialogSheet, dialogSpec, fieldSpec, gridSheet, gridSpec, rowSpec, spacerSpec, stackSpec, surfaceBorderClasses, surfaceBorders, surfaceSpec, inputGroupSpec, inputSpec, labelSpec, selectSheet, selectSpec, separatorSpec };

export const variantSpecs = {
  button: buttonSpec,
  separator: separatorSpec,
  label: labelSpec,
  input: inputSpec,
  "input-group": inputGroupSpec,
  field: fieldSpec,
  select: selectSpec,
  dialog: dialogSpec,
  "alert-dialog": alertDialogSpec,
  stack: stackSpec,
  row: rowSpec,
  grid: gridSpec,
  spacer: spacerSpec,
  surface: surfaceSpec,
  text: textSpec,
  "scroll-area": scrollAreaSpec,
  "pane-header": paneHeaderSpec,
  pane: paneSpec,
  "side-column": sideColumnSpec,
} as const satisfies Record<string, VariantSpec>;
