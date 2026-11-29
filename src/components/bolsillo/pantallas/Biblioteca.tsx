'use client';

/**
 * Biblioteca: Canciones · Playlists · Artistas · Paisajes. Solo lo que te has quedado.
 * En el móvil, listas; en el PC, rejilla de portadas como la de Spotify.
 */

import { useMemo, useState } from 'react';
import { DotsThree, Play, Plus } from '@phosphor-icons/react';
import { colaDelArtista } from '@/lib/bolsillo/organizar';
import { T } from '@/components/daw/theme';
import { guardadasRecientes } from '@/lib/bolsillo/biblioteca';
import { useBolsillo } from '../contexto';
import { BotonSecundario, BotonSobrePortada, Cabecera, Fila, TarjetaPortada, Vacio, duracionLegible } from '../kit';
import { Objeto, type NombreObjeto } from '../marca';

type Vista = 'canciones' | 'playlists' | 'artistas' | 'paisajes';

const VISTAS: { id: Vista; texto: string; objeto: NombreObjeto }[] = [
  { id: 'canciones', texto: 'Canciones', objeto: 'microfono' },
  { id: 'playlists', texto: 'Playlists', objeto: 'casete' },
  { id: 'artistas', texto: 'Artistas', objeto: 'artista' },
  { id: 'paisajes', texto: 'Paisajes', objeto: 'paisaje' },
];

const REJILLA_PC = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))', gap: '6px 10px', margin: '0 -10px' } as const;

/** La primera tarjeta de la rejilla del PC: hacer una nueva (playlist o artista), con el mismo tamaño que las demás. */
function TarjetaNueva({ texto, linea, redonda, onClick }: { texto: string; linea: string; redonda?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="daw-press daw-hover"
      onClick={onClick}
      style={{ appearance: 'none', border: 'none', background: 'none', padding: 10, borderRadius: 18, display: 'flex', flexDirection: 'column', gap: 10, textAlign: redonda ? 'center' : 'left', cursor: 'pointer', color: T.text, minWidth: 0 }}
    >
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          width: '100%',
          aspectRatio: '1',
          borderRadius: redonda ? '50%' : 12,
          background: 'var(--bm-papel)',
          boxShadow: 'var(--bm-e1), var(--bm-rim), inset 0 0 0 1.5px var(--bm-borde)',
        }}
      >
        <span style={{ width: 56, height: 56, borderRadius: 28, display: 'grid', placeItems: 'center', background: T.text, color: T.inverse, boxShadow: 'var(--bm-primario-sombra)' }}>
          <Plus size={24} weight="bold" />
        </span>
      </span>
      <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }}>{texto}</span>
        <span style={{ fontSize: 13, color: T.faint }}>{linea}</span>
      </span>
    </button>
  );
}

