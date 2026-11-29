/**
 * La escala de evidencia en palabras. Es COPIA de `EVIDENCIAS` en
 * `scripts/ciencia-musica-indice.mjs` (que es JS y no se puede importar desde
 * aquí sin arrastrar `node:fs`): `indice.test.ts` comprueba que son iguales.
 */

import type { NivelDeEvidencia } from './tipos';

export const EVIDENCIAS_EN_PALABRAS: Readonly<Record<NivelDeEvidencia, string>> = {
  A: 'revisiones que coinciden',
  B: 'ensayos con resultados razonables',
  C: 'pocos estudios o contradictorios',
  D: 'sin pruebas o refutado',
};
