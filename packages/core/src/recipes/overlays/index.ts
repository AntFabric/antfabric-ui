// Recipes for the overlays components: one file per component, listed here.
import { commandPalette } from "./command-palette";
import { contextMenu } from "./context-menu";
import { dialog } from "./dialog";
import { menu } from "./menu";

export const overlays = { "command-palette": commandPalette, "context-menu": contextMenu, dialog, menu } as const;
