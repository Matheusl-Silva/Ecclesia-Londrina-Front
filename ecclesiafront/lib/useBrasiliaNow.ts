"use client";

import { useSyncExternalStore } from "react";
import { brasiliaNow, type BrasiliaNow } from "./time";

const subscribe = (callback: () => void) => {
  const id = window.setInterval(callback, 20_000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", callback);
  };
};

const getMinuteStamp = () => Math.floor(Date.now() / 60_000);
const getServerStamp = () => null;

/**
 * Relógio que muda a cada minuto. No servidor devolve null, para a tela
 * mostrar o carregamento em vez de uma hora errada.
 */
export function useBrasiliaNow(): BrasiliaNow | null {
  const stamp = useSyncExternalStore(subscribe, getMinuteStamp, getServerStamp);
  return stamp === null ? null : brasiliaNow(stamp * 60_000);
}
