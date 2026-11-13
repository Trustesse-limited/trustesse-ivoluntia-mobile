/**
 * Online / offline state (global states). `expo-network` tells us when the connection
 * changes; we pass that to TanStack Query's `onlineManager`, which:
 * - refetches what's on screen when the connection comes back (refetchOnReconnect)
 * - lets `useIsOnline()` show the "You're offline" strip under every header
 *
 * Like an Angular service holding a BehaviorSubject: one source of truth, many subscribers.
 */
import { useSyncExternalStore } from 'react';
import * as Network from 'expo-network';
import { onlineManager } from '@tanstack/react-query';

/** DEV: pretend to be offline without touching the phone's settings (More → Developer tools). */
let forcedOffline = false;
let deviceOnline = true;
let notify: ((online: boolean) => void) | undefined;

const push = () => notify?.(deviceOnline && !forcedOffline);

/**
 * Offline = no connection, or (Android) connected but no internet.
 * `isInternetReachable` can be undefined while the phone is still checking: treat as online.
 */
const isOnline = (s: Network.NetworkState) => s.isConnected !== false && s.isInternetReachable !== false;

onlineManager.setEventListener((setOnline) => {
  notify = setOnline;
  Network.getNetworkStateAsync()
    .then((s) => {
      deviceOnline = isOnline(s);
      push();
    })
    .catch(() => {});
  const sub = Network.addNetworkStateListener((s) => {
    deviceOnline = isOnline(s);
    push();
  });
  return () => {
    sub.remove();
    notify = undefined;
  };
});

export function setForcedOffline(value: boolean) {
  forcedOffline = value;
  push();
}
export const isForcedOffline = () => forcedOffline;

/** True while the app can reach the internet. Re-renders when that changes. */
export function useIsOnline() {
  return useSyncExternalStore(
    (cb) => onlineManager.subscribe(cb),
    () => onlineManager.isOnline(),
  );
}
