'use client';

/**
 * Las charlas de Crear guardadas: tocar una vuelve a ella tal como la dejaste.
 * Si ya hizo una canción, lo que pidas sale como versión nueva de esa canción.
 */

import { Trash } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { cuandoFue, ultimaLinea, type CharlaGuardada } from '@/lib/bolsillo/crear/historial';
import type { Biblioteca } from '@/hooks/bolsillo/useBiblioteca';
import { Fila, Portada } from './kit';
import { ObjetoEnPlato } from './marca';

function lineaDe(charla: CharlaGuardada, biblioteca: Biblioteca, ahora: number): string {
  const cuando = cuandoFue(charla.actualizadaEn, ahora);
  const cancion = charla.cancionId ? biblioteca.cancion(charla.cancionId) : undefined;
  if (cancion) return `${cuando} · Hizo «${cancion.titulo}»`;
  if (charla.playlistId) return `${cuando} · Hizo una playlist`;
  const ultima = ultimaLinea(charla);
  return ultima ? `${cuando} · ${ultima}` : cuando;
}

export function HistorialDeCharlas({
  charlas,
  biblioteca,
  maximo,
  onAbrir,
  onBorrar,
}: {
  charlas: CharlaGuardada[];
  biblioteca: Biblioteca;
  /** Cuántas enseñar (la portada de Crear enseña pocas). */
  maximo?: number;
  onAbrir(charla: CharlaGuardada): void;
  onBorrar?(charla: CharlaGuardada): void;
}) {
  const ahora = Date.now();
  const lista = maximo ? charlas.slice(0, maximo) : charlas;
  if (!lista.length) return null;
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' }}>
      {lista.map((c) => {
        const cancion = c.cancionId ? biblioteca.cancion(c.cancionId) : undefined;
        return (
          <li key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {cancion ? (
              <Portada portada={cancion.portada} tam={48} />
            ) : (
              <ObjetoEnPlato nombre={c.playlistId ? 'casete' : 'chat'} tam={48} />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Fila
                titulo={c.titulo}
                linea={lineaDe(c, biblioteca, ahora)}
                onClick={() => onAbrir(c)}
                derecha={
                  onBorrar ? (
                    <button
                      type="button"
                      className="daw-press"
                      aria-label={`Borrar la charla «${c.titulo}»`}
                      onClick={() => onBorrar(c)}
                      style={{ appearance: 'none', border: 'none', background: 'transparent', width: 44, height: 44, borderRadius: 22, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.faint }}
                    >
                      <Trash size={18} />
                    </button>
                  ) : undefined
                }
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
