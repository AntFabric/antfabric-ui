// Recipes for the shell components: one file per component, listed here.
import { appMenuBar } from "./app-menu-bar";
import { tabBar } from "./tab-bar";

export const shell = {
  "app-menu-bar": appMenuBar,
  "tab-bar": tabBar,
} as const;
