/**
 * Cambiar SOLO UNA PARTE de una canción de Lyria 4: un trozo, un instrumento, la letra o alargarla (25-dic-2026). Puro.
 *
 * Los demás retoques hacen la canción otra vez entera, con otra receta. Esto no: Google guarda la que ya está (55 días) y le
 * cambia lo que se le dice. No hay campos para el trozo ni para el instrumento, así que la orden lo dice con palabras y siempre
 * dice qué se queda igual. Un instrumento por vez: es lo que admite. Cada cambio cuesta lo que una canción.
 *
 * Como todo lo que va al modelo, el texto sale sin salud y sin artistas reales (`fraseParaElModelo`).
 */

import type { Receta, Version } from '../tipos';
import { fraseParaElModelo } from './receta';

export type QueSeCambia = 'trozo' | 'instrumento' | 'letra' | 'alargar';

export const QUE_SE_CAMBIA: readonly { id: QueSeCambia; nombre: string; pista: string }[] = [
  { id: 'trozo', nombre: 'Un trozo', pista: 'El estribillo, solo con palmas' },
  { id: 'instrumento', nombre: 'Un instrumento', pista: 'Cambia la batería por un cajón' },
  { id: 'letra', nombre: 'La letra', pista: 'Que el estribillo diga «vuelve a casa»' },
  { id: 'alargar', nombre: 'Alargarla', pista: 'Un final que se apaga con la guitarra' },
];

const DIAS_QUE_LA_GUARDA = 55;

/** ¿Se le puede cambiar una parte a esta versión? */
export function sePuedeCambiar(v: Pick<Version, 'interaccion' | 'estado' | 'creadaEn'> | null | undefined, ahora = Date.now()): boolean {
  return !!v?.interaccion && v.estado === 'lista' && ahora - v.creadaEn < DIAS_QUE_LA_GUARDA * 86_400_000;
}

/** La orden, o cadena vacía si al quitar lo que no puede salir no queda nada que pedir. */
export function ordenDeCambio(que: QueSeCambia, texto: string): string {
  const pedido = fraseParaElModelo(texto).trim();
  if (!pedido) return '';
  switch (que) {
    case 'alargar':
      return `Extend the song after its current ending, keeping everything before it exactly as it is. What comes next (in Spanish): "${pedido}".`;
    case 'instrumento':
      return `Change only one instrument layer (in Spanish): "${pedido}". Keep every other instrument, the vocals, the melody, the structure and the length exactly the same.`;
    case 'letra':
      return `Change only the lyrics (in Spanish): "${pedido}". Keep the melody, the voice and the backing exactly the same.`;
    default:
      return `Regenerate only the passage described here (in Spanish): "${pedido}". Keep the rest of the song exactly the same.`;
  }
}

/** La receta de la versión nueva: la misma, hecha con Lyria 4. */
export function recetaDeLaParte(r: Receta): Receta {
  return { ...r, motor: 'lyria-4' };
}

/** La frase que queda en la versión. */
export function cambioDeLaParte(texto: string): string {
  const t = texto.replace(/\s+/g, ' ').trim();
  const corto = t.length > 60 ? `${t.slice(0, 59).trimEnd()}…` : t;
  return corto.charAt(0).toUpperCase() + corto.slice(1);
}
