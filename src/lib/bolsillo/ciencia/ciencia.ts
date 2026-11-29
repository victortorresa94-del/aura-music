/**
 * LA CIENCIA PARA ESTE TURNO: qué fichas de la biblioteca de ciencia de la
 * música (`ciencia-musica/`) vienen a cuento con lo que acaba de decir la
 * persona, y lo esencial de cada una en un bloque corto para la charla.
 *
 * Víctor, 29-nov-2026: «también quiero que esté dotado de miles de estudios
 * neurocientíficos, por ejemplo de frecuencias que sirven para X, o cómo
 * funciona el cerebro con la música». Las fichas recogen revisiones y
 * metaanálisis comprobados (cada fuente con su DOI o PMID), con su nivel de
 * evidencia, lo que aura puede decir, lo que no dice nunca y cómo se lleva a
 * la receta.
 *
 * PURO y sin React, como `oficio/oficio.ts`: lo usan el servidor (la charla)
 * y el navegador. Gratis y determinista: disparadores escritos en cada ficha
 * (`palabras`), no búsqueda semántica.
 *
 * Las reglas, en orden:
 * 1. Una ficha entra solo si el turno tiene al menos un disparador FUERTE
 *    suyo; los débiles («~noche») suman pero no bastan. Así un saludo o un
 *    «hazla más lenta» no traen nada.
 * 2. Como mucho dos fichas: las de más puntos (fuerte = 2, débil = 1); con
 *    empate, la que se nombra antes en la frase, y después un orden fijo.
 * 3. El bloque no pasa de 1.500 caracteres. Si la segunda no cabe entera,
 *    entra con lo que quepa, pero nunca sin su «Nunca».
 *
 * ⚠️ En el servidor la frase llega SIN palabras de salud (`sinDatosDeSalud`):
 * «migraña» llega como «desconectar» y «ansiedad» también. Es a propósito
 * (RGPD, art. 9) y está bien así: entonces entran las fichas de lo que sí
 * llega (estrés, frecuencias), que dicen lo mismo de lo que no se promete.
 */

import { normalizarParaOficio } from '../oficio/oficio';
import { EVIDENCIAS_EN_PALABRAS } from './evidencia';
import { FICHAS_DE_CIENCIA } from './indice.generado';
import type { FichaDeCiencia } from './tipos';

export const MAX_FICHAS_POR_TURNO = 2;
export const TOPE_DEL_BLOQUE_DE_CIENCIA = 1500;

/** Con los mismos puntos y en la misma posición, gana la que va antes aquí. */
export const PRIORIDAD_DE_CIENCIA: readonly string[] = [
  'ciencia-432-hz-y-solfeggio',
  'ciencia-pulsos-binaurales',
  'ciencia-40-hz-y-gamma',
  'ciencia-tonos-isocronicos',
  'ciencia-ruido-blanco-rosa-marron',
  'ciencia-musica-y-sueno',
  'ciencia-musica-de-fondo-para-concentrarse',
  'ciencia-modulacion-beta-y-atencion',
  'ciencia-letra-y-tarea',
  'ciencia-estres-y-ansiedad',
  'ciencia-musica-y-dolor',
  'ciencia-musica-y-migrana',
  'ciencia-correr-y-ejercicio',
  'ciencia-tempo-y-activacion',
  'ciencia-volumen-y-oido',
  'ciencia-musica-y-demencia',
  'ciencia-bebes-y-nanas',
  'ciencia-efecto-mozart',
  'ciencia-aprender-musica-e-inteligencia',
];

export interface CienciaDelTurno {
  /** Las fichas que entran, en el orden del bloque. */
  ids: string[];
  /** Lo esencial de cada una, listo para la charla. Vacío si no entra ninguna. */
  bloque: string;
}

