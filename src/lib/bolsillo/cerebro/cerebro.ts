/**
 * El cerebro de música, puro: de lo que dices y lo que haces a gustos,
 * momentos y lecciones. Sin React, sin Firebase, sin red. Lo guarda
 * `guardado.ts` y lo lee la charla con `resumen.ts`.
 *
 * La regla de aprender (de `aura-studio/api/_aprendeRegla.ts`, simplificada):
 *  · dicho como regla («nunca», «siempre», «odio», «me encanta») → ACTIVA;
 *  · repetido (dos pruebas distintas: dos charlas, dos canciones) → ACTIVA;
 *  · una vez → PROPUESTA (se enseña con «Sí, es así» / «No», no viaja a la charla);
 *  · 90 días sin que nada lo toque → DORMIDA (no se borra, deja de usarse);
 *  · lo que borras o dices que no se VETA y no vuelve solo. La única puerta de
 *    vuelta eres tú diciéndolo otra vez como regla.
 *
 * Y la de salud, que no se discute: nada que parezca una condición de salud
 * entra (`seGuarda`), y lo que se deduce sale de la MÚSICA (géneros, tempo,
 * voz, momento), nunca de por qué la pediste.
 *
 * Cada cosa lleva sus PRUEBAS (`charla:…`, `can:…`, `ret:…`…): una misma prueba
 * cuenta una vez, así que apuntar dos veces lo mismo no suma dos, y borrar una
 * canción quita lo que se sacó de ella (`olvidarCancion`).
 */

import { pareceImitacion } from '../reglas';
import { cuandoLoSueles, esMomentoConocido, momentoDelTexto, nombreDeMomento } from './momentos';
import {
  epocasDe,
  generosDe,
  idiomaDicho,
  instrumentosDe,
  nombraLaVoz,
  reglasDelTexto,
  textoDeIdioma,
  textoDeVoz,
  type DichoEnLaCharla,
  type ReglasDichas,
} from './rasgos';
import { seGuarda } from './salud';
import { normalizar } from '../crear/interpretar';
import type {
  Apunte,
  CerebroMusical,
  EstadoApunte,
  Escuchas,
  Gusto,
  Hecho,
  Leccion,
  MomentoMusical,
  Origen,
  Rasgos,
  TipoGusto,
  TipoLeccion,
} from './tipos';

const DIA_MS = 86_400_000;
export const DIAS_PARA_DORMIR = 90;
/** Pruebas distintas para que algo sin regla pase de propuesta a activo. */
export const PRUEBAS_PARA_ACTIVAR = 2;
/** Escuchas de una misma canción para que cuente como «la repites». */
export const ESCUCHAS_PARA_REPETIR = 3;

export const TOPES = {
  gustos: 80,
  lecciones: 60,
  momentos: 24,
  hechos: 120,
  escuchas: 300,
  vetadas: 400,
  pruebas: 30,
} as const;

export function cerebroVacio(ahora = 0): CerebroMusical {
  return { id: 'cerebro', version: 1, gustos: [], hechos: [], escuchas: {}, momentos: [], lecciones: [], vetadas: [], actualizadoEn: ahora };
}

/* ── Leer lo guardado sin fiarse ──────────────────────────────────────── */

const esLista = (v: unknown): v is unknown[] => Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function apunteValido(v: unknown): v is Apunte {
  if (!v || typeof v !== 'object') return false;
  const a = v as Apunte;
  return esTexto(a.clave) && esTexto(a.texto) && esLista(a.pruebas) && esNumero(a.ultimaVez) && seGuarda(a.texto);
}

function casillas(v: unknown, n: number): number[] {
  const lista = esLista(v) ? v : [];
  return Array.from({ length: n }, (_, i) => (esNumero(lista[i]) && lista[i] > 0 ? Math.round(lista[i] as number) : 0));
}

/**
 * El cerebro guardado, saneado: lo que no tenga forma se tira y lo que
 * parezca de salud también (por si llegara de una versión vieja o de fuera).
 * Una versión que no se conoce empieza de cero.
 */
