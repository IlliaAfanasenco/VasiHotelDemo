"use client";

import { useSyncExternalStore } from "react";

/**
 * Browser/device capabilities used by the mobile shell. These are the seams
 * for future PWA work (service worker, install prompt, offline queue).
 */

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

function isTextField(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) {
    return !["checkbox", "radio", "file", "button", "submit"].includes(el.type);
  }
  return false;
}

function subscribeKeyboard(cb: () => void) {
  const vv = window.visualViewport;
  vv?.addEventListener("resize", cb);
  document.addEventListener("focusin", cb);
  document.addEventListener("focusout", cb);
  // A focused field that is removed (a closing sheet, a submitted form) fires no
  // blur event, which would leave the bottom navigation hidden.
  const observer = new MutationObserver(cb);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    vv?.removeEventListener("resize", cb);
    document.removeEventListener("focusin", cb);
    document.removeEventListener("focusout", cb);
  };
}

/**
 * True while the on-screen keyboard is probably open. Used to hide fixed
 * bottom chrome so it never covers the field being typed into.
 */
export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(
    subscribeKeyboard,
    () => {
      const vv = window.visualViewport;
      const shrunk = !!vv && vv.height < window.innerHeight * 0.75;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      return shrunk || (touch && isTextField(document.activeElement));
    },
    () => false,
  );
}
