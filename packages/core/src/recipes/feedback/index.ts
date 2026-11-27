// Recipes for the feedback components: one file per component, listed here.
import { emptyState } from "./empty-state";
import { toast } from "./toast";
import { toastRegion } from "./toast-region";

export const feedback = { "empty-state": emptyState, toast, "toast-region": toastRegion } as const;