export function leerCerebro(v: unknown, ahora = 0): CerebroMusical {
  if (!v || typeof v !== 'object') return cerebroVacio(ahora);
  const c = v as Partial<CerebroMusical>;
  if (c.version !== 1) return cerebroVacio(ahora);
  const escuchas: Record<string, Escuchas> = {};
  for (const [id, e] of Object.entries(c.escuchas && typeof c.escuchas === 'object' ? c.escuchas : {})) {
    if (e && typeof e === 'object' && esNumero(e.ultima)) {
      escuchas[id] = {
        veces: esNumero(e.veces) ? e.veces : 0,
        enteras: esNumero(e.enteras) ? e.enteras : 0,
        saltos: esNumero(e.saltos) ? e.saltos : 0,
        ultima: e.ultima,
        ...(e.estilo && seGuarda(e.estilo) ? { estilo: e.estilo } : {}),
        ...(e.momento && esMomentoConocido(e.momento) ? { momento: e.momento } : {}),
      };
    }
  }
  return {
    id: 'cerebro',
    version: 1,
    gustos: (esLista(c.gustos) ? c.gustos : []).filter(apunteValido) as Gusto[],
    lecciones: (esLista(c.lecciones) ? c.lecciones : []).filter(apunteValido) as Leccion[],
    momentos: (esLista(c.momentos) ? c.momentos : [])
      .filter((m): m is MomentoMusical => !!m && typeof m === 'object' && esTexto((m as MomentoMusical).momento) && esMomentoConocido((m as MomentoMusical).momento))
      .map((m) => ({
        ...m,
        clave: claveDeMomento(m.momento),
        nombre: nombreDeMomento(m.momento),
        horas: casillas(m.horas, 24),
        dias: casillas(m.dias, 7),
        pruebas: esLista(m.pruebas) ? m.pruebas.filter(esTexto) : [],
        primeraVez: esNumero(m.primeraVez) ? m.primeraVez : ahora,
        ultimaVez: esNumero(m.ultimaVez) ? m.ultimaVez : ahora,
      })),
    hechos: (esLista(c.hechos) ? c.hechos : []).filter((h): h is Hecho => !!h && typeof h === 'object' && esNumero((h as Hecho).en)),
    escuchas,
    vetadas: (esLista(c.vetadas) ? c.vetadas : []).filter(esTexto),
    actualizadoEn: esNumero(c.actualizadoEn) ? c.actualizadoEn : ahora,
  };
}

/* ── El estado de cada cosa ───────────────────────────────────────────── */

export function estadoDe(a: Apunte, ahora: number): EstadoApunte {
  if (ahora - a.ultimaVez > DIAS_PARA_DORMIR * DIA_MS) return 'dormida';
  if (a.regla || a.confirmada || a.pruebas.length >= PRUEBAS_PARA_ACTIVAR) return 'activa';
  return 'propuesta';
}

/**
 * Una lección que choca con lo que te gusta no se da por buena sola: «te
 * saltas las de jazz» con el jazz entre tus gustos se PROPONE y eliges tú.
 * Gana la que tiene más pruebas; con empate, el gusto.
 */
export function chocaConUnGusto(l: Leccion, gustos: Gusto[], ahora: number): boolean {
  if (!l.sobre || l.confirmada) return false;
  if (l.tipo === 'salta' || l.tipo === 'descarta') {
    const g = gustos.find((x) => x.clave === claveDeGusto('estilo', l.sobre!));
    return !!g && estadoDe(g, ahora) !== 'dormida' && (g.regla || g.confirmada || g.pruebas.length >= l.pruebas.length);
  }
  if (l.tipo === 'queda') {
    const g = gustos.find((x) => x.clave === claveDeGusto('nunca', l.sobre!));
    return !!g && estadoDe(g, ahora) === 'activa';
  }
  return false;
}

export function estadoDeLeccion(l: Leccion, c: Pick<CerebroMusical, 'gustos'>, ahora: number): EstadoApunte {
  const e = estadoDe(l, ahora);
  return e === 'activa' && chocaConUnGusto(l, c.gustos, ahora) ? 'propuesta' : e;
}

/* ── Apuntar ──────────────────────────────────────────────────────────── */

export const claveDeGusto = (tipo: TipoGusto, que: string) => `gusto:${tipo}:${normalizar(que).replace(/\s+/g, '-')}`;
const claveDeLeccion = (tipo: TipoLeccion, ...partes: string[]) => `leccion:${tipo}:${partes.map((p) => normalizar(p).replace(/\s+/g, '-')).join(':')}`;
export const claveDeMomento = (momento: string) => `momento:${momento}`;

interface NuevoApunte {
  clave: string;
  texto: string;
  origen: Origen;
  prueba: string;
  regla?: boolean;
}

/** Suma una prueba (si es nueva) y toca la fecha. Lo dicho gana a lo deducido; la regla se queda. */
function tocar<T extends Apunte>(existente: T | undefined, nuevo: NuevoApunte, extra: Omit<T, keyof Apunte>, ahora: number): T {
  if (!existente) {
    return {
      ...(extra as T),
      clave: nuevo.clave,
      texto: nuevo.texto,
      origen: nuevo.origen,
      pruebas: [nuevo.prueba],
      ...(nuevo.regla ? { regla: true } : {}),
      primeraVez: ahora,
      ultimaVez: ahora,
    };
  }
  const pruebas = existente.pruebas.includes(nuevo.prueba) ? existente.pruebas : [...existente.pruebas, nuevo.prueba].slice(-TOPES.pruebas);
  return {
    ...existente,
    ...(extra as object),
    texto: nuevo.texto,
    origen: existente.origen === 'dicho' || nuevo.origen === 'dicho' ? 'dicho' : 'deducido',
    pruebas,
    ...(existente.regla || nuevo.regla ? { regla: true } : {}),
    ultimaVez: Math.max(existente.ultimaVez, ahora),
  };
}

/**
 * Apunta en una lista respetando lo vetado: lo que borraste no vuelve. Salvo
 * que lo digas tú otra vez como regla: entonces sale de la lista de vetadas.
 */
