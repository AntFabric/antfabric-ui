// Recipes for the shell components: one file per component, listed here.
import { tabBar } from "./tab-bar";
import { workspaceSwitcher } from "./workspace-switcher";

export const shell = {
  "tab-bar": tabBar,
  "workspace-switcher": workspaceSwitcher,
} as const;
