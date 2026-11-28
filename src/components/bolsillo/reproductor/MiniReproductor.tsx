'use client';

import { Pause, Play, SkipForward } from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import { useBolsillo } from '../contexto';
import { Portada } from '../kit';

/**
 * Lo que suena, ya contado para pintarlo: la pista, la línea de debajo del
 * título y cuánto lleva. Lo comparten el mini reproductor del móvil y la barra
 * del escritorio, para que digan lo mismo (asiento de Encore: un reproductor).
 */
export function usePistaQueSuena() {
  const { reproductor, biblioteca } = useBolsillo();
  const actual = reproductor.actual;
  const artista = actual?.cancion.artistaId ? biblioteca.artistas.find((a) => a.id === actual.cancion.artistaId)?.nombre : null;
  // Un paisaje cuenta su duración total, no la vuelta del bucle.
  const total = actual?.version.bucle ? actual.version.receta.duracionSeg : reproductor.duracion;
  const progreso = total > 0 ? Math.min(1, reproductor.posicion / total) : 0;
  const linea = actual ? (reproductor.error ?? artista ?? `v${actual.version.n} · aura Music`) : null;
  return { reproductor, actual, artista, linea, total, progreso };
}

/** El mini reproductor, el mismo en todas las pantallas, fijo encima de la barra. */
export function MiniReproductor({ onAbrir }: { onAbrir: () => void }) {
  const { reproductor, actual, linea, progreso } = usePistaQueSuena();
  if (!actual) return null;
  const boton = { appearance: 'none' as const, border: 'none', background: 'none', width: 44, height: 44, borderRadius: 22, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.text };
  return (
    <div className="bm-cristal" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, padding: 8, borderRadius: 20, overflow: 'hidden', transform: 'translateZ(0)' }}>
      <button type="button" onClick={onAbrir} className="daw-press" style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textAlign: 'left', color: T.text }}>
        <Portada portada={actual.cancion.portada} tam={44} radio={12} />
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{actual.cancion.titulo}</span>
          <span style={{ display: 'block', fontSize: 13, color: T.dim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {linea}
          </span>
        </span>
      </button>
      <button type="button" aria-label={reproductor.sonando ? 'Pausar' : 'Seguir'} onClick={() => { haptic(6); reproductor.alternar(); }} style={boton}>
        {reproductor.sonando ? <Pause size={24} weight="fill" /> : <Play size={24} weight="fill" />}
      </button>
      {reproductor.haySiguiente ? (
        <button type="button" aria-label="Siguiente" onClick={reproductor.siguiente} style={boton}>
          <SkipForward size={22} weight="fill" />
        </button>
      ) : null}
      <span aria-hidden style={{ position: 'absolute', left: 16, right: 16, bottom: 4, height: 2, borderRadius: 1, background: T.fill }}>
        <span style={{ display: 'block', height: '100%', width: `${progreso * 100}%`, background: 'var(--bm-acento)', borderRadius: 1 }} />
      </span>
    </div>
  );
}