function apuntarEn<T extends Apunte>(
  c: CerebroMusical,
  lista: T[],
  nuevo: NuevoApunte,
  extra: Omit<T, keyof Apunte>,
  ahora: number,
): { lista: T[]; vetadas: string[] } {
  if (!seGuarda(nuevo.texto)) return { lista, vetadas: c.vetadas };
  let vetadas = c.vetadas;
  if (vetadas.includes(nuevo.clave)) {
    if (!(nuevo.regla && nuevo.origen === 'dicho')) return { lista, vetadas };
    vetadas = vetadas.filter((v) => v !== nuevo.clave);
  }
  const i = lista.findIndex((x) => x.clave === nuevo.clave);
  const puesto = tocar(i >= 0 ? lista[i] : undefined, nuevo, extra, ahora);
  const nueva = i >= 0 ? lista.map((x, j) => (j === i ? puesto : x)) : [...lista, puesto];
  return { lista: nueva, vetadas };
}

function conGusto(c: CerebroMusical, tipo: TipoGusto, que: string, texto: string, origen: Origen, prueba: string, ahora: number, regla = false): CerebroMusical {
  const r = apuntarEn<Gusto>(c, c.gustos, { clave: claveDeGusto(tipo, que), texto, origen, prueba, regla }, { tipo }, ahora);
  return { ...c, gustos: r.lista, vetadas: r.vetadas };
}

function conLeccion(
  c: CerebroMusical,
  tipo: TipoLeccion,
  clave: string,
  texto: string,
  prueba: string,
  ahora: number,
  extra: { momento?: string; sobre?: string },
): CerebroMusical {
  const r = apuntarEn<Leccion>(c, c.lecciones, { clave, texto, origen: 'deducido', prueba }, { tipo, ...extra }, ahora);
  return { ...c, lecciones: r.lista, vetadas: r.vetadas };
}

function conMomento(
  c: CerebroMusical,
  momento: string,
  datos: { origen: Origen; prueba: string; hora?: number; dia?: number; receta?: MomentoMusical['receta'] },
  ahora: number,
): CerebroMusical {
  if (!esMomentoConocido(momento)) return c;
  const clave = claveDeMomento(momento);
  if (c.vetadas.includes(clave)) return c;
  const i = c.momentos.findIndex((m) => m.momento === momento);
  const antes = i >= 0 ? c.momentos[i] : undefined;
  const nueva = !antes || !antes.pruebas.includes(datos.prueba);
  const horas = antes ? [...antes.horas] : Array(24).fill(0);
  const dias = antes ? [...antes.dias] : Array(7).fill(0);
  // La hora a la que lo pides cuenta una vez por prueba (una charla son muchos mensajes).
  if (nueva && datos.hora !== undefined) horas[datos.hora] += 1;
  if (nueva && datos.dia !== undefined) dias[datos.dia] += 1;
  const puesto: MomentoMusical = {
    clave,
    momento,
    nombre: nombreDeMomento(momento),
    origen: antes?.origen === 'dicho' || datos.origen === 'dicho' ? 'dicho' : 'deducido',
    pruebas: nueva ? [...(antes?.pruebas ?? []), datos.prueba].slice(-TOPES.pruebas) : antes!.pruebas,
    horas,
    dias,
    ...(datos.receta ? { receta: datos.receta } : antes?.receta ? { receta: antes.receta } : {}),
    primeraVez: antes?.primeraVez ?? ahora,
    ultimaVez: Math.max(antes?.ultimaVez ?? 0, ahora),
  };
  return { ...c, momentos: i >= 0 ? c.momentos.map((m, j) => (j === i ? puesto : m)) : [...c.momentos, puesto] };
}

function conHecho(c: CerebroMusical, hecho: Hecho): CerebroMusical {
  // Una charla es un hecho, no uno por mensaje; y quedarte otra versión de la misma canción tampoco suma otro.
  const mismo = (h: Hecho) =>
    h.tipo === hecho.tipo &&
    ((hecho.tipo === 'charla' && h.conversacion === hecho.conversacion) || (hecho.tipo === 'quedarme' && h.cancionId === hecho.cancionId));
  return { ...c, hechos: [hecho, ...c.hechos.filter((h) => !mismo(h))].slice(0, TOPES.hechos) };
}

