/**
 * De una receta, de la charla o de tu frase a los rasgos que entiende el
 * cerebro: géneros, épocas, instrumentos, voz, idioma, tempo y momento.
 *
 * Solo entra lo que está en el DICCIONARIO de la casa (`PALABRAS_DE_ESTILO`
 * más unos instrumentos): así no se cuela nada personal («me encanta mi
 * novia») ni un nombre propio, y la salud no puede entrar por aquí.
 */

import { normalizar, PALABRAS_DE_ESTILO } from '../crear/interpretar';
import type { Receta, TipoDeVoz } from '../tipos';
import { momentoDe } from './momentos';
import { seGuarda } from './salud';
import type { Rasgos } from './tipos';

/** Lo del diccionario que es un instrumento (el resto son géneros). */
const ES_INSTRUMENTO = new Set([
  'piano',
  'guitarra española',
  'guitarra acústica',
  'guitarra eléctrica',
  'guitarra',
  'violín',
  'chelo',
  'cuerdas',
  'sintetizador',
  'pad',
  'coros',
  'flauta',
  'saxo',
  'trompeta',
  'batería',
  'percusión',
  'palmas',
  'cajón',
  'ukelele',
  'arpa',
  'órgano',
]);

/** Instrumentos y sonidos que el diccionario de estilos no tiene y que se piden («nada de autotune»). */
const MAS_INSTRUMENTOS: { clave: RegExp; es: string }[] = [
  { clave: /\bauto-?tune\b/, es: 'autotune' },
  { clave: /\bmetales\b/, es: 'metales' },
  { clave: /\bbajo (?:electrico|slap|sincopado|caminante)\b|\bel bajo\b/, es: 'bajo' },
  { clave: /\bvocoder\b|\bvoz robotica\b/, es: 'vocoder' },
  { clave: /\bacordeon\b/, es: 'acordeón' },
  { clave: /\bmandolina\b/, es: 'mandolina' },
];

function enOrden(n: string, entradas: { clave: RegExp; es: string }[]): string[] {
  const vistos = entradas
    .map((p) => ({ es: p.es, i: n.search(p.clave) }))
    .filter(({ i }) => i >= 0)
    .sort((a, b) => a.i - b.i)
    .map(({ es }) => es);
  return [...new Set(vistos)];
}

/** Los géneros que nombra un texto, en castellano y en el orden en que salen. */
export function generosDe(texto: string | undefined): string[] {
  if (!texto) return [];
  return enOrden(
    normalizar(texto),
    PALABRAS_DE_ESTILO.filter((p) => !ES_INSTRUMENTO.has(p.es)),
  );
}

/** Los instrumentos que nombra un texto. */
export function instrumentosDe(texto: string | undefined): string[] {
  if (!texto) return [];
  return enOrden(normalizar(texto), [...PALABRAS_DE_ESTILO.filter((p) => ES_INSTRUMENTO.has(p.es)), ...MAS_INSTRUMENTOS]);
}

const POR_PALABRA_DE_EPOCA: Record<string, string> = { sesenter: '60', setenter: '70', ochenter: '80', noventer: '90' };

/** «Los 80», «de los noventa», «ochentera». Nunca un tempo: «80 BPM» no es una época. */
export function epocasDe(texto: string | undefined): string[] {
  if (!texto) return [];
  const n = normalizar(texto);
  const out: string[] = [];
  for (const m of n.matchAll(/\b(?:anos|los|de los)\s+(?:19)?([2-9]0|2000)s?\b(?!\s*(?:bpm|hz|min|seg))/g)) out.push(`los ${m[1]}`);
  for (const m of n.matchAll(/\b(sesenter|setenter|ochenter|noventer)\w*/g)) out.push(`los ${POR_PALABRA_DE_EPOCA[m[1]]}`);
  const palabras: Record<string, string> = { sesenta: '60', setenta: '70', ochenta: '80', noventa: '90' };
  for (const m of n.matchAll(/\b(?:anos|los|de los)\s+(sesenta|setenta|ochenta|noventa)\b/g)) out.push(`los ${palabras[m[1]]}`);
  return [...new Set(out)];
}

const IDIOMAS: Record<string, string> = {
  es: 'en castellano',
  en: 'en inglés',
  ca: 'en catalán',
  pt: 'en portugués',
  fr: 'en francés',
  it: 'en italiano',
};

