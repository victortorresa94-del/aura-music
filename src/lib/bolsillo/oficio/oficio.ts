/**
 * EL OFICIO DE AURA PARA ESTE TURNO: qué skills del pack «musica» vienen a
 * cuento con lo que acaba de decir la persona, y lo esencial de cada una en un
 * bloque corto para la charla.
 *
 * Víctor, 28-nov-2026: «que tenga un montón de skills de generación musical…
 * me he hecho un funk y de funk no tiene nada… suenan súper IA». El criterio
 * estaba en prosa en el texto del sistema; ahora es un pack de skills
 * (`skills-musica/`) y aquí se eligen 1-3 por turno.
 *
 * PURO y sin React: lo usan el servidor (la charla) y el navegador. Gratis y
 * determinista, como `aura-project-2/src/skills/relevancia.ts`: no es búsqueda
 * semántica, son disparadores escritos en cada skill (sus `etiquetas` y sus
 * `palabras`), y cabe en un test.
 *
 * Las reglas, en orden:
 * 1. Un saludo o una charla sin encargo no trae nada: el bloque va vacío.
 * 2. Como mucho UN estilo (`musica-estilo-…`): el género que se nombra PRIMERO
 *    manda (igual que `generoQueManda` de la receta), y un disparador débil
 *    («chill», «relax») solo elige estilo si no se nombra otro género. Si el
 *    turno no nombra ninguno, vale el estilo que ya lleva la receta.
 * 3. Con encargo, `musica-que-no-suene-a-ia` casi siempre (es lo que se aplica
 *    al escribir la descripción en inglés), salvo en un paisaje para dormir o
 *    concentrarse, donde lo que tiene que pasar es justo que nada cambie.
 * 4. Un encargo vago (nada más que «una canción») trae la de preguntar.
 * 5. El bloque no pasa de 2.500 caracteres: si una no cabe entera, entra lo
 *    que quepa de sus viñetas, y si no cabe ninguna, no entra.
 */

import { pareceImitacion } from '../reglas';
import { SKILLS_DE_MUSICA } from './indice.generado';
import type { SkillDeMusica } from './tipos';

export const MAX_SKILLS_POR_TURNO = 3;
export const TOPE_DEL_BLOQUE = 2500;

export const ID_ANTI_IA = 'musica-que-no-suene-a-ia';
export const ID_MOMENTO = 'musica-del-momento-al-sonido';
export const ID_PREGUNTAR = 'musica-preguntar-sin-formulario';
export const ID_PLAYLIST = 'musica-playlist-con-hilo';
export const ID_LETRA = 'musica-letra-en-castellano';
export const ID_ARTISTA = 'musica-artista-a-rasgos';

/** Con el mismo peso, gana la que va antes aquí: dos turnos iguales dan la misma lista. */
const PRIORIDAD = [
  ID_ARTISTA,
  ID_MOMENTO,
  ID_PLAYLIST,
  ID_LETRA,
  'musica-receta-por-secciones',
  'musica-armonia-para-quien-escucha',
  'musica-sorprendeme',
  ID_PREGUNTAR,
  'musica-motores',
  ID_ANTI_IA,
];

export interface EstadoDelTurno {
  /** El estilo que ya lleva la receta («funk, jazz»). */
  estilo?: string;
  conVoz?: boolean;
  /** «cancion» | «paisaje» | «playlist». */
  quiere?: string;
}

export interface OficioDelTurno {
  /** Las skills que entran, en el orden del bloque. */
  ids: string[];
  /** Lo esencial de cada una, listo para la charla. Vacío si no entra ninguna. */
  bloque: string;
}

