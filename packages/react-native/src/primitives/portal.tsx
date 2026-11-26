// Vendored from roninoss/rn-primitives (MIT) at 1bebe66: native source only. See NOTICE.
import * as React from 'react';
import { Platform, type View, type ViewStyle } from 'react-native';

const DEFAULT_PORTAL_HOST = 'INTERNAL_PRIMITIVE_DEFAULT_HOST_NAME';

type PortalMap = Map<string, React.ReactNode>;
type PortalHostMap = Map<string, PortalMap>;

// A small external store in place of upstream's zustand.
type PortalState = { map: PortalHostMap };
let state: PortalState = {
  map: new Map<string, PortalMap>().set(DEFAULT_PORTAL_HOST, new Map<string, React.ReactNode>()),
};
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getState = () => state;
const setState = (update: (prev: PortalState) => PortalState) => {
  state = update(state);
  listeners.forEach((listener) => listener());
};
const usePortal = <T,>(select: (s: PortalState) => T): T =>
  select(React.useSyncExternalStore(subscribe, getState, getState));

const updatePortal = (hostName: string, name: string, children: React.ReactNode) => {
  setState((prev) => {
    const next = new Map(prev.map);
    const portal = next.get(hostName) ?? new Map<string, React.ReactNode>();
    portal.set(name, children);
    next.set(hostName, portal);
    return { map: next };
  });
};
const removePortal = (hostName: string, name: string) => {
  setState((prev) => {
    const next = new Map(prev.map);
    const portal = next.get(hostName) ?? new Map<string, React.ReactNode>();
    portal.delete(name);
    next.set(hostName, portal);
    return { map: next };
  });
};

export function PortalHost({ name = DEFAULT_PORTAL_HOST }: { name?: string }) {
  const portalMap = usePortal((state) => state.map).get(name) ?? new Map<string, React.ReactNode>();
  if (portalMap.size === 0) return null;
  // Key each portal's subtree by its portal name. A keyless fragment makes React
  // reconcile portals by array position, so removing one portal slides every later
  // portal onto its predecessor's component instances: same-type nodes silently
  // inherit the predecessor's state and diverging nodes are torn down and remounted.
  return (
    <>
      {Array.from(portalMap.entries()).map(([portalName, children]) => (
        <React.Fragment key={portalName}>{children}</React.Fragment>
      ))}
    </>
  );
}

export function Portal({
  name,
  hostName = DEFAULT_PORTAL_HOST,
  children,
}: {
  name: string;
  hostName?: string;
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    updatePortal(hostName, name, children);
  }, [hostName, name, children]);

  React.useEffect(() => {
    return () => {
      removePortal(hostName, name);
    };
  }, [hostName, name]);

  return null;
}

const ROOT: ViewStyle = {
  flex: 1,
};

/**
 * @deprecated upstream recommends `FullWindowOverlay` from react-native-screens around the host instead.
 */
export function useModalPortalRoot() {
  const ref = React.useRef<View>(null);
  const [sideOffset, setSideOffSet] = React.useState(0);

  const onLayout = React.useCallback(() => {
    if (Platform.OS === 'web') return;
    ref.current?.measure((_x, _y, _width, _height, _pageX, pageY) => {
      setSideOffSet(-pageY);
    });
  }, []);

  return {
    ref,
    sideOffset,
    onLayout,
    style: ROOT,
  };
}
