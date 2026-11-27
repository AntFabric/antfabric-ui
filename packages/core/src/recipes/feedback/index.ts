// Recipes for the feedback components: one file per component, listed here.
import { toast } from "./toast";
import { toastRegion } from "./toast-region";

export const feedback = { toast, "toast-region": toastRegion } as const;
