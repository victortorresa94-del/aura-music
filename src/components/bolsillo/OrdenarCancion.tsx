'use client';

/**
 * Lo básico de una canción que faltaba (29-nov-2026): cambiarle el nombre y
 * moverla. Meterla y sacarla de tus playlists, ponerla en un artista o quitarla
 * de él, o hacer una playlist nueva con ella. En el móvil es la forma de mover;
 * en el PC también se puede arrastrar a «Tu biblioteca».
 */

import { useState } from 'react';
import { Check, PencilSimple, Plus, UserCircle, X } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { almacen } from '@/lib/bolsillo/almacen';
import { meterEnPlaylist, nuevaPlaylistCon, playlistsDe, ponerArtista, sacarDePlaylist } from '@/lib/bolsillo/organizar';
import type { Cancion } from '@/lib/bolsillo/tipos';
import { useBolsillo } from './contexto';
import { BotonPrincipal, BotonSecundario, Chip, Seccion } from './kit';

const campo = { width: '100%', border: 'none', outline: 'none', background: T.fill, borderRadius: 14, padding: '10px 12px', fontSize: 16, color: T.text, fontFamily: 'inherit' };

export function OrdenarCancion({ cancion }: { cancion: Cancion }) {
  const { biblioteca, nav } = useBolsillo();
  const [abierto, setAbierto] = useState<null | 'nombre' | 'playlists' | 'artista'>(null);
  const [nombre, setNombre] = useState(cancion.titulo);
  const [nuevaLista, setNuevaLista] = useState('');
  const [hecho, setHecho] = useState<string | null>(null);
  const suyas = playlistsDe(cancion.id, biblioteca.playlists);
  const artista = cancion.artistaId ? biblioteca.artistas.find((a) => a.id === cancion.artistaId) : undefined;
  const decir = (t: string) => {
    setHecho(t);
    setTimeout(() => setHecho(null), 2500);
  };
  const a = () => almacen();
  // Los botones del kit son `type="button"`: Enter envía el formulario y el clic llama a lo mismo.
  const renombrar = async () => {
    const t = nombre.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!t) return;
    const actual = await a().canciones.leer(cancion.id);
    if (actual) await a().canciones.poner({ ...actual, titulo: t, actualizadaEn: Date.now() });
    setAbierto(null);
    decir('Nombre cambiado');
  };
  const crearLista = async () => {
    const id = await nuevaPlaylistCon(a(), cancion.id, nuevaLista || cancion.titulo);
    setNuevaLista('');
    if (id) nav.ir({ tipo: 'playlist', id });
  };

  return (
    <Seccion titulo="Ordenar">
      <p style={{ fontSize: 14, color: T.dim, lineHeight: 1.45 }}>
        {suyas.length ? `En ${suyas.map((p) => `«${p.nombre}»`).join(', ')}.` : 'No está en ninguna playlist.'}
        {artista ? ` De ${artista.nombre}.` : ''}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Chip elegido={abierto === 'nombre'} onClick={() => { setNombre(cancion.titulo); setAbierto(abierto === 'nombre' ? null : 'nombre'); }}>
          <PencilSimple size={16} /> Cambiar el nombre
        </Chip>
        <Chip elegido={abierto === 'playlists'} onClick={() => setAbierto(abierto === 'playlists' ? null : 'playlists')}>
          <Plus size={16} /> Playlists
        </Chip>
        <Chip elegido={abierto === 'artista'} onClick={() => setAbierto(abierto === 'artista' ? null : 'artista')}>
          <UserCircle size={16} /> {artista ? 'Cambiar de artista' : 'Ponerla en un artista'}
        </Chip>
      </div>

      {abierto === 'nombre' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void renombrar();
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} aria-label="Nombre de la canción" maxLength={80} autoFocus style={campo} />
          <BotonPrincipal disabled={!nombre.trim()} onClick={() => void renombrar()}>Guardar</BotonPrincipal>
        </form>
      ) : null}

      {abierto === 'playlists' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {biblioteca.playlists.map((p) => {
            const dentro = p.cancionIds.includes(cancion.id);
            return (
              <button
                key={p.id}
                type="button"
                className="daw-press"
                aria-pressed={dentro}
                onClick={async () => {
                  if (dentro) await sacarDePlaylist(a(), cancion.id, p.id);
                  else await meterEnPlaylist(a(), cancion.id, p.id);
                  decir(dentro ? `Fuera de «${p.nombre}»` : `Dentro de «${p.nombre}»`);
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
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void crearLista();
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input value={nuevaLista} onChange={(e) => setNuevaLista(e.target.value)} placeholder="Una playlist nueva con esta" aria-label="Nombre de la playlist nueva" style={campo} />
            <BotonSecundario onClick={() => void crearLista()}>Crear</BotonSecundario>
          </form>
        </div>
      ) : null}

      {abierto === 'artista' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {biblioteca.artistas.map((ar) => (
            <Chip
              key={ar.id}
              elegido={ar.id === cancion.artistaId}
              onClick={async () => {
                if (ar.id === cancion.artistaId) return;
                await ponerArtista(a(), cancion.id, ar.id);
                setAbierto(null);
                decir(`Ahora es de ${ar.nombre}`);
              }}
            >
              {ar.nombre}
            </Chip>
          ))}
          {artista ? (
            <Chip
              onClick={async () => {
                await ponerArtista(a(), cancion.id, null);
                setAbierto(null);
                decir(`Ya no es de ${artista.nombre}`);
              }}
            >
              <X size={16} /> Quitarla de {artista.nombre}
            </Chip>
          ) : null}
          <Chip onClick={() => nav.ir({ tipo: 'nuevo-artista', cancionId: cancion.id })}>
            <Plus size={16} /> Un artista nuevo con este tema
          </Chip>
        </div>
      ) : null}

      {hecho ? (
        <p role="status" style={{ fontSize: 14, color: T.text, fontWeight: 550 }}>
          {hecho}
        </p>
      ) : null}
    </Seccion>
  );
}
