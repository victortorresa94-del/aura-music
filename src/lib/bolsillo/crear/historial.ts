/**
 * El historial de Crear: cada charla con aura se guarda en el móvil para volver
 * a ella y seguir. Víctor (29-nov-2026): «necesito ver el historial de
 * conversaciones para volver y editar».
 *
 * Una charla que ya hizo una canción recuerda cuál: lo que pidas al volver sale
 * como versión nueva de esa canción, no como otra canción suelta.
 */

import type { EstadoConversacion } from './conversacion';

export interface MensajeGuardado {
  id: string;
  de: 'aura' | 'tu';
  texto: string;
}

export interface CharlaGuardada {
  id: string;
  creadaEn: number;
  actualizadaEn: number;
  /** Lo que se enseña en la lista: lo que aura entendió o, si no, lo primero que dijiste. */
  titulo: string;
  mensajes: MensajeGuardado[];
  estado: EstadoConversacion;
  /** La canción que salió de esta charla. */
  cancionId?: string;
  /** La playlist que salió de esta charla. */
  playlistId?: string;
  /** El artista con el que se habló («Hazle una canción»). */
  artistaId?: string;
}

/** Cuántas se guardan: las más viejas se van solas. */
export const MAX_CHARLAS = 60;

const LARGO_TITULO = 56;

function cortar(texto: string): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= LARGO_TITULO) return limpio;
  return `${limpio.slice(0, LARGO_TITULO - 2).replace(/\s+\S*$/, '')}…`;
}

/** El nombre de una charla en la lista. */
export function tituloDeCharla(estado: EstadoConversacion, mensajes: readonly MensajeGuardado[]): string {
  if (estado.nombre) return cortar(estado.nombre);
  if (estado.resumen) return cortar(estado.resumen);
  const primera = mensajes.find((m) => m.de === 'tu')?.texto;
  return primera ? cortar(primera) : 'Charla con aura';
}

/** Solo se guarda una charla en la que has dicho algo (un «Crear» abierto y vacío no es historial). */
export function hayQueGuardar(mensajes: readonly MensajeGuardado[]): boolean {
  return mensajes.some((m) => m.de === 'tu');
}

/** Lo que se escribe en el almacén: la charla de ahora sobre la que ya había (si había). */
export function charlaParaGuardar(
  previa: CharlaGuardada | null,
  datos: {
    id: string;
    mensajes: readonly MensajeGuardado[];
    estado: EstadoConversacion;
    ahora: number;
    cancionId?: string;
    playlistId?: string;
    artistaId?: string;
  },
): CharlaGuardada {
  const cancionId = datos.cancionId ?? previa?.cancionId;
  const playlistId = datos.playlistId ?? previa?.playlistId;
  const artistaId = datos.artistaId ?? previa?.artistaId;
  return {
    id: datos.id,
    creadaEn: previa?.creadaEn ?? datos.ahora,
    actualizadaEn: datos.ahora,
    titulo: tituloDeCharla(datos.estado, datos.mensajes),
    mensajes: datos.mensajes.map((m) => ({ id: m.id, de: m.de, texto: m.texto })),
    estado: datos.estado,
    ...(cancionId ? { cancionId } : {}),
    ...(playlistId ? { playlistId } : {}),
    ...(artistaId ? { artistaId } : {}),
  };
}

/** De la más reciente a la más vieja. */
export function ordenarCharlas(charlas: readonly CharlaGuardada[]): CharlaGuardada[] {
  return [...charlas].sort((a, b) => b.actualizadaEn - a.actualizadaEn);
}

/** Las que sobran por viejas (se borran al guardar una nueva). */
export function charlasQueSobran(charlas: readonly CharlaGuardada[], max = MAX_CHARLAS): string[] {
  return ordenarCharlas(charlas)
    .slice(max)
    .map((c) => c.id);
}

const DIA = 24 * 60 * 60 * 1000;

function inicioDelDia(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** «Hoy», «Ayer», «Hace 3 días» o la fecha. */
export function cuandoFue(ts: number, ahora: number): string {
  const dias = Math.round((inicioDelDia(ahora) - inicioDelDia(ts)) / DIA);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  if (dias < 7) return `Hace ${dias} días`;
  return new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

/** Lo último que se dijo, para la segunda línea de la lista. */
export function ultimaLinea(charla: CharlaGuardada): string {
  const ultima = charla.mensajes[charla.mensajes.length - 1];
  return ultima ? cortar(ultima.texto) : '';
}
