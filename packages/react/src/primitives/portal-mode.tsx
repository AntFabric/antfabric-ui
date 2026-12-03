/**
 * Where overlays go.
 *
 * - Portalled (the default): into the host element the nearest `AntFabricRoot` keeps in `<body>` (`PortalContainerContext`), which carries
 *   the root's attributes (`data-af-platform`, the scheme, the OS, the theme id) and its font, so a menu or dialog out of the root still
 *   finds every token variable, all scoped to `[data-af-platform]`. A `container` the app passes wins; with no root above, `<body>`.
 * - Inline: `AntFabricRoot portal={false}` turns it on: every overlay's portal renders its children where it stands instead of through
 *   Radix's Portal (which renders nothing on the server). The catalogue and `pnpm check` draw open overlays this way. Radix positions
 *   popper content with a `position: fixed` wrapper; the kit's sheet neutralises it under `[data-af-portal=inline]`.
 */
import { createContext, Fragment, useContext, type ComponentProps, type ComponentType, type ReactNode } from "react";
import { Portal as RadixPortal } from "radix-ui";

/** `true`: Radix's Portal (default). `false`: render in place. */
export const PortalModeContext = createContext<boolean>(true);

/** The host element the nearest `AntFabricRoot` keeps in `<body>` for its overlays; null on the server, inline, or with no root above. */
export const PortalContainerContext = createContext<HTMLElement | null>(null);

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
  /** Where the portal mounts (default: the root's overlay host, else `document.body`). Ignored in inline mode. */
  container?: ComponentProps<typeof RadixPortal.Root>["container"];
}

export function Portal({ children, container }: PortalProps) {
  const portal = useContext(PortalModeContext);
  const host = useContext(PortalContainerContext);
  return portal ? <RadixPortal.Root container={container ?? host ?? undefined}>{children}</RadixPortal.Root> : <Fragment>{children}</Fragment>;
}

/** Wraps a Radix `*.Portal` part (`Dialog.Portal`, `Popover.Portal`…): into the root's overlay host unless given a container, in place in inline mode. */
export function inlinePortal<P extends { children?: ReactNode; container?: Element | DocumentFragment | null }>(Real: ComponentType<P>) {
  return function InlinePortal(props: P) {
    const portal = useContext(PortalModeContext);
    const host = useContext(PortalContainerContext);
    return portal ? <Real {...props} container={props.container ?? host ?? undefined} /> : <Fragment>{props.children}</Fragment>;
  };
}
