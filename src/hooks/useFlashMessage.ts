import { useSyncExternalStore } from 'react';

const DISPLAY_TIME_MS = 3000;

let currentMessage: string | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function showFlashMessage(message: string) {
  currentMessage = message;
  if (hideTimer !== null) clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    currentMessage = null;
    hideTimer = null;
    notify();
  }, DISPLAY_TIME_MS);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentMessage;
}

export function useFlashMessage(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot);
}
