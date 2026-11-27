/**
 * Every 2.0 component's variant spec by its component id: the data `defineVariants` turns into classes in each kit, and what `pnpm check`'s
 * variants check reads (the variant names and values against the docs, every slot drawn, semantic utilities only). A converted component's
 * spec is added here in the same change as its kit files; the recipes in `../recipes` keep serving the components not converted yet.
 */
import type { VariantSpec } from "../variants";
import { buttonSpec } from "./actions/button";
import { separatorSpec } from "./display/separator";
import { checkboxPhone, checkboxSpec } from "./inputs/checkbox";
import { fieldSpec } from "./inputs/field";
import { inputSpec } from "./inputs/input";
import { inputGroupSpec } from "./inputs/input-group";
import { labelSpec } from "./inputs/label";
import { radioGroupPhone, radioGroupSpec } from "./inputs/radio-group";
import { selectSheet, selectSpec } from "./inputs/select";
import { switchPhone, switchSpec } from "./inputs/switch";
import { alertDialogSheet, alertDialogSpec } from "./overlays/alert-dialog";
import { dialogSheet, dialogSpec } from "./overlays/dialog";

export { alertDialogSheet, alertDialogSpec, buttonSpec, checkboxPhone, checkboxSpec, dialogSheet, dialogSpec, fieldSpec, inputGroupSpec, inputSpec, labelSpec, radioGroupPhone, radioGroupSpec, selectSheet, selectSpec, separatorSpec, switchPhone, switchSpec };

export const variantSpecs = {
  button: buttonSpec,
  separator: separatorSpec,
  label: labelSpec,
  input: inputSpec,
  "input-group": inputGroupSpec,
  field: fieldSpec,
  select: selectSpec,
  checkbox: checkboxSpec,
  switch: switchSpec,
  "radio-group": radioGroupSpec,
  dialog: dialogSpec,
  "alert-dialog": alertDialogSpec,
} as const satisfies Record<string, VariantSpec>;