export function PantallaBiblioteca() {
  const { biblioteca, reproductor, nav, esPC } = useBolsillo();
  const [vista, setVista] = useState<Vista>('canciones');
  const guardadas = useMemo(() => guardadasRecientes(biblioteca.canciones), [biblioteca.canciones]);
  const canciones = guardadas.filter((c) => c.tipo === 'cancion');
  const paisajes = guardadas.filter((c) => c.tipo === 'paisaje');
  const lista = vista === 'canciones' ? canciones : paisajes;
  const playlists = useMemo(() => [...biblioteca.playlists].sort((a, b) => b.actualizadaEn - a.actualizadaEn), [biblioteca.playlists]);

  const linea = (id: string) => {
    const c = biblioteca.cancion(id);
    if (!c) return '';
    const v = biblioteca.versionQueSuena(c);
    const artista = c.artistaId ? biblioteca.artistas.find((a) => a.id === c.artistaId)?.nombre : null;
    return [artista, c.tipo === 'paisaje' && v ? duracionLegible(v.receta.duracionSeg) : null, v?.receta.estilo, c.origen === 'aura-studio' ? 'de aura Studio' : null]
      .filter(Boolean)
      .join(' · ');
  };

  const masBoton = (id: string) => (
    <button type="button" aria-label="Abrir" onClick={() => nav.ir({ tipo: 'cancion', id })} style={{ appearance: 'none', border: 'none', background: 'none', width: 44, height: 44, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.dim }}>
      <DotsThree size={24} weight="bold" />
    </button>
  );

  const cuenta = (id: Vista) => (id === 'canciones' ? canciones.length : id === 'paisajes' ? paisajes.length : id === 'playlists' ? biblioteca.playlists.length : biblioteca.artistas.length);

  const vacioDeLista = (
    <Vacio
      texto={vista === 'paisajes' ? 'Un paisaje es música larga para un fin: dormir, concentrarte, bajar el ritmo. aura la hace y el móvil la alarga sin cortes.' : 'Lo que te quedas sale aquí. Haz una en Crear.'}
      accion={<BotonSecundario onClick={() => (vista === 'paisajes' ? nav.ir({ tipo: 'paisaje' }) : nav.pestana('crear'))}>{vista === 'paisajes' ? 'Hacer un paisaje' : 'Crear'}</BotonSecundario>}
    />
  );

  return (
    <>
      <Cabecera titulo="Biblioteca" />
      {esPC ? (
        // En el PC, las cuatro vistas son pastillas en una fila: objeto, nombre y cuántas.
        <div role="tablist" aria-label="Qué ver" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {VISTAS.map((v) => {
            const elegida = vista === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={elegida}
                className="bm-papel bm-toque"
                onClick={() => setVista(v.id)}
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: 999,
                  padding: '6px 18px 6px 8px',
                  minHeight: 52,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  color: elegida ? T.text : T.dim,
                  boxShadow: elegida ? 'var(--bm-e2), var(--bm-rim), inset 0 0 0 1.5px var(--bm-acento)' : undefined,
                }}
              >
                <Objeto nombre={v.objeto} tam={36} style={elegida ? undefined : { opacity: 0.8 }} />
                <span style={{ fontSize: 15, fontWeight: elegida ? 650 : 520 }}>{v.texto}</span>
                <span style={{ fontSize: 13, color: T.faint, fontVariantNumeric: 'tabular-nums' }}>{cuenta(v.id)}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div role="tablist" aria-label="Qué ver" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {VISTAS.map((v) => {
            const elegida = vista === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={elegida}
                className="bm-papel bm-toque"
                onClick={() => setVista(v.id)}
                style={{
                  appearance: 'none',
                  border: 'none',
                  borderRadius: 20,
                  padding: '10px 4px 9px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  color: elegida ? T.text : T.dim,
                  boxShadow: elegida ? 'var(--bm-e2), var(--bm-rim), inset 0 0 0 1.5px var(--bm-acento)' : undefined,
                }}
              >
                <Objeto nombre={v.objeto} tam={40} style={elegida ? undefined : { opacity: 0.8 }} />
                <span style={{ fontSize: 12.5, fontWeight: elegida ? 650 : 520, whiteSpace: 'nowrap' }}>{v.texto}</span>
                <span style={{ fontSize: 11.5, color: T.faint, fontVariantNumeric: 'tabular-nums' }}>{cuenta(v.id)}</span>
              </button>
            );
          })}
        </div>
      )}

      {esPC ? (
        <div style={{ marginTop: 22 }}>
          {vista === 'playlists' ? (
            <div style={REJILLA_PC}>
              <TarjetaNueva texto="Nueva playlist" linea="Con tus canciones o nuevas" onClick={() => nav.ir({ tipo: 'nueva-playlist' })} />
              {playlists.map((p) => (
                <TarjetaPortada
                  key={p.id}
                  portada={p.portada}
                  titulo={p.nombre}
                  linea={`${p.cancionIds.length === 1 ? '1 canción' : `${p.cancionIds.length} canciones`}${p.viva ? ' · se renueva sola' : ''}`}
                  onClick={() => nav.ir({ tipo: 'playlist', id: p.id })}
                />
              ))}
            </div>
          ) : vista === 'artistas' ? (
            <div style={REJILLA_PC}>
              <TarjetaNueva texto="Nuevo artista" linea="Una banda que es tuya" redonda onClick={() => nav.ir({ tipo: 'nuevo-artista' })} />
              {biblioteca.artistas.map((a) => (
                <TarjetaPortada key={a.id} portada={a.portada} titulo={a.nombre} linea={a.adn.estilo} redonda onClick={() => nav.ir({ tipo: 'artista', id: a.id })} accion={(() => {
                        const cola = colaDelArtista(a.id, biblioteca.canciones, (c) => !!biblioteca.versionQueSuena(c));
                        return cola.length ? (
                          <BotonSobrePortada etiqueta={`Tocar ${a.nombre}`} onClick={() => void reproductor.tocar(cola[0], { cola })}>
                            <Play size={18} weight="fill" />
                          </BotonSobrePortada>
                        ) : undefined;
                      })()} />
              ))}
            </div>
          ) : lista.length === 0 ? (
            <div style={{ maxWidth: 560 }}>{vacioDeLista}</div>
          ) : (
            <div style={REJILLA_PC}>
              {lista.map((c) => (
                <TarjetaPortada
                  key={c.id}
                  cancionId={c.id}
                  portada={c.portada}
                  titulo={c.titulo}
                  linea={linea(c.id) || (c.tipo === 'paisaje' ? 'Paisaje' : 'Canción')}
                  activa={reproductor.actual?.cancion.id === c.id}
                  onClick={() => void reproductor.tocar(c.id, { cola: lista.map((x) => x.id) })}
                  onDoubleClick={() => nav.ir({ tipo: 'cancion', id: c.id })}
                  accion={
                    <BotonSobrePortada etiqueta="Ver versiones" onClick={() => nav.ir({ tipo: 'cancion', id: c.id })}>
                      <DotsThree size={20} weight="bold" />
                    </BotonSobrePortada>
                  }
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {vista === 'playlists' ? (
            <>
              <BotonSecundario full onClick={() => nav.ir({ tipo: 'nueva-playlist' })}>
                <Plus size={18} /> Nueva playlist
              </BotonSecundario>
              {biblioteca.playlists.length === 0 ? (
                <Vacio texto="Aún no tienes playlists. Haz una con tus canciones, pídele una nueva a aura o combina dos." />
              ) : (
                playlists.map((p) => <Fila key={p.id} portada={p.portada} titulo={p.nombre} linea={`${p.cancionIds.length} canciones${p.viva ? ' · se renueva sola' : ''}`} onClick={() => nav.ir({ tipo: 'playlist', id: p.id })} />)
              )}
            </>
          ) : vista === 'artistas' ? (
            <>
              <BotonSecundario full onClick={() => nav.ir({ tipo: 'nuevo-artista' })}>
                <Plus size={18} /> Nuevo artista
              </BotonSecundario>
              {biblioteca.artistas.length === 0 ? (
                <Vacio texto="Un artista es una banda inventada que siempre suena a sí misma. Es tuyo." />
              ) : (
                biblioteca.artistas.map((a) => <Fila key={a.id} portada={a.portada} titulo={a.nombre} linea={a.adn.estilo} onClick={() => nav.ir({ tipo: 'artista', id: a.id })} />)
              )}
            </>
          ) : lista.length === 0 ? (
            vacioDeLista
          ) : (
            lista.map((c) => (
              <Fila
                key={c.id}
                cancionId={c.id}
                portada={c.portada}
                titulo={c.titulo}
                linea={linea(c.id)}
                activa={reproductor.actual?.cancion.id === c.id}
                onClick={() => void reproductor.tocar(c.id, { cola: lista.map((x) => x.id) })}
                derecha={masBoton(c.id)}
              />
            ))
          )}
        </div>
      )}
    </>
  );
}
