'use client';

/**
 * Lo básico de una canción que faltaba (29-nov-2026): cambiarle el nombre y
 * moverla. Meterla y sacarla de tus playlists, ponerla en un artista o quitarla
 * de él, o hacer una playlist nueva con ella. En el móvil es la forma de mover;
 * en el PC también se puede arrastrar a «Tu biblioteca».
 */

import { useState } from 'react';
import { PencilSimple, Plus, UserCircle, X } from '@phosphor-icons/react';
import { AvatarAura } from './marca';
import { tituloConAura } from '@/lib/bolsillo/crear/tituloConAura';
import { letraDe } from '@/lib/bolsillo/motor/auraStudio';
import { T } from '@/components/daw/theme';
import { almacen } from '@/lib/bolsillo/almacen';
import { playlistsDe, ponerArtista } from '@/lib/bolsillo/organizar';
import type { Cancion } from '@/lib/bolsillo/tipos';
import { useBolsillo } from './contexto';
import { ListaDePlaylists } from './AnadirAPlaylist';
import { BotonPrincipal, Chip, Seccion } from './kit';

const campo = { flex: 1, minWidth: 0, width: '100%', border: 'none', outline: 'none', background: T.fill, borderRadius: 14, padding: '10px 12px', fontSize: 16, color: T.text, fontFamily: 'inherit' };

export function OrdenarCancion({ cancion }: { cancion: Cancion }) {
  const { biblioteca, nav } = useBolsillo();
  const [abierto, setAbierto] = useState<null | 'nombre' | 'playlists' | 'artista'>(null);
  const [nombre, setNombre] = useState(cancion.titulo);
  const [hecho, setHecho] = useState<string | null>(null);
  const [pensandoTitulo, setPensandoTitulo] = useState(false);
  const version = biblioteca.versionQueSuena(cancion);
  // aura propone el título leyendo la letra de la versión que suena; el cambio lo guardas tú.
  const proponerTitulo = async () => {
    if (!version) return;
    setPensandoTitulo(true);
    const t = await tituloConAura(version.receta, letraDe(version.letra), cancion.titulo);
    setPensandoTitulo(false);
    if (t) setNombre(t);
    else decir('aura no ha podido proponer otro ahora. Prueba en un momento.');
  };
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
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} aria-label="Nombre de la canción" maxLength={80} autoFocus style={campo} />
          <BotonPrincipal full={false} disabled={!nombre.trim()} onClick={() => void renombrar()}>Guardar</BotonPrincipal>
        </form>
      ) : null}
      {abierto === 'nombre' && version ? (
        <div>
          <Chip disabled={pensandoTitulo} onClick={() => void proponerTitulo()}>
            <AvatarAura tam={20} /> {pensandoTitulo ? 'aura está leyendo la letra…' : letraDe(version.letra) ? 'Que lo elija aura según la letra' : 'Que lo elija aura'}
          </Chip>
        </div>
      ) : null}

      {abierto === 'playlists' ? <ListaDePlaylists cancionId={cancion.id} tituloDeLaCancion={cancion.titulo} alHacer={decir} /> : null}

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