/** Lo que pase de los topes, fuera: primero lo dormido, después lo de menos pruebas y más viejo. */
function recortar(c: CerebroMusical, ahora: number): CerebroMusical {
  const ordenar = <T extends Apunte>(lista: T[], tope: number): T[] => {
    if (lista.length <= tope) return lista;
    const peso = (a: T) => (estadoDe(a, ahora) === 'dormida' ? 0 : 1) * 1e6 + (a.regla || a.confirmada ? 1e5 : 0) + a.pruebas.length * 1e3;
    const quedan = new Set([...lista].sort((a, b) => peso(b) - peso(a) || b.ultimaVez - a.ultimaVez).slice(0, tope));
    return lista.filter((a) => quedan.has(a));
  };
  const escuchas = Object.entries(c.escuchas);
  return {
    ...c,
    gustos: ordenar(c.gustos, TOPES.gustos),
    lecciones: ordenar(c.lecciones, TOPES.lecciones),
    momentos: c.momentos.length > TOPES.momentos ? [...c.momentos].sort((a, b) => b.ultimaVez - a.ultimaVez).slice(0, TOPES.momentos) : c.momentos,
    escuchas:
      escuchas.length > TOPES.escuchas
        ? Object.fromEntries(escuchas.sort((a, b) => b[1].ultima - a[1].ultima).slice(0, TOPES.escuchas))
        : c.escuchas,
    vetadas: c.vetadas.slice(-TOPES.vetadas),
    actualizadoEn: ahora,
  };
}

/* ── 1 · Lo que dices en la charla ────────────────────────────────────── */

/**
 * Un turno de la charla de Crear. Una conversación cuenta UNA vez por cosa,
 * aunque tenga diez mensajes.
 *
 * De la charla solo se aprende lo que sale de TUS palabras («dicho»): lo que
 * propone aura para una canción no es un gusto tuyo, y además el resumen que
 * lee la charla saldría del propio cerebro y se reforzaría solo («te gusta el
 * funk» → aura propone funk → otra prueba de funk). Lo que aura deduce lo
 * enseña lo que HACES (te la quedas, la retocas, la saltas). Dos excepciones,
 * las dos traducción de algo tuyo: un artista que nombras («tipo X»), que la
 * charla traduce a géneros sin el nombre, y la voz y el idioma que tú dices
 * con tus palabras y la charla deja en su sitio.
 */
export function apuntarCharla(
  c: CerebroMusical,
  datos: { conversacion: string; frases: string[]; salida: DichoEnLaCharla; ahora: number; hora: number; dia: number },
): CerebroMusical {
  const { ahora, salida } = datos;
  const prueba = `charla:${datos.conversacion}`;
  const tuyo = datos.frases.join('\n');
  // Lo que dices que NO («sin reguetón», «nada de trompeta») no es un gusto aunque lo nombres.
  const reglas = reglasDelTexto(tuyo);
  const negado = new Set(reglas.negados);
  let s = c;

  for (const g of generosDe(tuyo)) if (!negado.has(g)) s = conGusto(s, 'estilo', g, g, 'dicho', prueba, ahora);
  for (const e of epocasDe(tuyo)) s = conGusto(s, 'epoca', e, e, 'dicho', prueba, ahora);
  for (const i of instrumentosDe(tuyo)) if (!negado.has(i)) s = conGusto(s, 'instrumento', i, i, 'dicho', prueba, ahora);
  // «Algo tipo X»: la charla lo traduce a géneros (el nombre no llega aquí) y eso se aprende como deducido.
  if (nombraAAlguien(tuyo)) {
    for (const g of generosDe(salida.estilo)) if (!negado.has(g)) s = conGusto(s, 'estilo', g, g, 'deducido', prueba, ahora);
  }

  // La voz y el idioma: solo en una canción y solo si los dices tú (la charla los deja ya validados).
  const esCancion = (salida.quiere ?? 'cancion') === 'cancion';
  if (esCancion && nombraLaVoz(tuyo)) {
    if (salida.conVoz === true && salida.voz) s = conGusto(s, 'voz', salida.voz, textoDeVoz(salida.voz), 'dicho', prueba, ahora);
    if (salida.conVoz === false) s = conGusto(s, 'voz', 'sin-voz', textoDeVoz('sin-voz'), 'dicho', prueba, ahora);
  }
  const idioma = esCancion && salida.conVoz === true && salida.idioma && idiomaDicho(normalizar(tuyo)) === salida.idioma ? textoDeIdioma(salida.idioma) : undefined;
  if (idioma && salida.idioma) s = conGusto(s, 'idioma', salida.idioma, idioma, 'dicho', prueba, ahora);

  s = aplicarReglas(s, reglas, prueba, ahora);

  // El momento y la hora a la que lo pides, solo si lo nombras tú («para limpiar», «para currar»).
  const momento = momentoDelTexto(tuyo);
  if (momento) s = conMomento(s, momento, { origen: 'dicho', prueba, hora: datos.hora, dia: datos.dia }, ahora);

  const estilo = generosDe(salida.estilo).join(', ') || undefined;
  s = conHecho(s, { tipo: 'charla', en: ahora, conversacion: datos.conversacion, ...(momento ? { momento } : {}), ...(estilo ? { estilo } : {}) });
  return recortar(s, ahora);
}

/** ¿Nombra a alguien para que suene a él («tipo X», «rollo X», «como X»)? */
function nombraAAlguien(texto: string): boolean {
  return !!pareceImitacion(texto) || /\b(?:tipo|rollo|onda|estilo|como)\s+[A-ZÁÉÍÓÚÑ][\p{L}]/u.test(texto);
}