export function textoDeIdioma(idioma: string): string | undefined {
  return IDIOMAS[idioma];
}

export function textoDeVoz(voz: TipoDeVoz | 'sin-voz'): string {
  switch (voz) {
    case 'femenina':
      return 'voz femenina';
    case 'masculina':
      return 'voz masculina';
    case 'duo':
      return 'a dúo';
    case 'coro':
      return 'con coro';
    default:
      return 'sin voz';
  }
}

/** Los rasgos de una receta guardada: la de una versión que te quedas, retocas o escuchas. */
export function rasgosDeReceta(receta: Receta | null | undefined): Rasgos {
  if (!receta) return { generos: [], epocas: [], instrumentos: [] };
  const estilo = receta.estilo && seGuarda(receta.estilo) ? receta.estilo.slice(0, 80) : undefined;
  const generos = generosDe(receta.estilo);
  const rasgos: Rasgos = {
    generos,
    epocas: epocasDe(receta.estilo),
    instrumentos: instrumentosDe(receta.estilo),
    tipo: receta.tipo,
    conVoz: receta.conVoz,
  };
  if (estilo || generos.length) rasgos.estilo = estilo ?? generos.join(', ');
  // El momento: la frase manda («para recoger la casa»), pasada antes por el filtro de salud.
  const momento = momentoDe(receta.frase, receta.momento);
  if (momento) rasgos.momento = momento;
  if (receta.conVoz && receta.voz) rasgos.voz = receta.voz;
  if (receta.conVoz && receta.idioma && IDIOMAS[receta.idioma]) rasgos.idioma = receta.idioma;
  if (receta.bpm) rasgos.bpm = Math.round(receta.bpm);
  if (receta.energia !== undefined) rasgos.energia = receta.energia;
  return rasgos;
}

/** Lo justo de la charla que mira el cerebro (la salida ya leída y validada, `SalidaDeCharla`). */
export interface DichoEnLaCharla {
  quiere?: 'cancion' | 'paisaje' | 'playlist';
  estilo?: string;
  conVoz?: boolean;
  voz?: TipoDeVoz;
  idioma?: string;
}

/* ── Lo que dices como regla ─────────────────────────────────────────── */

export interface ReglasDichas {
  /** Lo que no quieres nunca, como regla («nunca reguetón», «odio el autotune»). */
  nunca: string[];
  /** Lo que no quieres, dicho una vez sin regla («sin trompeta», «sin reguetón»). */
  sinEsto: string[];
  /** Todo lo que nombras para decir que NO: no cuenta como gusto aunque salga en la frase. */
  negados: string[];
  /** Lo que te encanta, como regla («me encanta el flamenco», «siempre con voz femenina»). */
  siempre: { generos: string[]; epocas: string[]; instrumentos: string[]; voz?: TipoDeVoz; idioma?: string };
}

const NEGATIVAS =
  /\b(?:nunca|jamas|nada de|odio|detesto|no soporto|no aguanto|no me gusta(?:n)?(?: nada)?|ni de broma|que no lleve(?:n)?)\s+([^,.;!?\n]+)/g;
const POSITIVAS =
  /\b(?:me encanta(?:n)?|me flipa(?:n)?|me chifla(?:n)?|me pirra(?:n)?|me gusta(?:n)? mucho|siempre|lo que mas me gusta es|mi (?:musica|estilo|genero) favorit[oa](?: es)?)\s+([^,.;!?\n]+)/g;
/** «Nunca me canso del funk» o «nunca falla» no son un «nunca». */
/** «Nunca me canso del funk», «nunca falla» o «nunca he escuchado jazz, hazme uno» no son un «nunca». */
const NO_ES_NEGATIVA = /^(?:me (?:canso|cansa|harto|aburre)|falla|sobra|esta de mas|pasa de moda|(?:me |te |se )?(?:he|has|ha|hemos|habeis|han|habia|habias|habiamos|habian)\b)/;

const IDIOMA_DICHO: [RegExp, string][] = [
  [/\ben (?:castellano|espanol)\b/, 'es'],
  [/\ben ingles\b/, 'en'],
  [/\ben catalan\b/, 'ca'],
  [/\ben portugues\b/, 'pt'],
  [/\ben frances\b/, 'fr'],
  [/\ben italiano\b/, 'it'],
];

