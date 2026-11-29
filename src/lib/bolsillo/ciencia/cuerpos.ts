/**
 * La ficha entera de ciencia, para cuando lo esencial no basta (por ejemplo,
 * si un día la charla o una pantalla quieren enseñar sus fuentes). Va aparte de
 * `ciencia.ts` para que quien solo arma el bloque no arrastre los cuerpos.
 */

import { CUERPOS_DE_CIENCIA, FICHAS_DE_CIENCIA } from './indice.generado';
import type { FichaDeCiencia } from './tipos';

export function fichaDeCiencia(id: string): FichaDeCiencia | undefined {
  return FICHAS_DE_CIENCIA.find((f) => f.id === id);
}

export function cuerpoDeFicha(id: string): string | undefined {
  return CUERPOS_DE_CIENCIA[id];
}