/** «Nunca reguetón», «me encanta el flamenco»: una regla dicha basta una vez, y tumba la contraria. */
function aplicarReglas(c: CerebroMusical, r: ReglasDichas, prueba: string, ahora: number): CerebroMusical {
  let s = c;
  const quitar = (clave: string) => {
    s = { ...s, gustos: s.gustos.filter((g) => g.clave !== clave) };
  };
  for (const x of r.nunca) {
    quitar(claveDeGusto('estilo', x));
    quitar(claveDeGusto('instrumento', x));
    s = conGusto(s, 'nunca', x, x, 'dicho', prueba, ahora, true);
  }
  for (const x of r.sinEsto) {
    quitar(claveDeGusto('estilo', x));
    quitar(claveDeGusto('instrumento', x));
    s = conGusto(s, 'nunca', x, x, 'dicho', prueba, ahora);
  }
  for (const g of r.siempre.generos) {
    quitar(claveDeGusto('nunca', g));
    s = conGusto(s, 'estilo', g, g, 'dicho', prueba, ahora, true);
  }
  for (const e of r.siempre.epocas) s = conGusto(s, 'epoca', e, e, 'dicho', prueba, ahora, true);
  for (const i of r.siempre.instrumentos) {
    quitar(claveDeGusto('nunca', i));
    s = conGusto(s, 'instrumento', i, i, 'dicho', prueba, ahora, true);
  }
  if (r.siempre.voz) s = conGusto(s, 'voz', r.siempre.voz, textoDeVoz(r.siempre.voz), 'dicho', prueba, ahora, true);
  const idioma = r.siempre.idioma ? textoDeIdioma(r.siempre.idioma) : undefined;
  if (r.siempre.idioma && idioma) s = conGusto(s, 'idioma', r.siempre.idioma, idioma, 'dicho', prueba, ahora, true);
  return s;
}

/* ── 2 · Lo que haces ─────────────────────────────────────────────────── */

/** Los gustos que deja una canción con la que hiciste algo: lo que haces pesa, aunque no lo digas. */
function gustosDeLaCancion(c: CerebroMusical, r: Rasgos, prueba: string, ahora: number): CerebroMusical {
  let s = c;
  for (const g of r.generos) s = conGusto(s, 'estilo', g, g, 'deducido', prueba, ahora);
  for (const e of r.epocas) s = conGusto(s, 'epoca', e, e, 'deducido', prueba, ahora);
  if (r.tipo !== 'paisaje' && r.conVoz) {
    if (r.voz) s = conGusto(s, 'voz', r.voz, textoDeVoz(r.voz), 'deducido', prueba, ahora);
    const idioma = r.idioma ? textoDeIdioma(r.idioma) : undefined;
    if (r.idioma && idioma) s = conGusto(s, 'idioma', r.idioma, idioma, 'deducido', prueba, ahora);
  }
  return s;
}

/** «Me la quedo»: la señal más fiable. Deja gustos, la receta que funcionó en su momento y «para X te quedas con Y». */
export function apuntarQuedarme(c: CerebroMusical, datos: { cancionId: string; rasgos: Rasgos; ahora: number }): CerebroMusical {
  const { cancionId, rasgos: r, ahora } = datos;
  const prueba = `can:${cancionId}`;
  let s = gustosDeLaCancion(c, r, prueba, ahora);
  if (r.momento) {
    const estilo = r.estilo && seGuarda(r.estilo) ? r.estilo : r.generos.join(', ') || undefined;
    s = conMomento(
      s,
      r.momento,
      {
        origen: 'deducido',
        prueba,
        receta: {
          cancionId,
          en: ahora,
          ...(estilo ? { estilo } : {}),
          ...(r.bpm ? { bpm: r.bpm } : {}),
          ...(r.conVoz !== undefined ? { conVoz: r.conVoz } : {}),
          ...(r.voz ? { voz: r.voz } : {}),
          ...(r.idioma ? { idioma: r.idioma } : {}),
          ...(r.energia !== undefined ? { energia: r.energia } : {}),
        },
      },
      ahora,
    );
    const genero = r.generos[0];
    if (genero) {
      s = conLeccion(s, 'queda', claveDeLeccion('queda', r.momento, genero), `Para ${nombreDeMomento(r.momento)} te quedas con ${genero}`, prueba, ahora, {
        momento: r.momento,
        sobre: genero,
      });
    }
  }
  s = conHecho(s, { tipo: 'quedarme', en: ahora, cancionId, ...(r.momento ? { momento: r.momento } : {}), ...(r.generos.length ? { estilo: r.generos.join(', ') } : {}) });
  return recortar(s, ahora);
}

/** Los retoques que dicen algo de ti. «Otra parecida» o «Con otro motor» no dicen nada de tu gusto. */
const RETOQUES: Record<string, { id: string; singular: string; plural: string }> = {
  'mas lenta': { id: 'lenta', singular: 'más lenta', plural: 'más lentas' },
  'mas tranquila': { id: 'tranquila', singular: 'más tranquila', plural: 'más tranquilas' },
  'con mas ritmo': { id: 'ritmo', singular: 'con más ritmo', plural: 'con más ritmo' },
  'sin voz': { id: 'sin-voz', singular: 'sin voz', plural: 'sin voz' },
  'con voz': { id: 'con-voz', singular: 'con voz', plural: 'con voz' },
};

