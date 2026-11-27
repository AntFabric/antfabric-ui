// Recipes for the inputs components: one file per component, listed here.
import { chip } from "./chip";
import { searchField } from "./search-field";
import { select } from "./select";

export const inputs = { chip, "search-field": searchField, select } as const;
