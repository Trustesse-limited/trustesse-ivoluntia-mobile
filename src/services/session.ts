/**
 * "Session expired" signal. The query client calls `notifySessionExpired()` on any 401;
 * AuthProvider listens, signs the user out and the login screen explains why.
 * (A tiny event emitter, like a Subject in an Angular service.)
 */
type Listener = () => void;
const listeners = new Set<Listener>();

export function onSessionExpired(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifySessionExpired() {
  listeners.forEach((l) => l());
}
