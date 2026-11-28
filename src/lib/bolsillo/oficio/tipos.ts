/**
 * Una skill del pack «musica», tal como la deja el índice generado
 * (`scripts/skills-musica-indice.mjs` → `indice.generado.ts`). Sin el cuerpo:
 * ese va aparte (`CUERPOS_DE_MUSICA`) y solo se lee si hace falta entero.
 */
export interface SkillDeMusica {
  /** `musica-…`, igual que su carpeta. Es una CLAVE: no se renombra. */
  id: string;
  /** Para personas: «Funk de verdad». */
  nombre: string;
  /** El «Cuando…» de su description: cuándo toca usarla. */
  cuando: string;
  /** Palabras sueltas, sin tildes. También disparan la skill. */
  etiquetas: string[];
  /**
   * Disparadores extra, normalizados y sin tildes. «x*» = una palabra que
   * empieza por x; «~x» = débil (en un estilo, solo elige si no se nombra otro
   * género: «chill» es un matiz, «funk» es el ADN).
   */
  palabras: string[];
  /** Es un estilo (`musica-estilo-…`): como mucho uno por turno. */
  estilo: boolean;
  /** «revisar con Víctor»: escrita por la casa y pendiente de su sí. */
  borrador?: string;
  /** El repositorio del que se adaptó, y su licencia (MIT, Apache-2.0 o CC-BY-4.0). */
  fuente?: string;
  licencia?: string;
  /** Las viñetas de «## Lo esencial»: lo que entra en el turno. ≤ 800 caracteres. */
  esencial: string;
  /** Huella corta de su SKILL.md. */
  huella: string;
}
