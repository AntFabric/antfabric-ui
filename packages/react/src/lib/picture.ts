import { useAutoFocus } from "../platform";
import { usePortalMode } from "../primitives/portal-mode";

/**
 * Whether the overlay below is a picture: drawn in place (`AntFabricRoot portal={false}`) under `autoFocus={false}`, as a catalogue page draws
 * many open overlays side by side. A picture moves no focus and neither Escape nor a press elsewhere on the page closes it. Everywhere else (an
 * app, `pnpm check`) an overlay is the real one Radix draws.
 */
export function usePicture(): boolean {
  const allowed = useAutoFocus();
  const portalled = usePortalMode();
  return !portalled && !allowed;
}
