/**
 * Lo que cuesta cada cosa en créditos de aura.
 *
 * Copia de la regla de aura Studio (`aura-studio/api/_precios.ts`): coste del
 * proveedor × 3,75 (el MULTIPLICADOR de aura Studio desde el 3-nov-2026), a 0,05 € el crédito, 0,92 € por dólar, redondeado hacia
 * arriba y nunca menos de 1. Los costes por modelo son los de `usdMusica`.
 * Si allí cambia un precio, cambia aquí: lo que dice el botón tiene que ser
 * lo que cobra el monedero. Quien cobra de verdad es aura Studio; esto solo
 * lo enseña antes.
 */

import type { MotorId, Receta } from './tipos';

export const USD_EUR = 0.92;
/**
 * El de aura Studio (`api/_precios.ts`, MULTIPLICADOR), que es quien cobra. El 28-nov se bajó aquí a 3 mirando el
 * laboratorio (`aura-project-2`), y el botón decía 6 créditos por una canción de la que se cobran 7 (25-dic-2026).
 */
export const MULTIPLICADOR = 3.75;
export const EUR_POR_CREDITO = 0.05;

/** Lo mismo que `usdMusica` de aura Studio (`api/_precios.ts`): 30 s si no viene, entre 5 y 180. */
export function usdMusica(motor: MotorId, segundosPedidos: number): number {
  const n = Number(segundosPedidos);
  const s = Math.max(5, Math.min(180, Number.isFinite(n) ? n : 30));
  switch (motor) {
    case 'lyria-4':
    case 'lyria-3.5':
      return 0.1;
    case 'lyria2':
      return 0.1;
    case 'eleven-music':
      return 0.6 * Math.ceil(s / 60);
    case 'minimax-music-3':
      return 0.002 * s;
    case 'stable-audio':
      return 0.0376;
    case 'minimax-music':
      return 0.15;
    case 'ace-step':
      return 0.0002 * s;
    case 'lyria3-base':
      return 0.04;
    case 'diffrhythm':
      return 0.01 * (s <= 95 ? 10 : 29);
    case 'sonilo':
      return 0.0025 * Math.max(10, s);
    case 'cassette':
      return 0.02 * Math.ceil(Math.max(10, s) / 60);
    case 'falso':
      return 0;
    case 'lyria3':
    default:
      return 0.08;
  }
}

export function creditosDeCosteEur(eur: number): number {
  if (eur <= 0) return 0;
  return Math.max(1, Math.ceil((eur * MULTIPLICADOR) / EUR_POR_CREDITO - 1e-9));
}

/**
 * Los segundos que se le piden al motor. Un paisaje no se genera entero: se
 * genera un trozo pensado para repetirse (como mucho 180 s) y el móvil lo
 * alarga gratis.
 */
export function segundosAGenerar(receta: Pick<Receta, 'tipo' | 'duracionSeg' | 'motor'>): number {
  if (receta.tipo === 'paisaje') return 150;
  return Math.max(30, Math.min(receta.motor === 'lyria-4' ? 300 : 180, Math.round(receta.duracionSeg)));
}

/** Créditos de generar una pieza con esta receta. */
export function creditosDeReceta(receta: Pick<Receta, 'tipo' | 'duracionSeg' | 'motor'>): number {
  return creditosDeCosteEur(usdMusica(receta.motor, segundosAGenerar(receta)) * USD_EUR);
}

/** Un boceto de 30 s para comprobar el rumbo antes de la entera (Lyria 3 Clip). */
export function creditosDeBoceto(): number {
  return creditosDeCosteEur(usdMusica('lyria3-base', 30) * USD_EUR);
}

/** Lo que se dice en un botón: «6 créditos», «1 crédito», «Gratis». */
export function textoCreditos(creditos: number): string {
  if (creditos <= 0) return 'Gratis';
  return creditos === 1 ? '1 crédito' : `${creditos} créditos`;
}
