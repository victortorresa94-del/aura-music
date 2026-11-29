'use client';

/**
 * El raíl del escritorio, como la columna de la izquierda de Spotify: la marca,
 * los tres sitios (los mismos que la barra del móvil, con su objeto y su
 * nombre), «Tu biblioteca» con tus playlists y tus artistas a un clic, y tu
 * cuenta abajo. La lista tiene su propio scroll: el raíl no se mueve nunca.
 */

import { useMemo, useState, type ReactNode } from 'react';
import { almacen } from '@/lib/bolsillo/almacen';
import { cancionArrastrada, llevaCancion } from '@/lib/bolsillo/arrastrar';
import { meterEnPlaylist, ponerArtista } from '@/lib/bolsillo/organizar';
import { Plus, UserCircle } from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import type { Destino, Pestana } from '@/lib/bolsillo/tipos';
import { useBolsillo } from '../contexto';
import { Portada } from '../kit';
import { MarcaAuraMusic, Objeto, type NombreObjeto } from '../marca';

const reset = {
  appearance: 'none' as const,
  border: 'none',
  background: 'none',
  padding: 0,
  margin: 0,
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left' as const,
  cursor: 'pointer',
};

function textoSaldo(saldo: number): string {
  if (saldo < 0) return 'Saldo en negativo';
  return saldo === 1 ? '1 crédito' : `${saldo.toLocaleString('es-ES')} créditos`;
}

export function RailEscritorio({
  pestanas,
  pestana,
  encima,
  onPestana,
}: {
  pestanas: readonly { id: Pestana; texto: string; objeto: NombreObjeto }[];
  pestana: Pestana;
  /** Lo que está abierto encima (una playlist, un artista…), para marcarlo en la lista. */
  encima: Destino | undefined;
  onPestana: (p: Pestana) => void;
}) {
  const { biblioteca, cuenta, nav } = useBolsillo();
  const playlists = useMemo(() => [...biblioteca.playlists].sort((a, b) => b.actualizadaEn - a.actualizadaEn), [biblioteca.playlists]);
  const artistas = useMemo(() => [...biblioteca.artistas].sort((a, b) => b.actualizadoEn - a.actualizadoEn), [biblioteca.artistas]);
  const nada = !biblioteca.cargando && playlists.length === 0 && artistas.length === 0;
  const usuario = cuenta.usuario;
  const lineaCuenta = usuario
    ? cuenta.sinCobro
      ? 'Sin límite'
      : cuenta.saldo !== null
        ? textoSaldo(cuenta.saldo)
        : (usuario.correo ?? 'Tu cuenta de aura')
    : cuenta.hayNube
      ? 'Entra con tu cuenta de aura'
      : 'Se guarda en este dispositivo';

  return (
    <nav
      aria-label="aura Music"
      className="bm-panel"
      style={{ minHeight: 0, display: 'flex', flexDirection: 'column', borderRadius: 24, overflow: 'hidden' }}
    >
      <div style={{ padding: '22px 22px 14px' }}>
        <MarcaAuraMusic alto={22} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '4px 10px 0' }}>
        {pestanas.map((p) => {
          const activa = pestana === p.id && !encima;
          return (
            <button
              key={p.id}
              type="button"
              className="daw-press bm-fila-rail"
              aria-current={activa ? 'page' : undefined}
              onClick={() => {
                haptic(6);
                onPestana(p.id);
              }}
              style={{
                ...reset,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                minHeight: 48,
                padding: '6px 12px 6px 8px',
                borderRadius: 16,
                background: activa ? 'var(--bm-activo)' : 'transparent',
                boxShadow: activa ? 'var(--bm-activo-sombra)' : 'none',
                color: activa ? T.text : T.dim,
                fontSize: 15.5,
                fontWeight: activa ? 650 : 520,
                letterSpacing: '-0.01em',
              }}
            >
              <Objeto nombre={p.objeto} tam={32} style={{ opacity: activa ? 1 : 0.78, filter: activa ? 'var(--bm-sombra-objeto)' : 'grayscale(0.35)' }} />
              {p.texto}
            </button>
          );
        })}
      </div>

      <div aria-hidden style={{ height: 1, background: 'var(--bm-borde)', margin: '14px 20px 10px' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px 6px 22px' }}>
        <h2 style={{ fontSize: 13.5, fontWeight: 650, color: T.dim, letterSpacing: '0.01em' }}>Tu biblioteca</h2>
        <button
          type="button"
          className="daw-press bm-fila-rail"
          aria-label="Nueva playlist"
          title="Nueva playlist"
          onClick={() => nav.ir({ tipo: 'nueva-playlist' })}
          style={{ ...reset, width: 34, height: 34, borderRadius: 17, display: 'grid', placeItems: 'center', color: T.dim }}
        >
          <Plus size={18} weight="bold" />
        </button>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: '0 10px 10px' }}>
        {nada ? (
          <p style={{ padding: '8px 12px', fontSize: 14, lineHeight: 1.45, color: T.faint }}>
            Tus playlists y tus artistas salen aquí, a un clic.
          </p>
        ) : null}
        {playlists.map((p) => {
          const abierta = encima?.tipo === 'playlist' && encima.id === p.id;
          return (
            <FilaDelRail
              key={p.id}
              abierta={abierta}
              onClick={() => (abierta ? undefined : nav.ir({ tipo: 'playlist', id: p.id }))}
              portada={<Portada portada={p.portada} tam={44} radio={8} />}
              titulo={p.nombre}
              linea={`Playlist · ${p.cancionIds.length === 1 ? '1 canción' : `${p.cancionIds.length} canciones`}`}
              alSoltar={async (id) => {
                await meterEnPlaylist(almacen(), id, p.id);
                return 'Añadida';
              }}
            />
          );
        })}
        {artistas.map((a) => {
          const abierta = encima?.tipo === 'artista' && encima.id === a.id;
          return (
            <FilaDelRail
              key={a.id}
              abierta={abierta}
              onClick={() => (abierta ? undefined : nav.ir({ tipo: 'artista', id: a.id }))}
              portada={<Portada portada={a.portada} tam={44} radio={22} />}
              titulo={a.nombre}
              linea="Artista"
              alSoltar={async (id) => {
                await ponerArtista(almacen(), id, a.id);
                return `Ahora es de ${a.nombre}`;
              }}
            />
          );
        })}
      </div>

      <div style={{ borderTop: '1px solid var(--bm-borde)', padding: 10 }}>
        <button
          type="button"
          className="daw-press bm-fila-rail"
          aria-current={encima?.tipo === 'cuenta' ? 'page' : undefined}
          onClick={() => (encima?.tipo === 'cuenta' ? undefined : nav.ir({ tipo: 'cuenta' }))}
          style={{
            ...reset,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 8,
            borderRadius: 16,
            color: T.text,
            background: encima?.tipo === 'cuenta' ? 'var(--bm-activo)' : 'transparent',
            boxShadow: encima?.tipo === 'cuenta' ? 'var(--bm-activo-sombra)' : 'none',
          }}
        >
          {usuario?.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={usuario.foto} alt="" width={36} height={36} style={{ width: 36, height: 36, borderRadius: 18, flex: 'none' }} />
          ) : (
            <UserCircle size={36} color={T.dim} style={{ flex: 'none' }} />
          )}
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 14.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {usuario?.nombre ?? 'Tu cuenta'}
            </span>
            <span style={{ display: 'block', fontSize: 12.5, color: T.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lineaCuenta}</span>
          </span>
        </button>
      </div>
    </nav>
  );
}

