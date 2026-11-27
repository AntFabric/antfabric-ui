// Recipes for the inputs components: one file per component, listed here.
import { searchField } from "./search-field";
import { select } from "./select";

export const inputs = { "search-field": searchField, select } as const;