export function retoqueDe(cambio: string): { id: string; singular: string; plural: string } | undefined {
  return RETOQUES[normalizar(cambio).replace(/[.!]/g, '').trim()];
}

/** Un retoque, con su motivo: «Más lenta». Repetido en dos canciones del mismo momento, es una lección. */
export function apuntarRetoque(c: CerebroMusical, datos: { cancionId: string; cambio: string; rasgos: Rasgos; ahora: number }): CerebroMusical {
  const { cancionId, rasgos: r, ahora } = datos;
  const cambio = datos.cambio.trim().slice(0, 60);
  let s = c;
  const ret = retoqueDe(cambio);
  if (ret) {
    const momento = r.momento;
    const texto = momento ? `Para ${nombreDeMomento(momento)} la sueles pedir ${ret.singular}` : `Las sueles pedir ${ret.plural}`;
    s = conLeccion(s, 'retoque', claveDeLeccion('retoque', momento ?? 'todas', ret.id), texto, `ret:${cancionId}`, ahora, {
      ...(momento ? { momento } : {}),
      sobre: ret.id,
    });
  }
  s = conHecho(s, { tipo: 'retoque', en: ahora, cancionId, ...(seGuarda(cambio) ? { cambio } : {}), ...(r.momento ? { momento: r.momento } : {}) });
  return recortar(s, ahora);
}

/** Borraste un borrador que llegó a sonar: «descartas las de X». Sin título ni frase, solo el género. */
export function apuntarDescarte(c: CerebroMusical, datos: { cancionId: string; rasgos: Rasgos; ahora: number }): CerebroMusical {
  const { rasgos: r, ahora } = datos;
  let s = c;
  const genero = r.generos[0];
  if (genero) s = conLeccion(s, 'descarta', claveDeLeccion('descarta', genero), `Descartas las de ${genero}`, `des:${datos.cancionId}`, ahora, { sobre: genero });
  s = conHecho(s, { tipo: 'descarte', en: ahora, ...(r.momento ? { momento: r.momento } : {}), ...(genero ? { estilo: genero } : {}) });
  return recortar(s, ahora);
}

export type ComoEscucha = 'escucha' | 'entera' | 'salto';

/** Quita una prueba de todo lo que la tenga; lo que se queda sin pruebas (y no es una regla tuya) se va. */
function sinPrueba(c: CerebroMusical, prueba: string): CerebroMusical {
  const limpiar = <T extends Apunte>(lista: T[]) =>
    lista
      .map((a) => (a.pruebas.includes(prueba) ? { ...a, pruebas: a.pruebas.filter((p) => p !== prueba) } : a))
      .filter((a) => a.pruebas.length > 0 || a.regla || a.confirmada);
  return { ...c, gustos: limpiar(c.gustos), lecciones: limpiar(c.lecciones) };
}

/**
 * Una escucha (30 s o casi entera si es corta), una escucha entera o un salto.
 * Lo que repites (tres escuchas) deja su gusto; lo que saltas más de lo que
 * escuchas, «te saltas las de X». Si después la escuchas más, la lección pierde esa prueba.
 */
export function apuntarEscucha(c: CerebroMusical, datos: { cancionId: string; como: ComoEscucha; rasgos: Rasgos; ahora: number }): CerebroMusical {
  const { cancionId, como, rasgos: r, ahora } = datos;
  const antes = c.escuchas[cancionId];
  const genero = r.generos[0] ?? antes?.estilo;
  const e: Escuchas = {
    veces: (antes?.veces ?? 0) + (como === 'escucha' ? 1 : 0),
    enteras: (antes?.enteras ?? 0) + (como === 'entera' ? 1 : 0),
    saltos: (antes?.saltos ?? 0) + (como === 'salto' ? 1 : 0),
    ultima: ahora,
    ...(genero && seGuarda(genero) ? { estilo: genero } : {}),
    ...((r.momento ?? antes?.momento) ? { momento: r.momento ?? antes?.momento } : {}),
  };
  let s: CerebroMusical = { ...c, escuchas: { ...c.escuchas, [cancionId]: e } };
  if (e.veces >= ESCUCHAS_PARA_REPETIR) s = gustosDeLaCancion(s, r, `esc:${cancionId}`, ahora);
  const prueba = `salto:${cancionId}`;
  if (genero && e.saltos > 0 && e.saltos > e.veces) {
    s = conLeccion(s, 'salta', claveDeLeccion('salta', genero), `Te saltas las de ${genero}`, prueba, ahora, { sobre: genero });
  } else if (e.veces >= e.saltos) {
    s = sinPrueba(s, prueba);
  }
  return recortar(s, ahora);
}

/* ── Olvidar ──────────────────────────────────────────────────────────── */

const PRUEBAS_DE_CANCION = ['can', 'ret', 'esc', 'salto', 'des'];