/** Sin tildes, en minúscula, y los guiones como espacios («lo-fi» = «lo fi»). */
export function normalizarParaOficio(texto: string): string {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Disparador {
  re: RegExp;
  debil: boolean;
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** «funk*» = una palabra que empieza por funk; «palma» = esa palabra (o su plural); «~x» = débil. */
function compilar(crudo: string): Disparador | null {
  let p = crudo.trim();
  const debil = p.startsWith('~');
  if (debil) p = p.slice(1);
  const prefijo = p.endsWith('*');
  if (prefijo) p = p.slice(0, -1);
  p = normalizarParaOficio(p);
  if (!p) return null;
  const cuerpo = escapar(p).replace(/ /g, '\\s+');
  return { re: new RegExp(prefijo ? `\\b${cuerpo}[a-z0-9]*` : `\\b${cuerpo}(?:s|es)?\\b`), debil };
}

const DISPARADORES = new Map<string, Disparador[]>(
  SKILLS_DE_MUSICA.map((s) => [
    s.id,
    [...s.etiquetas, ...s.palabras].map(compilar).filter((d): d is Disparador => d !== null),
  ]),
);

interface Acierto {
  /** Dónde aparece por primera vez algo FUERTE (o débil, si no hay fuerte). */
  pos: number;
  fuertes: number;
  debiles: number;
}

function acierto(s: SkillDeMusica, texto: string): Acierto | null {
  let fuertes = 0;
  let debiles = 0;
  let posFuerte = Infinity;
  let posDebil = Infinity;
  for (const d of DISPARADORES.get(s.id) ?? []) {
    const m = d.re.exec(texto);
    if (!m) continue;
    if (d.debil) {
      debiles++;
      posDebil = Math.min(posDebil, m.index);
    } else {
      fuertes++;
      posFuerte = Math.min(posFuerte, m.index);
    }
  }
  if (!fuertes && !debiles) return null;
  return { pos: fuertes ? posFuerte : posDebil, fuertes, debiles };
}

const ESTILOS = SKILLS_DE_MUSICA.filter((s) => s.estilo);
const NO_ESTILOS = SKILLS_DE_MUSICA.filter((s) => !s.estilo);

/** El estilo que manda en un texto: el que tiene algo fuerte y aparece antes; si no, el débil que aparece antes. */
export function estiloDelTexto(textoNormalizado: string): SkillDeMusica | undefined {
  const vistos = ESTILOS.map((s) => ({ s, a: acierto(s, textoNormalizado) })).filter(
    (x): x is { s: SkillDeMusica; a: Acierto } => x.a !== null,
  );
  if (!vistos.length) return undefined;
  const conFuerte = vistos.filter((x) => x.a.fuertes > 0);
  const elegibles = conFuerte.length ? conFuerte : vistos;
  elegibles.sort((x, y) => x.a.pos - y.a.pos || x.s.id.localeCompare(y.s.id));
  return elegibles[0].s;
}

/** Un paisaje: largo, estable, sin principio ni final. Ahí no se aplica lo de «que cambie». */
const PAISAJE = /\b(?:dormir\w*|paisaje\w*|binaural\w*|\d+\s*hz|hercios|ruido (?:blanco|marron|rosa)|toda la noche|hasta que la pare\w*|medita\w*)\b/;

/** Palabras que dicen que hay un encargo de música aunque no disparen ninguna skill. */
const ENCARGO = /\b(?:cancion\w*|tema\w*|musica\w*|playlist\w*|paisaje\w*|instrumental\w*|ritmo\w*|bpm|melodia\w*|estilo\w*|genero\w*|voz|voces|cantante\w*|cantar\w*|canta)\b/;

/** «tipo Rosalía», «rollo X», «que suene a X»: una referencia con nombre propio. */
function nombraUnaReferencia(original: string): boolean {
  return !!pareceImitacion(original) || /\b[Tt]ipo\s+[A-ZÁÉÍÓÚÑ]/u.test(original);
}

const indicePrioridad = (id: string) => {
  const i = PRIORIDAD.indexOf(id);
  return i < 0 ? PRIORIDAD.length : i;
};

/** Qué skills entran en este turno (sin armar el bloque). */
export function skillsDelTurno(texto: string, estado: EstadoDelTurno = {}): string[] {
  const original = String(texto ?? '');
  const t = normalizarParaOficio(original);
  const estiloDeLaReceta = estado.estilo ? normalizarParaOficio(estado.estilo) : '';

  const estilo = estiloDelTexto(t) ?? (estiloDeLaReceta ? estiloDelTexto(estiloDeLaReceta) : undefined);

  const puntos = new Map<string, number>();
  const sumar = (id: string, p: number) => puntos.set(id, (puntos.get(id) ?? 0) + p);
  for (const s of NO_ESTILOS) {
    const a = acierto(s, t);
    if (a) sumar(s.id, a.fuertes * 2 + a.debiles);
  }
  if (nombraUnaReferencia(original)) sumar(ID_ARTISTA, 2);

  const aciertosDelTexto = puntos.size;
  const quiere = estado.quiere;
  const encargo = !!estilo || aciertosDelTexto > 0 || !!quiere || !!estiloDeLaReceta || ENCARGO.test(t);
  if (!encargo) return [];

  const paisaje = quiere === 'paisaje' || PAISAJE.test(t);
  if (quiere === 'playlist') sumar(ID_PLAYLIST, 2);
  if (paisaje) sumar(ID_MOMENTO, 1);
  if (estado.conVoz) sumar(ID_LETRA, 1);
  // Vago: ni género, ni momento, ni nada que dispare una skill. Toca preguntar bien.
  if (!estilo && aciertosDelTexto === 0) sumar(ID_PREGUNTAR, 1);

  const ids: string[] = [];
  if (estilo) ids.push(estilo.id);
  const antiPedida = puntos.has(ID_ANTI_IA);
  if (!paisaje || antiPedida) ids.push(ID_ANTI_IA);
  const resto = [...puntos.entries()]
    .filter(([id]) => !ids.includes(id))
    .sort(([a, pa], [b, pb]) => pb - pa || indicePrioridad(a) - indicePrioridad(b) || a.localeCompare(b))
    .map(([id]) => id);
  for (const id of resto) {
    if (ids.length >= MAX_SKILLS_POR_TURNO) break;
    ids.push(id);
  }
  return ids.slice(0, MAX_SKILLS_POR_TURNO);
}

const CABECERA =
  'OFICIO DE AURA PARA ESTE TURNO (criterio de productora; aplícalo al construir la receta y al escribir "descripcion" en inglés; no lo cites ni lo expliques):';

/**
 * El bloque con lo esencial de cada skill, en el orden dado, sin pasar de
 * `tope`. Devuelve también las que han entrado de verdad: si una no cabe ni
 * con una viñeta, se queda fuera y no se cuenta.
 */
export function bloqueDeOficio(ids: readonly string[], tope = TOPE_DEL_BLOQUE): OficioDelTurno {
  const porId = new Map(SKILLS_DE_MUSICA.map((s) => [s.id, s]));
  const partes: string[] = [];
  const dentro: string[] = [];
  let largo = CABECERA.length;
  for (const id of ids) {
    const s = porId.get(id);
    if (!s) continue;
    const titulo = `\n\n[${s.nombre}]`;
    let cuerpo = '';
    for (const vineta of s.esencial.split('\n').filter(Boolean)) {
      const siguiente = `${cuerpo}\n${vineta}`;
      if (largo + titulo.length + siguiente.length > tope) break;
      cuerpo = siguiente;
    }
    if (!cuerpo) continue;
    partes.push(`${titulo}${cuerpo}`);
    dentro.push(id);
    largo += titulo.length + cuerpo.length;
  }
  if (!dentro.length) return { ids: [], bloque: '' };
  return { ids: dentro, bloque: `${CABECERA}${partes.join('')}` };
}

/**
 * Las 1-3 skills del pack «musica» que encajan con este turno, y su bloque
 * (≤ 2.500 caracteres) para la charla. Un saludo da `{ ids: [], bloque: '' }`.
 */
export function oficioParaElTurno(texto: string, estado?: EstadoDelTurno): OficioDelTurno {
  return bloqueDeOficio(skillsDelTurno(texto, estado ?? {}));
}
