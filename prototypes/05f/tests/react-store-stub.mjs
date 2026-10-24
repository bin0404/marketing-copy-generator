// Unit tests only: inspect actual store snapshots without mounting a React tree.
export const useSyncExternalStore=(_subscribe,snapshot)=>snapshot();
export const useMemo=fn=>fn();
