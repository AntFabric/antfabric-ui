// Recipes for the overlays components: one file per component, listed here.
import { bottomSheet } from "./bottom-sheet";
import { commandPalette } from "./command-palette";
import { contextMenu } from "./context-menu";
import { dialog } from "./dialog";
import { menu } from "./menu";
import { sheet } from "./sheet";

export const overlays = { "bottom-sheet": bottomSheet, "command-palette": commandPalette, "context-menu": contextMenu, dialog, menu, sheet } as const;
