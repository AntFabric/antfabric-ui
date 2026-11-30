// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import * as React from 'react';
import { Platform } from 'react-native';

function useIsomorphicLayoutEffect(
  effect: React.EffectCallback,
  dependencies?: React.DependencyList
) {
  if (Platform.OS === 'web' && typeof (globalThis as { window?: unknown }).window === 'undefined') {
    React.useEffect(effect, dependencies);
  } else {
    React.useLayoutEffect(effect, dependencies);
  }
}

export { useIsomorphicLayoutEffect };
