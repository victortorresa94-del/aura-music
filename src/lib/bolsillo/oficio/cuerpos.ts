/**
 * El cuerpo entero de una skill del pack «musica», para cuando lo esencial no
 * basta (por ejemplo, si un día la charla pide leer una entera). Va aparte de
 * `oficio.ts` para que quien solo arma el bloque no arrastre los ~80 KB de
 * cuerpos.
 */

import { CUERPOS_DE_MUSICA, SKILLS_DE_MUSICA } from './indice.generado';
import type { SkillDeMusica } from './tipos';

export function skillDeMusica(id: string): SkillDeMusica | undefined {
  return SKILLS_DE_MUSICA.find((s) => s.id === id);
}

export function cuerpoDeSkill(id: string): string | undefined {
  return CUERPOS_DE_MUSICA[id];
}
