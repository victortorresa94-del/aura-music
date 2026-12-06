/**
 * La conversación de Crear, pura: de lo que dices y lo que eliges con un
 * toque a una receta (una canción o un paisaje) o a un plan de playlist.
 *
 * Reglas (plan, 3.2): no es una caja en blanco; empieza con ocasiones de un
 * toque; pregunta como mucho TRES cosas, cada una con chips; y cuando no
 * queda nada que preguntar, enseña la receta en una frase y su precio.
 *
 * Las ocasiones salen de cómo lo pide Víctor (28-nov-2026): «créame una
 * canción», una playlist para «noche de sofá chill», «para recoger»,
 * «domingo contento» o «funky pero con un rollo jazz».
 */

import { MOMENTOS, type Momento, type Receta, type TipoPieza } from '../tipos';
import { ETIQUETA_MOMENTO, planDePlaylist, tamanoDePlan, type PlanDePlaylist } from '../playlists/plan';
import { interpretar, mezclar, type RecetaParcial } from './interpretar';
import { completarReceta, tipoProbable, vozProbable } from './receta';
import { elegirMotor } from '../motores';
import type { Artista, MotorId } from '../tipos';
import { creditosDeReceta } from '../precios';

export type Quiere = TipoPieza | 'playlist';

export interface Ocasion {
  id: string;
  etiqueta: string;
  frase: string;
  quiere: Quiere;
}

/** Los atajos de la primera pantalla. Un toque y aura ya sabe casi todo. */
export const OCASIONES: readonly Ocasion[] = [
  { id: 'cancion', etiqueta: 'Créame una canción', frase: 'Créame una canción', quiere: 'cancion' },
  { id: 'sofa', etiqueta: 'Noche de sofá chill', frase: 'Una playlist para una noche de sofá, chill y tranquila', quiere: 'playlist' },
  { id: 'recoger', etiqueta: 'Para recoger la casa', frase: 'Una playlist alegre y con ritmo para recoger la casa', quiere: 'playlist' },
  { id: 'domingo', etiqueta: 'Domingo contento', frase: 'Una playlist de domingo contento, alegre y luminosa', quiere: 'playlist' },
  { id: 'funky-jazz', etiqueta: 'Funky con rollo jazz', frase: 'Una canción funky pero con un rollo jazz', quiere: 'cancion' },
  { id: 'migrana', etiqueta: 'Bajar el ritmo', frase: 'Para bajar el ritmo, lenta, sin voz, una hora, con un tono de 142 Hz', quiere: 'paisaje' },
  { id: 'dormir', etiqueta: 'Para dormir', frase: 'Para dormir, muy lenta y sin voz, una hora', quiere: 'paisaje' },
  { id: 'correr', etiqueta: 'Para correr', frase: 'Una playlist con energía para correr', quiere: 'playlist' },
];

export type IdPregunta = 'momento' | 'voz' | 'duracion' | 'tamano' | 'capas';

export interface OpcionChip {
  valor: string;
  etiqueta: string;
}

export interface PreguntaChat {
  id: IdPregunta;
  texto: string;
  opciones: OpcionChip[];
}

export interface EstadoConversacion {
  quiere?: Quiere;
  parcial: RecetaParcial;
  frases: string[];
  /** Cuántas canciones si es playlist. */
  n?: number;
  respondidas: IdPregunta[];
  imitacion: string | null;
  /** El nombre de la playlist si se eligió una ocasión («Noche de sofá chill»). */
  nombre?: string;
  /** Lo que quiere, en una frase, cuando lo ha entendido la charla con el modelo (`charla.ts`). */
  resumen?: string;
  /** El encargo para el modelo de música, en inglés, de la charla. */
  descripcion?: string;
  /** Lo que se enseña en la ficha que se va construyendo (la charla). */
  ficha?: { animo?: string; instrumentos?: string[]; tonalidad?: string; estructura?: string };
  /** Lo que aura aún no sabe para hacerla bien («idioma», «de qué habla»). Lo dice la charla. */
  falta?: string[];
  /** El idioma que la persona ha DICHO en esta charla («en inglés»): manda sobre el que elija el modelo. */
  idiomaDicho?: string;
  /** El título que propone aura en la charla (en el idioma de la letra). */
  titulo?: string;
  /** El artista TUYO con el que se crea («3 canciones de Greta»): nombre y cómo suena, para la charla. */
  artista?: string;
  /** Las canciones de la playlist como las escribe aura (título, sabor, porqué): mandan sobre las de fábrica. */
  cancionesDelPlan?: { titulo: string; estilo?: string; porque?: string; descripcion?: string }[];
}

