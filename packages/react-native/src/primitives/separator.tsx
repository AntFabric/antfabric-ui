// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import { Slot } from './slot';
import * as React from 'react';
import { View } from 'react-native';
import type { RootProps, RootRef } from './separator.types';
type RootComponentProps = RootProps & React.RefAttributes<RootRef>;

const Root = ({
  asChild,
  decorative,
  orientation = 'horizontal',
  ref,
  ...props
}: RootComponentProps) => {
  const Component = asChild ? Slot : View;
  return (
    <Component
      role={decorative ? 'presentation' : 'separator'}
      aria-hidden={!!decorative}
      aria-orientation={orientation}
      ref={ref}
      {...props}
    />
  );
};

Root.displayName = 'RootSeparator';

export { Root };