function vozDicha(n: string): TipoDeVoz | undefined {
  if (/\bvoz (?:de mujer|femenina)\b|\bque cante una (?:mujer|chica)\b/.test(n)) return 'femenina';
  if (/\bvoz (?:de hombre|masculina)\b|\bque cante un (?:hombre|chico)\b/.test(n)) return 'masculina';
  if (/\ba duo\b/.test(n)) return 'duo';
  if (/\bcon coros?\b/.test(n)) return 'coro';
  return undefined;
}

export function idiomaDicho(n: string): string | undefined {
  return IDIOMA_DICHO.find(([re]) => re.test(n))?.[1];
}

/** Lo que tu frase dice como regla. Solo lo que el diccionario reconoce como música. */
export function reglasDelTexto(texto: string): ReglasDichas {
  const n = normalizar(texto);
  const nunca: string[] = [];
  const siempre: ReglasDichas['siempre'] = { generos: [], epocas: [], instrumentos: [] };
  for (const m of n.matchAll(NEGATIVAS)) {
    // «Nada de trompeta, pero me encanta el saxo»: lo negado acaba donde empieza lo que sí.
    const trozo = m[1].split(/\b(?:pero|aunque|me encanta\w*|me gusta\w*|siempre)\b/)[0];
    if (NO_ES_NEGATIVA.test(trozo.trim())) continue;
    nunca.push(...generosDe(trozo), ...instrumentosDe(trozo));
  }
  for (const m of n.matchAll(POSITIVAS)) {
    // «Me encanta el flamenco y nunca reguetón»: lo que te encanta acaba donde empieza lo que no.
    const trozo = m[1].split(/\b(?:pero|aunque|nunca|jamas|nada de|ni|sin|no|odio)\b/)[0];
    siempre.generos.push(...generosDe(trozo));
    siempre.epocas.push(...epocasDe(trozo));
    siempre.instrumentos.push(...instrumentosDe(trozo));
    const voz = vozDicha(trozo);
    if (voz) siempre.voz = voz;
    const idioma = idiomaDicho(trozo);
    if (idioma) siempre.idioma = idioma;
  }
  const sinEsto: string[] = [];
  // Sin `\n` en las clases: las frases de la charla van juntas, una por línea, y una negación
  // de un turno se comía los siguientes («nada de trompeta» + «mejor un jazz» = «Nunca: jazz»).
  for (const m of n.matchAll(/\bsin\s+([^,.;!?\n]+)/g)) {
    const trozo = m[1].split(/\b(?:pero|con)\b/)[0];
    sinEsto.push(...generosDe(trozo), ...instrumentosDe(trozo));
  }
  // Lo que dice que le encanta y que odia a la vez, en la misma frase, no es nada.
  const dudoso = (x: string) => nunca.includes(x) && (siempre.generos.includes(x) || siempre.instrumentos.includes(x));
  const nuncaLimpio = [...new Set(nunca)].filter((x) => !dudoso(x));
  const sinLimpio = [...new Set(sinEsto)].filter((x) => !nunca.includes(x) && !siempre.instrumentos.includes(x) && !siempre.generos.includes(x));
  return {
    nunca: nuncaLimpio,
    sinEsto: sinLimpio,
    negados: [...new Set([...nunca, ...sinEsto])],
    siempre: {
      generos: [...new Set(siempre.generos)].filter((x) => !dudoso(x)),
      epocas: [...new Set(siempre.epocas)],
      instrumentos: [...new Set(siempre.instrumentos)].filter((x) => !dudoso(x)),
      ...(siempre.voz ? { voz: siempre.voz } : {}),
      ...(siempre.idioma ? { idioma: siempre.idioma } : {}),
    },
  };
}

/**
 * ¿Tu frase dice cómo es la voz? Entonces lo que la charla deja en la voz es
 * tuyo. «Para mi chica» no cuenta: habla de para quién es, no de quién canta.
 */
export function nombraLaVoz(texto: string): boolean {
  const n = normalizar(texto);
  return !!vozDicha(n) || /\b(femenin\w*|masculin\w*|a duo|coros?|instrumental|sin voz|con voz)\b/.test(n);
}
