/** Los tipos de `skills-musica-indice.mjs`, para que el test lo importe con `strict`. */

export const RUTA_PACK: string;
export const RUTA_INDICE: string;
export const RUTA_TERCEROS: string;

export interface ResultadoDelPack {
  /** El texto de `indice.generado.ts` tal y como saldría ahora. */
  indice: string;
  /** El texto de `TERCEROS.md` tal y como saldría ahora. */
  terceros: string;
  /** Lo que incumple las reglas del pack. Vacío = todo bien. */
  problemas: string[];
  ids: string[];
}

export function generar(raiz?: string): ResultadoDelPack;
