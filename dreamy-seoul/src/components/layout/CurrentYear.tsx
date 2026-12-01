"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Muestra el año actual sin leer la hora durante el prerenderizado.
 * En el servidor usa 2026 y en el navegador se ajusta al año real.
 */
export default function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => 2026,
  );

  return <>{year}</>;
}
