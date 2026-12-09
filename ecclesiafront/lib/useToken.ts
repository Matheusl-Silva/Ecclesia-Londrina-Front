"use client";

import { useSyncExternalStore } from "react";
import { CHANGE_EVENT, getToken } from "./auth";

const subscribe = (callback: () => void) => {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};

/** Token atual. `undefined` enquanto a página ainda não abriu no navegador. */
export function useToken(): string | null | undefined {
  return useSyncExternalStore(subscribe, getToken, () => undefined);
}
