'use client';

/**
 * La barra de reproducción del escritorio, abajo y a lo ancho, como la de
 * Spotify: lo que suena a la izquierda, los mandos y la línea de tiempo en el
 * centro, el volumen y «abrir» a la derecha. Es el MISMO reproductor que el
 * mini del móvil (`useReproductor`, leído con `usePistaQueSuena`): aquí solo
 * cambia cómo se ve.
 *
 * Está siempre, suene algo o no: los mandos no cambian de sitio (Encore).
 * La barra espaciadora pausa y sigue, salvo si estás escribiendo o sobre un botón.
 */

import { useEffect } from 'react';
import { ArrowsOutSimple, Pause, Play, SkipBack, SkipForward, SpeakerHigh, SpeakerLow, SpeakerSlash } from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import { Portada, duracionLegible } from '../kit';
import { usePistaQueSuena } from './MiniReproductor';
import { BotonAnadirAPlaylist } from '../AnadirAPlaylist';

const reset = { appearance: 'none' as const, border: 'none', background: 'none', padding: 0, margin: 0, color: 'inherit', cursor: 'pointer', font: 'inherit' };

function escribiendo(objetivo: EventTarget | null): boolean {
  if (!(objetivo instanceof HTMLElement)) return false;
  if (objetivo.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(objetivo.tagName);
}

export function BarraReproduccion({ onAbrir }: { onAbrir: () => void }) {
  const { reproductor, actual, linea, total } = usePistaQueSuena();
  const hay = !!actual;

  useEffect(() => {
    if (!hay) return;
    const alPulsar = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || escribiendo(e.target)) return;
      e.preventDefault();
      reproductor.alternar();
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [hay, reproductor]);

  const mando = (activo: boolean) => ({
    ...reset,
    width: 40,
    height: 40,
    borderRadius: 20,
    display: 'grid',
    placeItems: 'center',
    color: T.text,
    opacity: activo ? 1 : 0.35,
    cursor: activo ? 'pointer' : 'default',
  });
  const posicion = Math.min(reproductor.posicion, total || 0);
  const volumen = reproductor.volumen ?? 1;
  const IconoVolumen = volumen === 0 ? SpeakerSlash : volumen < 0.5 ? SpeakerLow : SpeakerHigh;

  return (
    <div
      className="bm-cristal"
      role="region"
      aria-label="Lo que suena"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(180px, 1fr) minmax(0, 2fr) minmax(180px, 1fr)',
        alignItems: 'center',
        gap: 24,
        minHeight: 84,
        padding: '10px 18px 10px 12px',
        borderRadius: 24,
        transform: 'translateZ(0)',
      }}
    >
      {/* Lo que suena: abre el reproductor grande. Y su «+» para añadirla a una playlist. */}
      {actual ? (
        <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          onClick={onAbrir}
          className="daw-press"
          style={{ ...reset, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', color: T.text }}
        >
          <span style={{ borderRadius: 12, boxShadow: 'var(--bm-e1)', lineHeight: 0, flex: 'none' }}>
            <Portada portada={actual.cancion.portada} tam={60} radio={12} titulo={actual.cancion.titulo} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {actual.cancion.titulo}
            </span>
            <span style={{ display: 'block', marginTop: 2, fontSize: 13, color: T.dim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{linea}</span>
          </span>
        </button>
        <BotonAnadirAPlaylist cancionId={actual.cancion.id} titulo={actual.cancion.titulo} tam={34} />
        </div>
      ) : (
        <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span aria-hidden style={{ width: 60, height: 60, borderRadius: 12, flex: 'none', background: T.fill, boxShadow: 'var(--bm-rim)' }} />
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 600, color: T.dim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>No suena nada</span>
            <span style={{ display: 'block', marginTop: 2, fontSize: 13, color: T.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Elige una canción y suena aquí</span>
          </span>
        </div>
      )}

      {/* Los mandos y la línea de tiempo. */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 0, width: '100%', maxWidth: 600, justifySelf: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button type="button" aria-label="Anterior" disabled={!hay} onClick={reproductor.anterior} style={mando(hay)}>
            <SkipBack size={20} weight="fill" />
          </button>
          <button
            type="button"
            className="daw-press daw-sink"
            aria-label={reproductor.sonando ? 'Pausar' : 'Seguir'}
            disabled={!hay}
            onClick={() => {
              haptic(6);
              reproductor.alternar();
            }}
            style={{
              ...reset,
              width: 44,
              height: 44,
              borderRadius: 22,
              display: 'grid',
              placeItems: 'center',
              background: T.text,
              color: T.inverse,
              boxShadow: 'var(--bm-primario-sombra)',
              opacity: hay ? 1 : 0.35,
              cursor: hay ? 'pointer' : 'default',
            }}
          >
            {reproductor.sonando ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
          </button>
          <button type="button" aria-label="Siguiente" disabled={!hay || !reproductor.haySiguiente} onClick={reproductor.siguiente} style={mando(hay && !!reproductor.haySiguiente)}>
            <SkipForward size={20} weight="fill" />
          </button>
        </div>
        <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '44px minmax(0, 1fr) 44px', alignItems: 'center', gap: 8, fontSize: 12, color: T.faint, fontVariantNumeric: 'tabular-nums' }}>
          <span style={{ textAlign: 'right' }}>{hay ? duracionLegible(posicion) : '–:––'}</span>
          <input
            type="range"
            className="daw-slider bm-deslizador bm-progreso"
            min={0}
            max={Math.max(1, total)}
            step={1}
            value={posicion}
            disabled={!hay}
            onChange={(e) => reproductor.buscar(Number(e.target.value))}
            aria-label="Posición"
            style={{ ['--p' as string]: `${total ? (posicion / total) * 100 : 0}%` }}
          />
          <span>{hay ? duracionLegible(total) : '–:––'}</span>
        </div>
      </div>

      {/* El volumen (si el navegador deja tocarlo) y abrir el reproductor grande. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, minWidth: 0 }}>
        {reproductor.volumenControlable !== false && reproductor.ponerVolumen ? (
          <>
            <button
              type="button"
              aria-label={volumen === 0 ? 'Quitar el silencio' : 'Silenciar'}
              onClick={() => reproductor.ponerVolumen?.(volumen === 0 ? 1 : 0)}
              style={{ ...mando(true), color: T.dim }}
            >
              <IconoVolumen size={20} />
            </button>
            <input
              type="range"
              className="daw-slider bm-deslizador bm-volumen"
              min={0}
              max={1}
              step={0.01}
              value={volumen}
              onChange={(e) => reproductor.ponerVolumen?.(Number(e.target.value))}
              aria-label="Volumen"
              style={{ width: 'clamp(64px, 8vw, 120px)', flex: 'none', ['--p' as string]: `${volumen * 100}%` }}
            />
          </>
        ) : null}
        <button type="button" aria-label="Abrir el reproductor" title="Abrir el reproductor" disabled={!hay} onClick={onAbrir} style={{ ...mando(hay), color: T.dim, marginLeft: 6 }}>
          <ArrowsOutSimple size={20} />
        </button>
      </div>
    </div>
  );
}
