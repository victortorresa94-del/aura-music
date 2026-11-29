/** Los tipos de `ciencia-musica-indice.mjs`, para que el test lo importe con `strict`. */

export const RUTA_BIBLIOTECA: string;
export const RUTA_INDICE: string;
export const SECCIONES: string[];
export const EVIDENCIAS: Record<'A' | 'B' | 'C' | 'D', string>;
export const MAX_ESENCIAL: number;

export interface ResultadoDeLaBiblioteca {
  /** El texto de `indice.generado.ts` tal y como saldría ahora. */
  indice: string;
  /** Lo que incumple las reglas de la biblioteca. Vacío = todo bien. */
  problemas: string[];
  ids: string[];
  /** Fuentes distintas con DOI o PMID. */
  fuentes: number;
  /** Cuántas de ellas son revisiones con su número de estudios. */
  revisiones: number;
  /** Estudios primarios que dicen cubrir esas revisiones, sumados. */
  estudios: number;
}

export function generar(raiz?: string): ResultadoDeLaBiblioteca;

export function esencialDe(f: { titulo: string; evidencia: string; puede: string; nunca: string; receta: string }): string;