/** Borrar una canción borra lo que el cerebro sacó de ella: sus pruebas, sus escuchas, su receta y sus hechos. */
export function olvidarCancion(c: CerebroMusical, cancionId: string, ahora: number): CerebroMusical {
  let s = c;
  for (const p of PRUEBAS_DE_CANCION) s = sinPrueba(s, `${p}:${cancionId}`);
  const { [cancionId]: _fuera, ...escuchas } = s.escuchas;
  return {
    ...s,
    escuchas,
    hechos: s.hechos.filter((h) => h.cancionId !== cancionId),
    momentos: s.momentos
      .map((m) => {
        const pruebas = m.pruebas.filter((p) => !PRUEBAS_DE_CANCION.some((x) => p === `${x}:${cancionId}`));
        const { receta, ...resto } = m;
        return { ...resto, pruebas, ...(receta && receta.cancionId !== cancionId ? { receta } : {}) };
      })
      .filter((m) => m.pruebas.length > 0),
    actualizadoEn: ahora,
  };
}

/** Borrar algo: sale y se veta. No vuelve solo. */
export function borrarApunte(c: CerebroMusical, clave: string, ahora: number): CerebroMusical {
  return {
    ...c,
    gustos: c.gustos.filter((g) => g.clave !== clave),
    lecciones: c.lecciones.filter((l) => l.clave !== clave),
    momentos: c.momentos.filter((m) => m.clave !== clave),
    vetadas: c.vetadas.includes(clave) ? c.vetadas : [...c.vetadas, clave].slice(-TOPES.vetadas),
    actualizadoEn: ahora,
  };
}

/** «Sí, es así»: una propuesta pasa a activa (y se despierta si dormía). */
export function confirmarApunte(c: CerebroMusical, clave: string, ahora: number): CerebroMusical {
  const si = <T extends Apunte>(lista: T[]) => lista.map((a) => (a.clave === clave ? { ...a, confirmada: true, ultimaVez: ahora } : a));
  return { ...c, gustos: si(c.gustos), lecciones: si(c.lecciones), actualizadoEn: ahora };
}

/** «No»: como borrar. Lo que dices que no es no. */
export const rechazarApunte = borrarApunte;

/** Olvidar lo que haces (lo que te quedas, retocas, escuchas y descartas) y quedarse con lo que dijiste. */
export function olvidarLoQueHaces(c: CerebroMusical, ahora: number): CerebroMusical {
  const deHechos = (p: string) => PRUEBAS_DE_CANCION.some((x) => p.startsWith(`${x}:`));
  const limpiar = <T extends Apunte>(lista: T[]) =>
    lista.map((a) => ({ ...a, pruebas: a.pruebas.filter((p) => !deHechos(p)) })).filter((a) => a.pruebas.length > 0 || a.regla || a.confirmada);
  return {
    ...c,
    gustos: limpiar(c.gustos),
    lecciones: limpiar(c.lecciones),
    momentos: c.momentos
      .map(({ receta: _r, ...m }) => ({ ...m, pruebas: m.pruebas.filter((p) => !deHechos(p)) }))
      .filter((m) => m.pruebas.length > 0),
    hechos: c.hechos.filter((h) => h.tipo === 'charla'),
    escuchas: {},
    actualizadoEn: ahora,
  };
}

/** Empezar de cero. Lo que vetaste sigue vetado: que no vuelva lo que ya dijiste que no. */
export function olvidarTodo(c: CerebroMusical, ahora: number): CerebroMusical {
  return { ...cerebroVacio(ahora), vetadas: c.vetadas };
}

/* ── Para la pantalla ─────────────────────────────────────────────────── */

export interface CosaQueSabe {
  clave: string;
  texto: string;
  /** «Lo dijiste tú», «Lo dedujo aura de lo que haces», con cuántas veces si son varias. */
  detalle: string;
  estado: EstadoApunte;
  origen: Origen;
  /** La pregunta de una propuesta: «¿Te va el flamenco?». */
  pregunta: string;
}

export interface LoQueHaces {
  quedadas: number;
  retoques: number;
  descartes: number;
  charlas: number;
  escuchas: number;
  enteras: number;
  saltos: number;
}

export interface VistaDelCerebro {
  vacio: boolean;
  propuestas: CosaQueSabe[];
  gustos: CosaQueSabe[];
  nunca: CosaQueSabe[];
  momentos: CosaQueSabe[];
  lecciones: CosaQueSabe[];
  dormidas: CosaQueSabe[];
  haces: LoQueHaces;
}

function detalleDe(a: { origen: Origen; pruebas: string[]; regla?: boolean; confirmada?: boolean }): string {
  if (a.confirmada) return 'Lo confirmaste tú';
  const quien = a.origen === 'dicho' ? (a.regla ? 'Lo dijiste tú como regla' : 'Lo dijiste tú') : 'Lo dedujo aura de lo que haces';
  return a.pruebas.length >= 2 ? `${quien} · ${a.pruebas.length} veces` : quien;
}

