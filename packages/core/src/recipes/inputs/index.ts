// Recipes for the inputs components: one file per component, listed here.
import { checkbox } from "./checkbox";
import { chip } from "./chip";
import { radioGroup } from "./radio-group";
import { searchField } from "./search-field";
import { select } from "./select";
import { switchRecipe } from "./switch";
import { textArea } from "./text-area";

export const inputs = { checkbox, chip, "radio-group": radioGroup, "search-field": searchField, select, switch: switchRecipe, "text-area": textArea } as const;
