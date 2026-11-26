// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import type { PressableRef, SlottablePressableProps } from './types';

type RootProps = SlottablePressableProps & {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  disabled?: boolean;
};

type RootRef = PressableRef;

export type { RootProps, RootRef };