const ETIQUETA_GUSTO: Record<TipoGusto, (t: string) => string> = {
  estilo: (t) => t,
  epoca: (t) => `música de ${t}`,
  instrumento: (t) => t,
  voz: (t) => t,
  idioma: (t) => `que cante ${t}`,
  nunca: (t) => t,
};

/** «El funk», «la rumba», «las palmas», «el arpa»: para que la pregunta suene a persona. */
function conArticulo(t: string): string {
  if (/^(sevillanas|palmas|cuerdas)$/.test(t)) return `las ${t}`;
  if (/^(coros|metales)$/.test(t)) return `los ${t}`;
  if (/^(rumba|copla|bossa nova|salsa|bachata|cumbia|electrónica|clásica|orquesta|guitarra.*|batería|trompeta|flauta|percusión|mandolina|música.*)$/.test(t)) return `la ${t}`;
  return `el ${t}`;
}

function preguntaDeGusto(g: Gusto): string {
  switch (g.tipo) {
    case 'nunca':
      return `¿Nada de ${g.texto}?`;
    case 'voz':
      return g.texto.startsWith('voz') ? `¿Te va que cante una ${g.texto}?` : `¿Te van las canciones ${g.texto}?`;
    case 'idioma':
      return `¿Te va que cante ${g.texto}?`;
    case 'epoca':
      return `¿Te va la música de ${g.texto}?`;
    default:
      return `¿Te va ${conArticulo(g.texto)}?`;
  }
}

/** Lo que enseña «Lo que aura sabe de tu música», ya agrupado. */
export function vistaDelCerebro(c: CerebroMusical, ahora: number): VistaDelCerebro {
  const gusto = (g: Gusto): CosaQueSabe => ({
    clave: g.clave,
    texto: g.tipo === 'nunca' ? g.texto : ETIQUETA_GUSTO[g.tipo](g.texto),
    detalle: detalleDe(g),
    estado: estadoDe(g, ahora),
    origen: g.origen,
    pregunta: preguntaDeGusto(g),
  });
  const leccion = (l: Leccion): CosaQueSabe => ({
    clave: l.clave,
    texto: l.texto,
    detalle: detalleDe(l),
    estado: estadoDeLeccion(l, c, ahora),
    origen: l.origen,
    pregunta: `¿${l.texto}?`,
  });
  const momento = (m: MomentoMusical): CosaQueSabe => {
    const partes: string[] = [];
    const cuando = cuandoLoSueles(m);
    if (cuando) partes.push(`Lo sueles pedir ${cuando}`);
    if (m.receta?.estilo) partes.push(`te quedaste con ${m.receta.estilo}${m.receta.bpm ? `, ${m.receta.bpm} BPM` : ''}`);
    if (!partes.length) partes.push(m.origen === 'dicho' ? 'Lo dijiste tú' : 'Lo dedujo aura de lo que haces');
    const detalle = partes.join(' · ');
    return {
      clave: m.clave,
      texto: m.nombre.charAt(0).toUpperCase() + m.nombre.slice(1),
      detalle: detalle.charAt(0).toUpperCase() + detalle.slice(1),
      estado: ahora - m.ultimaVez > DIAS_PARA_DORMIR * DIA_MS ? 'dormida' : 'activa',
      origen: m.origen,
      pregunta: '',
    };
  };
  const porPeso = <T extends Apunte>(a: T, b: T) => b.pruebas.length - a.pruebas.length || b.ultimaVez - a.ultimaVez;
  const gustos = [...c.gustos].sort(porPeso).map(gusto);
  const lecciones = [...c.lecciones].sort(porPeso).map(leccion);
  const momentos = [...c.momentos].sort((a, b) => b.pruebas.length - a.pruebas.length || b.ultimaVez - a.ultimaVez).map(momento);
  const todas = [...gustos, ...lecciones, ...momentos];
  const escuchas = Object.values(c.escuchas);
  return {
    vacio: todas.length === 0 && c.hechos.length === 0 && escuchas.length === 0,
    propuestas: [...gustos, ...lecciones].filter((x) => x.estado === 'propuesta'),
    gustos: gustos.filter((x) => x.estado === 'activa' && !x.clave.startsWith('gusto:nunca:')),
    nunca: gustos.filter((x) => x.estado === 'activa' && x.clave.startsWith('gusto:nunca:')),
    momentos: momentos.filter((x) => x.estado === 'activa'),
    lecciones: lecciones.filter((x) => x.estado === 'activa'),
    dormidas: todas.filter((x) => x.estado === 'dormida'),
    haces: {
      quedadas: c.hechos.filter((h) => h.tipo === 'quedarme').length,
      retoques: c.hechos.filter((h) => h.tipo === 'retoque').length,
      descartes: c.hechos.filter((h) => h.tipo === 'descarte').length,
      charlas: c.hechos.filter((h) => h.tipo === 'charla').length,
      escuchas: escuchas.reduce((s, e) => s + e.veces, 0),
      enteras: escuchas.reduce((s, e) => s + e.enteras, 0),
      saltos: escuchas.reduce((s, e) => s + e.saltos, 0),
    },
  };
}
