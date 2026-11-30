/**
 * Inline-portal mode. `AntFabricRoot portal={false}` turns it on: every overlay's portal renders its children where it stands instead
 * of through Radix's Portal (which renders nothing on the server). The catalogue and `pnpm check` draw open overlays this way.
 * Radix positions popper content with a `position: fixed` wrapper; the kit's sheet neutralises it under `[data-af-portal=inline]`.
 */
import { createContext, Fragment, useContext, type ComponentProps, type ComponentType, type ReactNode } from "react";
import { Portal as RadixPortal } from "radix-ui";

/** `true`: Radix's Portal (default). `false`: render in place. */
export const PortalModeContext = createContext<boolean>(true);

/** Content Security Policy nonce, for the Radix parts that take one. */
export const NonceContext = createContext<string | undefined>(undefined);

export function usePortalMode(): boolean {
  return useContext(PortalModeContext);
}

export function useNonce(): string | undefined {
  return useContext(NonceContext);
}

export interface PortalProps {
  children?: ReactNode;
  /** Where the portal mounts (default: `document.body`). Ignored in inline mode. */
  container?: ComponentProps<typeof RadixPortal.Root>["container"];
}

export function Portal({ children, container }: PortalProps) {
  const portal = useContext(PortalModeContext);
  return portal ? <RadixPortal.Root container={container}>{children}</RadixPortal.Root> : <Fragment>{children}</Fragment>;
}

/** Wraps a Radix `*.Portal` part (`Dialog.Portal`, `Popover.Portal`…) so it renders in place in inline mode. */
export function inlinePortal<P extends { children?: ReactNode }>(Real: ComponentType<P>) {
  return function InlinePortal(props: P) {
    const portal = useContext(PortalModeContext);
    return portal ? <Real {...props} /> : <Fragment>{props.children}</Fragment>;
  };
}