export const MAX_PREGUNTAS = 3;

export function conversacionVacia(): EstadoConversacion {
  return { parcial: {}, frases: [], respondidas: [], imitacion: null };
}

const QUIERE_PLAYLIST = /\b(playlist|lista|listas|varias canciones|unas canciones|canciones para)\b/i;

/** Lo que pide: una canción, un paisaje o una playlist. */
export function queQuiere(texto: string, parcial: RecetaParcial): Quiere | undefined {
  if (QUIERE_PLAYLIST.test(texto)) return 'playlist';
  return tipoProbable(parcial);
}

/** Lo que se le dice a aura: suma la frase a lo que ya sabía (lo nuevo manda). */
export function decir(estado: EstadoConversacion, texto: string, quiere?: Quiere, nombre?: string): EstadoConversacion {
  const limpio = texto.trim();
  if (!limpio) return estado;
  const { parcial, imitacion } = interpretar(limpio);
  const junto = mezclar(estado.parcial, parcial);
  const deseo = quiere ?? queQuiere(limpio, junto) ?? estado.quiere;
  const n = deseo === 'playlist' ? estado.n ?? numeroDeCanciones(limpio) : estado.n;
  return {
    ...estado,
    quiere: deseo,
    parcial: deseo === 'paisaje' ? { ...junto, tipo: 'paisaje' } : deseo === 'cancion' && junto.tipo === 'paisaje' && !junto.duracionSeg ? { ...junto, tipo: 'cancion' } : junto,
    frases: [...estado.frases, limpio],
    ...(n ? { n } : {}),
    ...(nombre ? { nombre } : {}),
    ...(parcial.idioma ? { idiomaDicho: parcial.idioma } : {}),
    imitacion: imitacion ?? null,
  };
}

/** Un nombre corto para una playlist pedida con una frase: «Una playlist para una noche de sofá, chill» → «Noche de sofá». */
export function nombreCorto(frase: string): string {
  const sin = frase
    .replace(/^\s*(?:hazme |créame |creame |quiero )?(?:una |la )?(?:playlist|lista)(?: de canciones)?\s*(?:para |de |con )?(?:una |un |el |la )?/i, '')
    .split(/[,.;]/)[0]
    .trim();
  const corto = sin.length > 32 ? `${sin.slice(0, 30).replace(/\s+\S*$/, '')}…` : sin;
  return corto ? corto[0].toUpperCase() + corto.slice(1) : 'Tu playlist';
}

function numeroDeCanciones(texto: string): number | undefined {
  const m = texto.match(/\b(\d{1,2})\s+canciones\b/i);
  return m ? tamanoDePlan(Number(m[1])) : undefined;
}

const MOMENTO_CHIPS: OpcionChip[] = MOMENTOS.map((m) => ({ valor: m, etiqueta: ETIQUETA_MOMENTO[m] }));