function FilaDelRail({
  abierta,
  onClick,
  portada,
  titulo,
  linea,
  alSoltar,
}: {
  abierta: boolean;
  onClick: () => void;
  portada: ReactNode;
  titulo: string;
  linea: string;
  /** Se suelta encima una canción arrastrada: qué hacer con ella y qué decir. */
  alSoltar?: (cancionId: string) => Promise<string>;
}) {
  const [encima, setEncima] = useState(false);
  const [dicho, setDicho] = useState<string | null>(null);
  return (
    <button
      type="button"
      className="daw-press bm-fila-rail"
      aria-current={abierta ? 'page' : undefined}
      onClick={onClick}
      {...(alSoltar
        ? {
            onDragOver: (e: React.DragEvent) => {
              if (!llevaCancion(e)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              if (!encima) setEncima(true);
            },
            onDragLeave: () => setEncima(false),
            onDrop: (e: React.DragEvent) => {
              setEncima(false);
              const id = cancionArrastrada(e);
              if (!id) return;
              e.preventDefault();
              haptic();
              void alSoltar(id)
                .then((t) => setDicho(t))
                .catch(() => setDicho('No se ha podido'))
                .finally(() => setTimeout(() => setDicho(null), 2200));
            },
          }
        : {})}
      style={{
        ...reset,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '6px 8px',
        borderRadius: 14,
        color: T.text,
        background: abierta || encima ? 'var(--bm-activo)' : 'transparent',
        boxShadow: abierta || encima ? 'var(--bm-activo-sombra)' : 'none',
        outline: encima ? `2px solid ${T.text}` : 'none',
        outlineOffset: -2,
      }}
    >
      {portada}
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 14.5, fontWeight: abierta ? 650 : 550, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titulo}</span>
        <span aria-live="polite" style={{ display: 'block', marginTop: 1, fontSize: 12.5, color: dicho ? T.text : T.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {dicho ?? (encima ? 'Suéltala aquí' : linea)}
        </span>
      </span>
    </button>
  );
}
