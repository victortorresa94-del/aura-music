/**
 * Una ficha de la biblioteca de ciencia de la música, tal como la deja el
 * índice generado (`scripts/ciencia-musica-indice.mjs` → `indice.generado.ts`).
 * Sin el cuerpo: ese va aparte (`CUERPOS_DE_CIENCIA`) y solo se lee si hace
 * falta entero.
 */

/**
 * La escala de evidencia de la casa:
 * A = metaanálisis o revisiones sistemáticas que coinciden;
 * B = ensayos controlados con resultados razonables;
 * C = pocos estudios, pequeños o contradictorios;
 * D = sin pruebas o refutado (se dice tal cual).
 */
export type NivelDeEvidencia = 'A' | 'B' | 'C' | 'D';

/** Una fuente con DOI o PMID comprobado. Las normas sin DOI no cuentan aquí. */
export interface FuenteComprobada {
  /** «doi:…» o «pmid:…»: lo que identifica la fuente aunque salga en dos fichas. */
  clave: string;
  doi?: string;
  pmid?: string;
  /** Si es una revisión: cuántos estudios primarios dice cubrir. */
  estudios?: number;
}

export interface FichaDeCiencia {
  /** `ciencia-…`, igual que su carpeta. Es una CLAVE: no se renombra. */
  id: string;
  /** Para personas: «Música para dormir». */
  titulo: string;
  evidencia: NivelDeEvidencia;
  /** Temas, sin tildes. No disparan la ficha: para eso están `palabras`. */
  etiquetas: string[];
  /**
   * Los disparadores, normalizados y sin tildes. «x*» = una palabra que
   * empieza por x; «~x» = débil (suma, pero sola no basta para que la ficha
   * entre).
   */
  palabras: string[];
  /** AAAA-MM-DD: cuándo se comprobaron sus fuentes por última vez. */
  actualizado: string;
  /** La primera viñeta de «Lo que aura puede decir». */
  puede: string;
  /** La primera viñeta de «Lo que aura NO dice nunca». */
  nunca: string;
  /** La primera viñeta de «Cómo se lleva a la receta». */
  receta: string;
  /** Lo que entra en el turno: título con su evidencia y las tres líneas de arriba. */
  esencial: string;
  fuentes: FuenteComprobada[];
  /** Huella corta de su FICHA.md. */
  huella: string;
}
