'use client';

/**
 * Una ocasión de Crear como una portada de playlist de Spotify: la foto llena
 * la tarjeta y el nombre va debajo (Inicio) o encima de la foto con un velo
 * (la primera pantalla de Crear). Sin foto todavía, su objeto 3D sobre el
 * plato: el mismo cuadrado, para que la rejilla no cojee.
 */

import { T, haptic } from '@/components/daw/theme';
import type { Ocasion } from '@/lib/bolsillo/crear/conversacion';
import { Objeto, fotoDeOcasion, objetoDeOcasion } from './marca';

/** Qué sale de una ocasión, en dos palabras. */
export function lineaDeOcasion(o: Ocasion): string {
  return o.quiere === 'playlist' ? 'Playlist' : o.quiere === 'paisaje' ? 'Larga, en bucle' : 'Una canción';
}

/** La foto cuadrada de una ocasión o, si aún no tiene, su objeto 3D sobre el plato. */
export function FotoDeOcasion({ id, radio = 14, huecoAbajo = false }: { id: string; radio?: number; huecoAbajo?: boolean }) {
  const foto = fotoDeOcasion(id);
  if (foto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={foto}
        alt=""
        width={720}
        height={720}
        loading="lazy"
        decoding="async"
        draggable={false}
        style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1', objectFit: 'cover', borderRadius: radio, userSelect: 'none' }}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        aspectRatio: '1',
        borderRadius: radio,
        background: 'var(--bm-plato)',
        boxShadow: 'var(--bm-rim)',
        overflow: 'hidden',
        // Con el nombre escrito encima, el objeto sube para no quedar debajo del texto.
        paddingBottom: huecoAbajo ? '22%' : 0,
      }}
    >
      <Objeto nombre={objetoDeOcasion(id)} tam={96} style={{ width: huecoAbajo ? '52%' : '58%', height: huecoAbajo ? '52%' : '58%' }} />
    </span>
  );
}

const reset = {
  appearance: 'none' as const,
  border: 'none',
  background: 'none',
  padding: 0,
  margin: 0,
  font: 'inherit',
  color: T.text,
  textAlign: 'left' as const,
  cursor: 'pointer',
};

/**
 * La tarjeta de una ocasión.
 * - `debajo`: foto y, debajo, el nombre y qué sale (las filas del Inicio).
 * - `encima`: el nombre sobre la foto, en blanco sobre un velo (la rejilla de Crear).
 */
export function TarjetaOcasion({
  ocasion,
  forma,
  onClick,
  tamTitulo = 15,
}: {
  ocasion: Ocasion;
  forma: 'debajo' | 'encima';
  onClick: () => void;
  tamTitulo?: number;
}) {
  const conFoto = fotoDeOcasion(ocasion.id) !== null;
  const tocar = () => {
    haptic(6);
    onClick();
  };

  if (forma === 'debajo') {
    return (
      <button type="button" className="daw-press bm-foto" onClick={tocar} style={{ ...reset, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, alignItems: 'stretch' }}>
        <span style={{ display: 'block', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--bm-foto-sombra)', lineHeight: 0 }}>
          <FotoDeOcasion id={ocasion.id} radio={14} />
        </span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: tamTitulo, fontWeight: 600, lineHeight: 1.25, letterSpacing: '-0.01em' }}>{ocasion.etiqueta}</span>
          <span style={{ display: 'block', marginTop: 2, fontSize: 13, color: T.faint }}>{lineaDeOcasion(ocasion)}</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className="bm-toque bm-foto"
      onClick={tocar}
      style={{
        ...reset,
        position: 'relative',
        display: 'block',
        width: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: conFoto ? 'var(--bm-foto-sombra)' : 'var(--bm-e1), var(--bm-rim)',
        lineHeight: 0,
        // Safari recorta mal un hijo transformado dentro de un `overflow: hidden` con radio sin esto.
        isolation: 'isolate',
      }}
    >
      <FotoDeOcasion id={ocasion.id} radio={0} huecoAbajo />
      {conFoto ? <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'var(--bm-foto-velo)' }} /> : null}
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '0 14px 13px',
          lineHeight: 1.25,
          color: conFoto ? 'var(--bm-sobre-foto)' : T.text,
          textShadow: conFoto ? 'var(--bm-sombra-texto)' : 'none',
        }}
      >
        <span style={{ display: 'block', fontSize: tamTitulo, fontWeight: 650, letterSpacing: '-0.01em' }}>{ocasion.etiqueta}</span>
        <span style={{ display: 'block', marginTop: 3, fontSize: 13, fontWeight: 500, color: conFoto ? 'var(--bm-sobre-foto-suave)' : T.faint }}>
          {lineaDeOcasion(ocasion)}
        </span>
      </span>
    </button>
  );
}
