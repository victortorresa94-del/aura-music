/**
 * La regla de salud del cerebro, en código (plan §4.a, «no se discute»).
 *
 * «Migraña», «ansiedad» o «no duermo» son datos de salud (RGPD, art. 9). El
 * cerebro de música NO deduce ni etiqueta ninguna condición: nada que lo
 * parezca entra como gusto, momento o lección, y nada que lo parezca sale
 * hacia el modelo. Es una red doble: se mira al ENTRAR (`seGuarda`) y otra vez
 * al SALIR (`resumenParaLaCharla`), por si algo viejo o tocado a mano se colara.
 *
 * Y la regla de los artistas: un artista real se guarda como rasgos (lo
 * traduce la charla); su nombre nunca entra en el cerebro, así nunca puede
 * viajar al modelo de música.
 */

import { normalizar, PALABRAS_DE_SALUD } from '../crear/interpretar';
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';

/**
 * Lo que suena a condición de salud, también lo que `PALABRAS_DE_SALUD` no
 * caza. Va sobre el texto SIN tildes y en minúsculas (`normalizar`). Ante la
 * duda, fuera: quedarse corto es aprender menos; pasarse es guardar un dato de
 * salud, y eso no se arregla.
 */
const SALUD_AMPLIA = new RegExp(
  '\\b(' +
    [
      'migran\\w*',
      'jaqueca\\w*',
      'cefalea\\w*',
      'dolor\\w*',
      'duele\\w*',
      'insomni\\w*',
      'no (?:puedo )?dormir',
      'no duermo',
      'ansie\\w*',
      'ansios\\w*',
      'depresi\\w*',
      'deprimid\\w*',
      'panico',
      'crisis',
      'tdah?',
      'hiperactiv\\w*',
      'autis\\w*',
      'asperger',
      'tinnitus',
      'acufeno\\w*',
      'fibromialgia',
      'epilep\\w*',
      'enferm\\w*',
      'medicacion',
      'medicamento\\w*',
      'pastilla\\w*',
      'terapia\\w*',
      'terapeut\\w*',
      'psicolog\\w*',
      'psiquiatr\\w*',
      'trauma\\w*',
      'burn ?out',
      'embaraz\\w*',
      'alzheimer',
      'demencia',
      'parkinson',
      'cancer',
      'quimio\\w*',
      'esclerosis',
      'diabet\\w*',
      'asma',
      'apnea',
      'bipolar',
      'toc',
      'hipertension',
      'tension alta',
      'sintoma\\w*',
      'diagnostic\\w*',
      'migraine',
      'headache',
      'insomnia',
      'anxiety',
      'depression',
      'adhd',
      'pain',
    ].join('|') +
    ')\\b',
  'u',
);

/** ¿Nombra (o se parece a) una condición de salud? */
export function pareceSalud(texto: string | undefined | null): boolean {
  if (!texto) return false;
  if (PALABRAS_DE_SALUD.test(texto) || PROMESAS_DE_SALUD.test(texto)) return true;
  return SALUD_AMPLIA.test(normalizar(texto));
}

/**
 * Una palabra con mayúscula que no va al principio: casi siempre un nombre
 * propio (un artista, una persona). El cerebro no guarda nombres.
 */
function llevaNombrePropio(texto: string): boolean {
  const palabras = texto.trim().split(/\s+/);
  return palabras.slice(1).some((p) => /^[A-ZÁÉÍÓÚÑ][\p{L}'’.-]+/u.test(p));
}

/** ¿Puede entrar en el cerebro? Ni salud, ni imitar a nadie, ni nombres propios. */
export function seGuarda(texto: string | undefined | null): texto is string {
  if (!texto || !texto.trim()) return false;
  if (pareceSalud(texto)) return false;
  if (pareceImitacion(texto)) return false;
  if (llevaNombrePropio(texto)) return false;
  return true;
}
