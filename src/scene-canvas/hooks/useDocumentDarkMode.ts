// src/scene-canvas/hooks/useDocumentDarkMode.ts

import { useSyncExternalStore } from "react";

export function readDocumentDarkMode(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

// Tracks the host app's html[data-theme] so scenes swap light/dark with the rest of the UI.
export function useDocumentDarkMode(): boolean {
  return useSyncExternalStore(subscribe, readDocumentDarkMode, () => false);
}