interface Disparador {
  re: RegExp;
  debil: boolean;
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** «ruido*» = una palabra que empieza por ruido; «nana» = esa palabra (o su plural); «~x» = débil. */
function compilar(crudo: string): Disparador | null {
  let p = crudo.trim();
  const debil = p.startsWith('~');
  if (debil) p = p.slice(1);
  const prefijo = p.endsWith('*');
  if (prefijo) p = p.slice(0, -1);
  p = normalizarParaOficio(p);
  if (!p) return null;
  const cuerpo = escapar(p).replace(/ /g, '\\s*');
  return { re: new RegExp(prefijo ? `\\b${cuerpo}[a-z0-9]*` : `\\b${cuerpo}(?:s|es)?\\b`), debil };
}

const DISPARADORES = new Map<string, Disparador[]>(
  FICHAS_DE_CIENCIA.map((f) => [f.id, f.palabras.map(compilar).filter((d): d is Disparador => d !== null)]),
);

interface Acierto {
  ficha: FichaDeCiencia;
  puntos: number;
  /** Dónde aparece por primera vez algo fuerte. */
  pos: number;
}

function acierto(f: FichaDeCiencia, texto: string): Acierto | null {
  let fuertes = 0;
  let debiles = 0;
  let pos = Infinity;
  for (const d of DISPARADORES.get(f.id) ?? []) {
    const m = d.re.exec(texto);
    if (!m) continue;
    if (d.debil) debiles++;
    else {
      fuertes++;
      pos = Math.min(pos, m.index);
    }
  }
  if (!fuertes) return null;
  return { ficha: f, puntos: fuertes * 2 + debiles, pos };
}

const indicePrioridad = (id: string) => {
  const i = PRIORIDAD_DE_CIENCIA.indexOf(id);
  return i < 0 ? PRIORIDAD_DE_CIENCIA.length : i;
};

/** Qué fichas entran en este turno (sin armar el bloque). */
export function fichasDelTurno(texto: string): string[] {
  const t = normalizarParaOficio(String(texto ?? ''));
  if (!t) return [];
  return FICHAS_DE_CIENCIA.map((f) => acierto(f, t))
    .filter((a): a is Acierto => a !== null)
    .sort(
      (a, b) =>
        b.puntos - a.puntos ||
        a.pos - b.pos ||
        indicePrioridad(a.ficha.id) - indicePrioridad(b.ficha.id) ||
        a.ficha.id.localeCompare(b.ficha.id),
    )
    .slice(0, MAX_FICHAS_POR_TURNO)
    .map((a) => a.ficha.id);
}

export const CABECERA_DE_CIENCIA =
  'CIENCIA PARA ESTE TURNO (lo que dicen los estudios; si pregunta, contéstalo en una o dos frases con su nivel de evidencia; úsalo al elegir la receta; sin prometer salud ni inventar estudios):';

/**
 * El bloque con lo esencial de cada ficha, en el orden dado, sin pasar de
 * `tope`. Una ficha entra con su título, lo que puede decir y lo que no dice
 * nunca como mínimo; si ni eso cabe, se queda fuera y no se cuenta.
 */
export function bloqueDeCiencia(ids: readonly string[], tope = TOPE_DEL_BLOQUE_DE_CIENCIA): CienciaDelTurno {
  const porId = new Map(FICHAS_DE_CIENCIA.map((f) => [f.id, f]));
  const partes: string[] = [];
  const dentro: string[] = [];
  let largo = CABECERA_DE_CIENCIA.length;
  for (const id of ids) {
    const f = porId.get(id);
    if (!f) continue;
    const lineas = f.esencial.split('\n');
    let trozo = '\n';
    let n = 0;
    for (const linea of lineas) {
      const siguiente = `${trozo}\n${linea}`;
      if (largo + siguiente.length > tope) break;
      trozo = siguiente;
      n++;
    }
    // Título, «Puede decir» y «Nunca» como mínimo: sin su «Nunca», una ficha no entra.
    if (n < 3) continue;
    partes.push(trozo);
    dentro.push(id);
    largo += trozo.length;
  }
  if (!dentro.length) return { ids: [], bloque: '' };
  return { ids: dentro, bloque: `${CABECERA_DE_CIENCIA}${partes.join('')}` };
}

/**
 * Las 0-2 fichas de ciencia que encajan con lo que dice la persona, y su bloque
 * (≤ 1.500 caracteres) para la charla. Un saludo da `{ ids: [], bloque: '' }`.
 */
export function cienciaParaElTurno(texto: string): CienciaDelTurno {
  return bloqueDeCiencia(fichasDelTurno(texto));
}

/** El nivel de evidencia en palabras, para enseñarlo o decirlo. */
export function evidenciaEnPalabras(f: Pick<FichaDeCiencia, 'evidencia'>): string {
  return EVIDENCIAS_EN_PALABRAS[f.evidencia];
}
