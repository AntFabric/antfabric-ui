// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import type { SlottableViewProps, ViewRef } from './types';

type RootProps = SlottableViewProps & {
  value?: number | null | undefined;
  max?: number;
  getValueLabel?(value: number, max: number): string;
};

type IndicatorProps = SlottableViewProps;

type RootRef = ViewRef;
type IndicatorRef = ViewRef;

export type { IndicatorProps, IndicatorRef, RootProps, RootRef };
