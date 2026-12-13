"use client";

import { useEffect } from "react";

/** Registra el service worker (solo en producción) y pide almacenamiento persistente. */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  return null;
}
