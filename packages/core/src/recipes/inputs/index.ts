// Recipes for the inputs components: one file per component, listed here.
import { chip } from "./chip";
import { searchField } from "./search-field";
import { select } from "./select";
import { textArea } from "./text-area";

export const inputs = { chip, "search-field": searchField, select, "text-area": textArea } as const;
