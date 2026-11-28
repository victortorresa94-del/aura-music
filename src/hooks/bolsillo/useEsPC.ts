'use client';

/**
 * ¿Se está viendo en un PC? Desde 1024 px de ancho, aura Music de bolsillo se
 * monta como la de escritorio: raíl a la izquierda, contenido ancho y la barra
 * de reproducción abajo, a lo ancho (Víctor, 28-nov-2026: «en PC no está
 * optimizado, está solo para móvil»). Por debajo, el móvil de siempre.
 *
 * Se decide por el ANCHO, no por el tipo de aparato: un iPad apaisado con
 * teclado se usa como un PC y un portátil con la ventana estrecha, como un
 * móvil. Sin `window` (servidor, tests) es `false`: se pinta el móvil.
 */

import { useSyncExternalStore } from 'react';

export const CONSULTA_PC = '(min-width: 1024px)';

type ConMatchMedia = { matchMedia?: (consulta: string) => { matches: boolean } };

/** Lo que dice la consulta en este navegador; `false` si no hay navegador. */
export function esPCEn(ventana: ConMatchMedia | undefined): boolean {
  if (!ventana || typeof ventana.matchMedia !== 'function') return false;
  try {
    return ventana.matchMedia(CONSULTA_PC).matches;
  } catch {
    return false;
  }
}

function ventana(): ConMatchMedia | undefined {
  return typeof window === 'undefined' ? undefined : window;
}

function suscribir(avisar: () => void): () => void {
  const w = ventana();
  if (!w || typeof window.matchMedia !== 'function') return () => undefined;
  const consulta = window.matchMedia(CONSULTA_PC);
  // Safari anterior a 14 solo tiene `addListener`.
  if (typeof consulta.addEventListener === 'function') {
    consulta.addEventListener('change', avisar);
    return () => consulta.removeEventListener('change', avisar);
  }
  consulta.addListener(avisar);
  return () => consulta.removeListener(avisar);
}

export function useEsPC(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => esPCEn(ventana()),
    () => false,
  );
}
