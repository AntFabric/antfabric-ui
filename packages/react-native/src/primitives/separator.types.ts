// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import type { SlottableViewProps, ViewRef } from './types';

type RootProps = SlottableViewProps & {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
};

type RootRef = ViewRef;

export type { RootProps, RootRef };
