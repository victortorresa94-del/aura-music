/**
 * Los momentos del cerebro: dormir, currar, limpiar la casa… Más que los
 * `Momento` de la receta (que son para qué se piensa la música), porque «para
 * limpiar» es un momento tuyo aunque la receta diga solo «con ritmo».
 *
 * Ninguno es de salud: «para la migraña» llega aquí como `desconectar` (lo
 * cambia `sinDatosDeSalud` antes) y se queda en eso.
 */

import { normalizar, sinDatosDeSalud } from '../crear/interpretar';
import type { Momento } from '../tipos';
import type { MomentoMusical } from './tipos';

interface DefinicionMomento {
  clave: string;
  nombre: string;
  palabras?: RegExp;
}

/**
 * El orden importa: lo concreto (limpiar, cocinar) antes que lo amplio. Las
 * palabras van sobre el texto normalizado (sin tildes, en minúsculas).
 */
const DEFINICIONES: DefinicionMomento[] = [
  { clave: 'limpiar', nombre: 'limpiar la casa', palabras: /\b(limpi\w*|recoger|recojo|recogiendo|ordenar la casa|fregar|friego|barrer|aspirar|tareas de (?:la )?casa)\b/ },
  { clave: 'cocinar', nombre: 'cocinar', palabras: /\b(cocin\w*|hacer la comida|hacer la cena)\b/ },
  { clave: 'cenar', nombre: 'cenar con gente', palabras: /\b(cena con|cenar con|cena de|una cena|cenita|sobremesa)\b/ },
  { clave: 'bailar', nombre: 'bailar', palabras: /\b(fiesta|bailar|bailando|baile|previa|perreo)\b/ },
  { clave: 'conducir', nombre: 'conducir', palabras: /\b(conduc\w*|coche|carretera|viaje en coche|road ?trip)\b/ },
  { clave: 'despertar', nombre: 'despertarte', palabras: /\b(despertar\w*|desayun\w*|levantarme|por la manana temprano)\b/ },
  { clave: 'dormir', nombre: 'dormir', palabras: /\b(dormir|dormirme|duerm\w*|nana|siesta|acostar\w*)\b/ },
  { clave: 'correr', nombre: 'correr', palabras: /\b(correr|corriendo|running|entren\w*|gimnasio|gym|cardio|pesas)\b/ },
  { clave: 'concentrarme', nombre: 'concentrarte', palabras: /\b(concentr\w*|estudi\w*|trabaj\w*|currar|curro|foco|focus|programar|oficina)\b/ },
  // «Tranquila» o «relajado» son matices de un estilo, no un momento: solo cuenta lo que dice para qué.
  { clave: 'desconectar', nombre: 'desconectar', palabras: /\b(desconect\w*|relajarme|relajarte|para relajar\w*|bajar el ritmo|despejarme)\b/ },
];

/** Los `Momento` de la receta que son un momento tuyo. `para-alguien` y `sorprendeme` no lo son. */
const DE_LA_RECETA: Partial<Record<Momento, string>> = {
  concentrarme: 'concentrarme',
  dormir: 'dormir',
  desconectar: 'desconectar',
  correr: 'correr',
};

export function nombreDeMomento(clave: string): string {
  return DEFINICIONES.find((d) => d.clave === clave)?.nombre ?? clave;
}

export function esMomentoConocido(clave: string): boolean {
  return DEFINICIONES.some((d) => d.clave === clave);
}

/** El momento que nombra un texto, si nombra alguno. Sin salud: se cambia antes de mirar. */
export function momentoDelTexto(texto: string | undefined): string | undefined {
  if (!texto) return undefined;
  const n = normalizar(sinDatosDeSalud(texto));
  return DEFINICIONES.find((d) => d.palabras?.test(n))?.clave;
}

/** El momento de una petición: lo que dice el texto manda; si no, el de la receta. */
export function momentoDe(texto: string | undefined, deLaReceta?: Momento): string | undefined {
  return momentoDelTexto(texto) ?? (deLaReceta ? DE_LA_RECETA[deLaReceta] : undefined);
}

const DIAS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

function franja(hora: number): string {
  if (hora >= 6 && hora < 12) return 'por la mañana';
  if (hora >= 12 && hora < 15) return 'a mediodía';
  if (hora >= 15 && hora < 21) return 'por la tarde';
  return 'por la noche';
}

function maximo(casillas: number[]): { indice: number; veces: number; total: number } {
  let indice = -1;
  let veces = 0;
  let total = 0;
  casillas.forEach((v, i) => {
    total += v;
    if (v > veces) {
      veces = v;
      indice = i;
    }
  });
  return { indice, veces, total };
}

/** El día de la semana en que lo sueles pedir, si hay uno claro (dos veces o más y la mitad de las veces). */
export function diaHabitual(m: Pick<MomentoMusical, 'dias'>): number | null {
  const d = maximo(m.dias);
  return d.total >= 2 && d.veces >= 2 && d.veces / d.total >= 0.5 ? d.indice : null;
}

/**
 * Cuándo lo sueles pedir, dicho como lo diría una persona: «los sábados por la
 * mañana», «por la noche». Vacío si no hay costumbre (menos de dos veces o
 * repartido por todo el día).
 */
export function cuandoLoSueles(m: Pick<MomentoMusical, 'horas' | 'dias'>): string {
  const h = maximo(m.horas);
  if (h.total < 2) return '';
  // La franja: la de la hora más repetida, si junta al menos la mitad de las veces.
  const enLaFranja = m.horas.reduce((s, v, i) => (franja(i) === franja(h.indice) ? s + v : s), 0);
  const parteDelDia = enLaFranja / h.total >= 0.5 ? franja(h.indice) : '';
  const habitual = diaHabitual(m);
  const dia = habitual !== null ? `los ${DIAS[habitual]}` : '';
  return [dia, parteDelDia].filter(Boolean).join(' ');
}

/**
 * ¿Lo sueles pedir a esta hora? Al menos dos veces en la hora de ahora o en
 * las de al lado, y que sea buena parte de las veces que lo pides.
 */
export function vecesCercaDeLaHora(m: Pick<MomentoMusical, 'horas'>, hora: number): number {
  const total = m.horas.reduce((s, v) => s + v, 0);
  if (!total) return 0;
  const cerca = [hora - 1, hora, hora + 1].reduce((s, h) => s + (m.horas[(h + 24) % 24] ?? 0), 0);
  return cerca >= 2 && cerca / total >= 0.4 ? cerca : 0;
}
