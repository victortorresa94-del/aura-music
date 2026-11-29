/**
 * Ordenar la biblioteca: meter y sacar canciones de playlists y de artistas, o
 * pasar una playlist entera a un artista. Víctor, 29-nov-2026: «le he dicho que
 * cree 3 canciones de una artista que ya he creado y me ha creado una playlist…
 * debería poder meter y sacar canciones de playlists, de artistas a playlists».
 *
 * Todo relee del almacén antes de escribir (la pantalla puede ir un paso por
 * detrás) y lo que se mueve entra en tu biblioteca: una canción que pones en una
 * playlist o en un artista es porque te la quedas.
 */

import type { Almacen } from './almacen';
import { quedarme, versionQueSuena } from './biblioteca';
import { conCanciones, nuevaPlaylist } from './playlists/playlist';
import { sinCancion } from './playlists/editar';
import type { Cancion, Playlist } from './tipos';

/** El nombre del artista de una canción (lo que va debajo del título, como en Spotify). */
export function nombreDelArtista(c: Pick<Cancion, 'artistaId'>, artistas: readonly { id: string; nombre: string }[]): string | undefined {
  return c.artistaId ? artistas.find((a) => a.id === c.artistaId)?.nombre : undefined;
}

/**
 * Lo que suena al tocar un artista: sus canciones que se pueden escuchar, de la más
 * nueva a la más vieja (o barajadas). Las que aún se están haciendo no entran.
 */
export function colaDelArtista(
  artistaId: string,
  canciones: readonly Cancion[],
  sePuedeTocar: (c: Cancion) => boolean,
  opciones: { aleatorio?: boolean; azar?: () => number } = {},
): string[] {
  const ids = canciones
    .filter((c) => c.artistaId === artistaId && sePuedeTocar(c))
    .sort((a, b) => b.actualizadaEn - a.actualizadaEn)
    .map((c) => c.id);
  if (!opciones.aleatorio) return ids;
  const azar = opciones.azar ?? Math.random;
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

/** Las playlists en las que está una canción. */
export function playlistsDe(cancionId: string, playlists: readonly Playlist[]): Playlist[] {
  return playlists.filter((p) => p.cancionIds.includes(cancionId));
}

/** Guardada en la biblioteca con la versión que suena (si ya la tiene, igual). */
async function guardadaYa(a: Almacen, c: Cancion, cambios: Partial<Cancion> = {}): Promise<Cancion> {
  let nueva: Cancion = { ...c, ...cambios, actualizadaEn: Date.now() };
  if (!nueva.guardada) {
    const v = versionQueSuena(nueva, await a.versiones.todos());
    nueva = v ? quedarme(nueva, v.id) : { ...nueva, guardada: true };
  }
  await a.canciones.poner(nueva);
  return nueva;
}

/** Mete una canción en una playlist (y se queda en tu biblioteca). */
export async function meterEnPlaylist(a: Almacen, cancionId: string, playlistId: string): Promise<void> {
  const [c, p] = await Promise.all([a.canciones.leer(cancionId), a.playlists.leer(playlistId)]);
  if (!c || !p) return;
  await guardadaYa(a, c);
  await a.playlists.poner(conCanciones(p, [cancionId]));
}

/** La saca de una playlist. La canción sigue en tu biblioteca. */
export async function sacarDePlaylist(a: Almacen, cancionId: string, playlistId: string): Promise<void> {
  const p = await a.playlists.leer(playlistId);
  if (p) await a.playlists.poner(sinCancion(p, cancionId));
}

/** Una playlist nueva con esta canción dentro. Devuelve su id. */
export async function nuevaPlaylistCon(a: Almacen, cancionId: string, nombre: string): Promise<string | null> {
  const c = await a.canciones.leer(cancionId);
  if (!c) return null;
  await guardadaYa(a, c);
  const p = nuevaPlaylist({ nombre, cancionIds: [cancionId] });
  await a.playlists.poner(p);
  return p.id;
}

/** La pone en un artista (o la saca de él con `null`). */
export async function ponerArtista(a: Almacen, cancionId: string, artistaId: string | null): Promise<void> {
  const c = await a.canciones.leer(cancionId);
  if (!c) return;
  if (artistaId) {
    await guardadaYa(a, c, { artistaId });
    return;
  }
  const { artistaId: _fuera, ...sin } = c;
  await a.canciones.poner({ ...sin, actualizadaEn: Date.now() });
}

/** Todas las canciones de una playlist pasan a ser de un artista. La playlist no se toca. Devuelve cuántas. */
export async function playlistAArtista(a: Almacen, playlistId: string, artistaId: string): Promise<number> {
  const p = await a.playlists.leer(playlistId);
  if (!p) return 0;
  let n = 0;
  for (const id of p.cancionIds) {
    const c = await a.canciones.leer(id);
    if (!c) continue;
    await guardadaYa(a, c, { artistaId });
    n += 1;
  }
  return n;
}
