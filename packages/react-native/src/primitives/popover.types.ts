// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import type {
  ForceMountable,
  PositionedContentProps,
  PressableRef,
  SlottablePressableProps,
  SlottableViewProps,
  ViewRef,
} from './types';

type RootProps = SlottableViewProps & {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when `open` is not given. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The screen behind is hidden from a screen reader while it is open (`aria-modal` on the panel). This repository's addition to upstream. */
  modal?: boolean;
};
interface PortalProps extends ForceMountable {
  children: React.ReactNode;
  /**
   * Platform: NATIVE ONLY
   */
  hostName?: string;
  /**
   * Platform: WEB ONLY
   */
  container?: HTMLElement | null | undefined;
}

type OverlayProps = ForceMountable &
  SlottablePressableProps & {
    closeOnPress?: boolean;
  };

type TriggerProps = SlottablePressableProps;
type ContentProps = SlottableViewProps &
  PositionedContentProps & {
    /**
     * Platform: WEB ONLY
     */
    onOpenAutoFocus?: (event: Event) => void;
  };
type CloseProps = SlottablePressableProps;

type CloseRef = PressableRef;
type ContentRef = ViewRef;
type OverlayRef = PressableRef;
type RootRef = ViewRef;
type TriggerRef = PressableRef & {
  open: () => void;
  close: () => void;
};

export type {
  CloseProps,
  CloseRef,
  ContentProps,
  ContentRef,
  OverlayProps,
  OverlayRef,
  PortalProps,
  RootProps,
  RootRef,
  TriggerProps,
  TriggerRef,
};
