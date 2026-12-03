import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
/** Native content remains complete while JS is absent or has not hydrated. */
export function useEnhanced() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