/** La siguiente pregunta, o null si ya se puede hacer. Como mucho tres. */
export function siguientePregunta(estado: EstadoConversacion): PreguntaChat | null {
  if (estado.imitacion) return null;
  if (estado.respondidas.length >= MAX_PREGUNTAS) return null;
  const p = estado.parcial;
  const ya = (id: IdPregunta) => estado.respondidas.includes(id);
  const quiere = estado.quiere ?? 'cancion';

  if (!ya('momento') && !p.momento && !p.estilo && !p.sorpresa && !p.parecido) {
    return { id: 'momento', texto: '¿Para qué momento es?', opciones: MOMENTO_CHIPS };
  }
  if (quiere === 'cancion' && !ya('voz') && vozProbable(p) === undefined) {
    return {
      id: 'voz',
      texto: '¿Con voz o sin voz?',
      opciones: [
        { valor: 'con', etiqueta: 'Con voz' },
        { valor: 'sin', etiqueta: 'Sin voz' },
      ],
    };
  }
  if (quiere === 'playlist' && !ya('tamano') && !estado.n) {
    return {
      id: 'tamano',
      texto: '¿Cuántas canciones?',
      opciones: [
        { valor: '4', etiqueta: '4' },
        { valor: '8', etiqueta: '8' },
        { valor: '12', etiqueta: '12' },
      ],
    };
  }
  if (quiere === 'paisaje' && !ya('duracion') && p.duracionSeg === undefined) {
    return {
      id: 'duracion',
      texto: '¿Cuánto quieres que dure?',
      opciones: [
        { valor: '1200', etiqueta: '20 min' },
        { valor: '3600', etiqueta: '1 h' },
        { valor: '7200', etiqueta: '2 h' },
        { valor: '28800', etiqueta: 'Hasta que la pare' },
      ],
    };
  }
  if (quiere === 'paisaje' && !ya('capas') && !p.capas) {
    return {
      id: 'capas',
      texto: '¿Le pongo algo encima?',
      opciones: [
        { valor: 'tono', etiqueta: 'Un tono de 142 Hz' },
        { valor: 'ruido', etiqueta: 'Ruido suave' },
        { valor: 'nada', etiqueta: 'Nada' },
      ],
    };
  }
  return null;
}

/** Contestar con un chip. */
export function responder(estado: EstadoConversacion, id: IdPregunta, valor: string): EstadoConversacion {
  const p = { ...estado.parcial };
  let n = estado.n;
  if (id === 'momento' && (MOMENTOS as readonly string[]).includes(valor)) p.momento = valor as Momento;
  if (id === 'voz') p.conVoz = valor === 'con';
  if (id === 'duracion') p.duracionSeg = Number(valor) || 3600;
  if (id === 'tamano') n = tamanoDePlan(Number(valor));
  if (id === 'capas') {
    if (valor === 'tono') p.capas = { ...(p.capas ?? {}), tono: { hz: 142, nivel: 0.15 } };
    else if (valor === 'ruido') p.capas = { ...(p.capas ?? {}), ruido: { color: 'marron', nivel: 0.3 } };
    else p.capas = {};
  }
  return { ...estado, parcial: p, ...(n ? { n } : {}), respondidas: [...estado.respondidas, id] };
}

export interface Resultado {
  tipo: 'receta';
  receta: Receta;
}

/** La receta de una canción o un paisaje con lo que se sabe. */
export function recetaDe(estado: EstadoConversacion, opciones: { falso?: boolean; artista?: Artista; motor?: MotorId } = {}): Receta {
  const p = estado.quiere === 'paisaje' ? { ...estado.parcial, tipo: 'paisaje' as const } : estado.parcial;
  const motor = opciones.motor ?? elegirMotor({ tipo: p.tipo ?? 'cancion', conVoz: !!vozProbable(p), letra: p.letra }, { falso: opciones.falso });
  const receta = completarReceta(p, { motor, frase: estado.resumen ?? estado.frases.join('. '), artista: opciones.artista });
  return estado.descripcion ? { ...receta, descripcion: estado.descripcion } : receta;
}

