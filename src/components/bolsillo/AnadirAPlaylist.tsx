'use client';

/**
 * «Añadir a una playlist», donde se busca (29-nov-2026: «no encuentro la forma de
 * añadir canciones a una playlist»): un «+» junto a lo que suena y junto a «Tocar»
 * en cada canción, como en Spotify. Abre una hoja con tus playlists: tocar una mete
 * o saca la canción, y abajo se hace una nueva con ella.
 *
 * La hoja va en un portal al `<body>` (un `transform` de un padre la encerraría y
 * la barra le pintaría encima) y se cierra con Escape o tocando fuera.
 */

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Plus, X } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { almacen } from '@/lib/bolsillo/almacen';
import { meterEnPlaylist, nuevaPlaylistCon, sacarDePlaylist } from '@/lib/bolsillo/organizar';
import { useBolsillo } from './contexto';
import { BotonSecundario } from './kit';

const campo = { flex: 1, minWidth: 0, border: 'none', outline: 'none', background: T.fill, borderRadius: 14, padding: '10px 12px', fontSize: 16, color: T.text, fontFamily: 'inherit' };

/** Tus playlists con la canción dentro o fuera, y una nueva con ella. */
export function ListaDePlaylists({ cancionId, tituloDeLaCancion, alHacer }: { cancionId: string; tituloDeLaCancion: string; alHacer?: (texto: string) => void }) {
  const { biblioteca, nav } = useBolsillo();
  const [nueva, setNueva] = useState('');
  const crear = async () => {
    const id = await nuevaPlaylistCon(almacen(), cancionId, nueva || tituloDeLaCancion);
    setNueva('');
    if (id) nav.ir({ tipo: 'playlist', id });
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {biblioteca.playlists.map((p) => {
        const dentro = p.cancionIds.includes(cancionId);
        return (
          <button
            key={p.id}
            type="button"
            className="daw-press"
            aria-pressed={dentro}
            onClick={async () => {
              if (dentro) await sacarDePlaylist(almacen(), cancionId, p.id);
              else await meterEnPlaylist(almacen(), cancionId, p.id);
              alHacer?.(dentro ? `Fuera de «${p.nombre}»` : `Dentro de «${p.nombre}»`);
            }}
            style={{ appearance: 'none', border: 'none', background: T.fill, borderRadius: 14, minHeight: 48, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: T.text, cursor: 'pointer', textAlign: 'left' }}
          >
            <span aria-hidden style={{ width: 24, height: 24, borderRadius: 12, display: 'grid', placeItems: 'center', background: dentro ? T.text : 'transparent', border: dentro ? 'none' : `1.5px solid ${T.faint}`, color: T.inverse, flex: 'none' }}>
              {dentro ? <Check size={14} weight="bold" /> : null}
            </span>
            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nombre}</span>
          </button>
        );
      })}
      {!biblioteca.playlists.length ? <p style={{ fontSize: 14, color: T.dim }}>Aún no tienes playlists. Haz la primera con esta canción:</p> : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void crear();
        }}
        style={{ display: 'flex', gap: 8 }}
      >
        <input value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Una playlist nueva con esta" aria-label="Nombre de la playlist nueva" style={campo} />
        <BotonSecundario onClick={() => void crear()}>Crear</BotonSecundario>
      </form>
    </div>
  );
}

/** La hoja «Añadir a una playlist» para una canción. */
export function HojaAnadirAPlaylist({ cancionId, titulo, onCerrar }: { cancionId: string; titulo: string; onCerrar: () => void }) {
  const [hecho, setHecho] = useState<string | null>(null);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Añadir «${titulo}» a una playlist`}
      onClick={onCerrar}
      style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(0,0,0,0.28)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
    >
      <div
        className="bm-papel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(520px, 100%)',
          maxHeight: '80dvh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '24px 24px 0 0',
          padding: '18px 16px calc(18px + env(safe-area-inset-bottom))',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Plus size={20} color={T.dim} />
          <p style={{ flex: 1, minWidth: 0, fontSize: 17, fontWeight: 650, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Añadir «{titulo}»</p>
          <button type="button" aria-label="Cerrar" onClick={onCerrar} className="daw-press" style={{ appearance: 'none', border: 'none', background: T.fill, width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.text }}>
            <X size={18} />
          </button>
        </div>
        <ListaDePlaylists cancionId={cancionId} tituloDeLaCancion={titulo} alHacer={setHecho} />
        {hecho ? (
          <p role="status" style={{ fontSize: 14, fontWeight: 550, color: T.text }}>
            {hecho}
          </p>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

/** El «+» redondo que abre la hoja (junto a lo que suena y junto a «Tocar»). */
export function BotonAnadirAPlaylist({ cancionId, titulo, tam = 40 }: { cancionId: string; titulo: string; tam?: number }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button
        type="button"
        className="daw-press"
        aria-label="Añadir a una playlist"
        title="Añadir a una playlist"
        onClick={(e) => {
          e.stopPropagation();
          setAbierta(true);
        }}
        style={{ appearance: 'none', border: `1.5px solid ${T.faint}`, background: 'transparent', width: tam, height: tam, borderRadius: tam / 2, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.text, flex: 'none' }}
      >
        <Plus size={Math.round(tam * 0.45)} weight="bold" />
      </button>
      {abierta ? <HojaAnadirAPlaylist cancionId={cancionId} titulo={titulo} onCerrar={() => setAbierta(false)} /> : null}
    </>
  );
}
