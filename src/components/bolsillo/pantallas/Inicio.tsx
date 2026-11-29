'use client';

/**
 * Inicio: lo que tienes y qué poner ahora, por hora del día como daylist.
 * Sueño: docs/bolsillo/suenos/1-inicio.jpg.
 *
 * En el PC, como el Inicio de Spotify: un saludo grande, «Seguir escuchando»
 * como la rejilla de atajos de arriba y las estanterías en rejilla, con
 * tarjetas de unos 200 px (no al 30 % del ancho). En el móvil, las filas que
 * se deslizan de siempre.
 */

import { useMemo } from 'react';
import { CaretRight, DotsThree, Play, UserCircle } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { OCASIONES, type Ocasion } from '@/lib/bolsillo/crear/conversacion';
import { pedirCrear } from '@/lib/bolsillo/crear/pendiente';
import { nombreDelBloque, saludo, seccionesDelInicio, type SeccionInicio } from '@/lib/bolsillo/reproductor/inicio';
import { useBolsillo } from '../contexto';
import { BotonPrincipal, BotonSobrePortada, Fila, Portada, Seccion, Tarjeta, TarjetaPortada, duracionLegible } from '../kit';
import { MarcaAuraMusic, ObjetoEnPlato } from '../marca';
import { FotoDeOcasion, TarjetaOcasion } from '../TarjetaOcasion';
import { colaDelArtista, nombreDelArtista } from '@/lib/bolsillo/organizar';

/** La rejilla del escritorio: tarjetas de 176 px como mínimo, que crecen hasta llenar la fila. */
const REJILLA_PC = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))', gap: '6px 10px', margin: '0 -10px' } as const;