/** El plan de una playlist con lo que se sabe. */
export function planDe(estado: EstadoConversacion, opciones: { falso?: boolean; artista?: Artista } = {}): PlanDePlaylist {
  const plan = planDePlaylist({
    // Varias canciones de un artista tuyo: cada una sale de su ADN (y luego son suyas, no una playlist).
    ...(opciones.artista ? { artista: opciones.artista } : {}),
    momento: estado.parcial.momento ?? 'sorprendeme',
    frase: estado.resumen ?? estado.frases.join('. '),
    n: estado.n ?? 8,
    // Lo que se dijo en la charla manda sobre el momento: «rock and roll para limpiar» es rock.
    ...(estado.parcial.estilo ? { estilo: estado.parcial.estilo } : {}),
    ...(estado.parcial.energia !== undefined ? { energia: estado.parcial.energia } : {}),
    ...(estado.parcial.bpm !== undefined ? { bpm: estado.parcial.bpm } : {}),
    ...(estado.parcial.conVoz !== undefined ? { conVoz: estado.parcial.conVoz } : {}),
    ...(estado.parcial.idioma ? { idioma: estado.parcial.idioma } : {}),
    ...(opciones.falso ? { motor: 'falso' as const } : {}),
  });
  // Lo que escribió aura para cada canción (29-nov-2026: pidió «títulos en inglés» y el plan los
  // sacaba de una lista fija en castellano, con «coros» en una playlist sin voz).
  const deAura = estado.cancionesDelPlan;
  if (deAura?.length && !opciones.artista) {
    const entradas = plan.entradas.map((e, i) => {
      const c = deAura[i];
      if (!c) return e;
      const receta = {
        ...e.receta,
        ...(c.estilo ? { estilo: c.estilo } : {}),
        ...(c.descripcion ? { descripcion: c.descripcion } : {}),
      };
      return { ...e, titulo: c.titulo, porque: c.porque ?? e.porque, receta };
    });
    const total = entradas.reduce((suma, e) => suma + creditosDeReceta(e.receta), 0);
    return { ...plan, entradas, total, nombre: estado.nombre ?? nombreCorto(estado.frases[0] ?? plan.nombre) };
  }
  if (opciones.artista) {
    const n = plan.entradas.length;
    return { ...plan, nombre: `${n === 1 ? 'Una canción' : `${n} canciones`} de ${opciones.artista.nombre}`, porque: `Cada una con su sonido. Van a ${opciones.artista.nombre}, no a una playlist.` };
  }
  return { ...plan, nombre: estado.nombre ?? nombreCorto(estado.frases[0] ?? plan.nombre) };
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Un artista TUYO nombrado en lo que dices («3 canciones de Greta Hantman», «una de Greta»). */
export function artistaNombrado<A extends { nombre: string }>(texto: string, artistas: readonly A[]): A | null {
  const t = ` ${sinTildes(texto).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  // El nombre entero primero; si no, el primer nombre si solo hay uno así (y tiene 3 letras o más).
  const entero = artistas.find((a) => {
    const n = sinTildes(a.nombre).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    return n.length >= 3 && t.includes(` ${n} `);
  });
  if (entero) return entero;
  const porPrimero = artistas.filter((a) => {
    const primero = sinTildes(a.nombre).split(/\s+/)[0] ?? '';
    return primero.length >= 3 && t.includes(` ${primero} `);
  });
  return porPrimero.length === 1 ? porPrimero[0] : null;
}

/** Cuántas canciones pide («3 canciones», «tres temas»). */
export function cuantasCanciones(texto: string): number | undefined {
  const n = sinTildes(texto);
  const m = n.match(/\b(\d{1,2})\s+(canciones|temas|cortes)\b/);
  if (m) return Number(m[1]);
  const palabras: Record<string, number> = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 };
  const w = n.match(/\b(dos|tres|cuatro|cinco|seis|siete|ocho)\s+(canciones|temas|cortes)\b/);
  return w ? palabras[w[1]] : undefined;
}