export function PantallaInicio() {
  const { biblioteca, reproductor, nav, cuenta, esPC } = useBolsillo();
  const ahora = Date.now();
  const secciones = useMemo(
    () => seccionesDelInicio({ canciones: biblioteca.canciones, versiones: biblioteca.versiones, artistas: biblioteca.artistas, ahora }),
    // La hora cambia el Inicio al volver a la app; no hace falta repintar cada segundo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [biblioteca.canciones, biblioteca.versiones, biblioteca.artistas],
  );
  const titulo = nombreDelBloque(new Date(ahora));
  const tocarDesde = (s: SeccionInicio, id: string) => void reproductor.tocar(id, { cola: s.cancionIds });
  const empezarCon = (o: Ocasion) => {
    pedirCrear({ frase: o.frase, tipo: o.quiere === 'playlist' ? undefined : o.quiere });
    nav.pestana('crear');
  };

  return (
    <>
      {esPC ? (
        // En el PC la marca y la cuenta están en el raíl: aquí solo el saludo.
        <h1 style={{ fontSize: 44, fontWeight: 650, letterSpacing: '-0.04em', lineHeight: 1.05, margin: '18px 0 2px' }}>{saludo(new Date(ahora))}</h1>
      ) : (
        <>
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0 4px' }}>
            <MarcaAuraMusic alto={22} />
            <button
              type="button"
              onClick={() => nav.ir({ tipo: 'cuenta' })}
              aria-label="Tu cuenta"
              style={{ appearance: 'none', border: 'none', background: 'none', width: 44, height: 44, display: 'grid', placeItems: 'center', cursor: 'pointer', color: T.text }}
            >
              {cuenta.usuario?.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cuenta.usuario.foto} alt="" style={{ width: 34, height: 34, borderRadius: 17 }} />
              ) : (
                <UserCircle size={32} />
              )}
            </button>
          </header>
          <h1 style={{ fontSize: 36, fontWeight: 650, letterSpacing: '-0.035em', lineHeight: 1.05, margin: '8px 0 4px' }}>{titulo}</h1>
        </>
      )}

      {biblioteca.cargando ? null : secciones.length === 0 ? (
        esPC ? (
          <>
            <Tarjeta style={{ marginTop: 22, padding: 20, borderRadius: 28, display: 'grid', gridTemplateColumns: '232px minmax(0, 1fr)', alignItems: 'center', gap: 32 }}>
              <span style={{ display: 'block', borderRadius: 20, overflow: 'hidden', boxShadow: 'var(--bm-foto-sombra)', lineHeight: 0 }}>
                <FotoDeOcasion id="cancion" radio={20} />
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, paddingRight: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 650, color: T.faint, letterSpacing: '0.04em' }}>EMPIEZA AQUÍ</p>
                <p style={{ fontSize: 32, fontWeight: 650, letterSpacing: '-0.035em', lineHeight: 1.1, maxWidth: 520 }}>Tu música, hecha para cada momento</p>
                <p style={{ fontSize: 16.5, color: T.dim, lineHeight: 1.5, maxWidth: 500 }}>
                  Dile a aura qué te apetece y te la hace. La que más escuches, arriba.
                </p>
                <div style={{ marginTop: 8 }}>
                  <BotonPrincipal full={false} onClick={() => nav.pestana('crear')}>
                    Haz tu primera canción
                  </BotonPrincipal>
                </div>
              </div>
            </Tarjeta>
            <Seccion titulo="O empieza por aquí">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(176px, 1fr))', gap: 20 }}>
                {OCASIONES.slice(1, 6).map((o) => (
                  <TarjetaOcasion key={o.id} ocasion={o} forma="debajo" onClick={() => empezarCon(o)} />
                ))}
              </div>
            </Seccion>
          </>
        ) : (
          <>
            <Tarjeta style={{ marginTop: 16, padding: '22px 20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14 }}>
              <span className="bm-respira" style={{ display: 'grid' }}>
                <ObjetoEnPlato nombre="tocadiscos" tam={120} objeto={100} />
              </span>
              <p style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.02em', lineHeight: 1.2, maxWidth: 300 }}>Tu música, hecha para cada momento</p>
              <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.45, maxWidth: 320 }}>
                Dile a aura qué te apetece y te la hace. La que más escuches, arriba.
              </p>
              <BotonPrincipal onClick={() => nav.pestana('crear')}>Haz tu primera canción</BotonPrincipal>
            </Tarjeta>
            <Seccion titulo="O empieza por aquí">
              <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '136px', gap: 14, overflowX: 'auto', overflowY: 'hidden', padding: '4px 2px 14px', margin: '0 -2px' }}>
                {OCASIONES.slice(1, 7).map((o) => (
                  <TarjetaOcasion key={o.id} ocasion={o} forma="debajo" tamTitulo={14} onClick={() => empezarCon(o)} />
                ))}
              </div>
            </Seccion>
          </>
        )
      ) : (
        secciones.map((s) => {
          if (s.id === 'seguir' && esPC) {
            // La rejilla de atajos de arriba, como en Spotify.
            return (
              <Seccion key={s.id} titulo={s.titulo}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                  {s.cancionIds.map((id) => {
                    const c = biblioteca.cancion(id);
                    if (!c) return null;
                    const suena = reproductor.actual?.cancion.id === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        className="bm-papel bm-toque"
                        onClick={() => tocarDesde(s, id)}
                        onDoubleClick={() => nav.ir({ tipo: 'cancion', id })}
                        style={{ appearance: 'none', border: 'none', padding: 0, borderRadius: 14, overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', cursor: 'pointer', color: T.text, minWidth: 0 }}
                      >
                        <Portada portada={c.portada} tam={72} radio={0} />
                        <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, color: suena ? T.ai : T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 14 }}>
                          {c.titulo}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Seccion>
            );
          }
          if (s.id === 'artistas') {
            return (
              <Seccion key={s.id} titulo={s.titulo}>
                {esPC ? (
                  <div style={REJILLA_PC}>
                    {s.artistaIds.map((id) => {
                      const a = biblioteca.artistas.find((x) => x.id === id);
                      return a ? <TarjetaPortada key={id} portada={a.portada} titulo={a.nombre} linea="Artista" redonda onClick={() => nav.ir({ tipo: 'artista', id })} accion={(() => {
                        const cola = colaDelArtista(a.id, biblioteca.canciones, (c) => !!biblioteca.versionQueSuena(c));
                        return cola.length ? (
                          <BotonSobrePortada etiqueta={`Tocar ${a.nombre}`} onClick={() => void reproductor.tocar(cola[0], { cola })}>
                            <Play size={18} weight="fill" />
                          </BotonSobrePortada>
                        ) : undefined;
                      })()} /> : null;
                    })}
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
                    {s.artistaIds.map((id) => {
                      const a = biblioteca.artistas.find((x) => x.id === id);
                      if (!a) return null;
                      return (
                        <button key={id} type="button" className="daw-press" onClick={() => nav.ir({ tipo: 'artista', id })} style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, width: 96, textAlign: 'center', cursor: 'pointer', color: T.text }}>
                          <Portada portada={a.portada} tam={96} radio={48} />
                          <span style={{ display: 'block', fontSize: 14, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.nombre}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Seccion>
            );
          }
          if (s.id === 'paisajes') {
            const cuantos = esPC ? s.cancionIds : s.cancionIds.slice(0, 3);
            return (
              <Seccion key={s.id} titulo={s.titulo}>
                <div style={esPC ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 } : { display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {cuantos.map((id) => {
                    const c = biblioteca.cancion(id);
                    const v = c ? biblioteca.versionQueSuena(c) : null;
                    if (!c) return null;
                    return (
                      <button key={id} type="button" className="daw-press" onClick={() => tocarDesde(s, id)} style={{ appearance: 'none', border: 'none', padding: 0, background: 'none', textAlign: 'left', cursor: 'pointer', color: T.text }}>
                        <Tarjeta style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12 }}>
                          <Portada portada={c.portada} tam={72} radio={12} />
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>{c.titulo}</span>
                            <span style={{ display: 'block', fontSize: 14, color: T.dim }}>
                              {[v ? duracionLegible(v.receta.duracionSeg) : null, v?.receta.capas?.tono ? `${v.receta.capas.tono.hz} Hz` : null].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          <CaretRight size={20} color={T.faint} />
                        </Tarjeta>
                      </button>
                    );
                  })}
                </div>
              </Seccion>
            );
          }
          if (s.id === 'decidir') {
            return (
              <Seccion key={s.id} titulo={s.titulo}>
                {s.linea ? <p style={{ fontSize: 14, color: T.dim, marginTop: -4 }}>{s.linea}</p> : null}
                <div style={esPC ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', columnGap: 28 } : undefined}>
                  {s.cancionIds.map((id) => {
                    const c = biblioteca.cancion(id);
                    return c ? <Fila key={id} cancionId={id} portada={c.portada} titulo={c.titulo} linea={nombreDelArtista(c, biblioteca.artistas) ?? c.porque} onClick={() => nav.ir({ tipo: 'cancion', id })} /> : null;
                  })}
                </div>
              </Seccion>
            );
          }
          // En el móvil el bloque de la hora ya es el título grande: aquí va su línea («Para desconectar»).
          // En el PC el título grande es el saludo, así que el bloque lleva su nombre, como una daylist.
          const tituloSeccion = !esPC && s.id === 'franja' && s.titulo === titulo ? (s.linea ?? 'Para ahora') : s.titulo;
          return (
            <Seccion key={s.id} titulo={tituloSeccion}>
              {s.linea && tituloSeccion !== s.linea ? <p style={{ fontSize: 14, color: T.dim, marginTop: -4 }}>{s.linea}</p> : null}
              {esPC ? (
                <div style={REJILLA_PC}>
                  {s.cancionIds.map((id) => {
                    const c = biblioteca.cancion(id);
                    if (!c) return null;
                    return (
                      <TarjetaPortada
                        key={id}
                        cancionId={id}
                        portada={c.portada}
                        titulo={c.titulo}
                        linea={nombreDelArtista(c, biblioteca.artistas) ?? (c.tipo === 'paisaje' ? 'Paisaje' : 'Canción')}
                        activa={reproductor.actual?.cancion.id === id}
                        onClick={() => tocarDesde(s, id)}
                        onDoubleClick={() => nav.ir({ tipo: 'cancion', id })}
                        accion={
                          <BotonSobrePortada etiqueta="Ver versiones" onClick={() => nav.ir({ tipo: 'cancion', id })}>
                            <DotsThree size={20} weight="bold" />
                          </BotonSobrePortada>
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(132px, 30%)', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
                  {s.cancionIds.map((id) => {
                    const c = biblioteca.cancion(id);
                    if (!c) return null;
                    const suena = reproductor.actual?.cancion.id === id;
                    return (
                      <button key={id} type="button" className="daw-press" onClick={() => tocarDesde(s, id)} onDoubleClick={() => nav.ir({ tipo: 'cancion', id })} style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', color: T.text }}>
                        {/* En su caja: un SVG al 100 % de alto dentro de un botón estirado por la fila
                            se comía el alto del título y la portada dejaba de ser cuadrada. */}
                        <span style={{ display: 'block', lineHeight: 0 }}>
                          <Portada portada={c.portada} tam="100%" radio={12} titulo={c.titulo} />
                        </span>
                        <span style={{ display: 'block', marginTop: 8, fontSize: 15, fontWeight: 550, color: suena ? T.ai : T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.titulo}</span>
                        <span style={{ display: 'block', fontSize: 13, color: T.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nombreDelArtista(c, biblioteca.artistas) ?? (c.tipo === 'paisaje' ? 'Paisaje' : 'Canción')}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </Seccion>
          );
        })
      )}
    </>
  );
}
