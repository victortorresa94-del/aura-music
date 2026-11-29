'use client';

/**
 * Artistas: una banda o una persona inventada que siempre suena a sí misma
 * («quiero un artista pre-entrenado para crear siempre con él»). Guardar un
 * artista es gratis; lo que cuesta son sus canciones, que se piden en Crear
 * con su ADN dentro. Nunca se parece a nadie real (`validarArtista`).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, PencilSimple, Play, Plus, Shuffle, Trash } from '@phosphor-icons/react';
import { colaDelArtista, ponerArtista } from '@/lib/bolsillo/organizar';
import { guardadasRecientes } from '@/lib/bolsillo/biblioteca';
import { T } from '@/components/daw/theme';
import {
  ESTILOS_SUGERIDOS,
  IDIOMAS,
  INSTRUMENTOS_SUGERIDOS,
  TEMPOS,
  comoSuena,
  nombresSugeridos,
  tempoDe,
  tempoEnPalabras,
  validarArtista,
  type IdTempo,
} from '@/lib/bolsillo/artistas/adn';
import { borrarArtistaSinPerder, nuevoArtista } from '@/lib/bolsillo/artistas/artista';
import { almacen } from '@/lib/bolsillo/almacen';
import { pedirCrear } from '@/lib/bolsillo/crear/pendiente';
import { artistaDesdeSalida, pedidoDeArtista } from '@/lib/bolsillo/artistas/conAura';
import { pedirCharla } from '@/lib/bolsillo/crear/pedirCharla';
import { conversacionVacia } from '@/lib/bolsillo/crear/conversacion';
import { estadoDesdeReceta } from '@/lib/bolsillo/crear/editarConAura';
import type { AdnArtista } from '@/lib/bolsillo/tipos';
import { useBolsillo } from '../contexto';
import { Aviso, BotonPrincipal, BotonSecundario, Cabecera, Chip, Fila, Portada, Seccion, Tarjeta, Vacio } from '../kit';
import { AvatarAura, Objeto } from '../marca';

/** La ficha de un artista: su cara, cómo suena, sus canciones y «Hazle una canción». */
export function PantallaArtista({ id }: { id: string }) {
  const { biblioteca, reproductor, nav } = useBolsillo();
  const artista = biblioteca.artistas.find((a) => a.id === id);
  const [borrar, setBorrar] = useState(false);
  // Lo básico que faltaba (29-nov-2026): cambiarle el nombre y meterle canciones que ya tienes.
  const [editar, setEditar] = useState<null | 'nombre' | 'anadir'>(null);
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [problemaNombre, setProblemaNombre] = useState<string | null>(null);
  const otras = useMemo(
    () => guardadasRecientes(biblioteca.canciones).filter((c) => c.artistaId !== id),
    [biblioteca.canciones, id],
  );
  const suyas = useMemo(
    () => biblioteca.canciones.filter((c) => c.artistaId === id).sort((a, b) => b.actualizadaEn - a.actualizadaEn),
    [biblioteca.canciones, id],
  );
  if (!artista) return <Vacio texto="Este artista ya no está." accion={<BotonSecundario onClick={nav.atras}>Volver</BotonSecundario>} />;

  const tempo = tempoEnPalabras(artista.adn.tempo);
  const hazle = (frase?: string) => {
    pedirCrear({ artistaId: artista.id, tipo: 'cancion', ...(frase ? { frase } : {}) });
    nav.pestana('crear');
  };

  return (
    <>
      <Cabecera titulo="" onAtras={nav.atras} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12, marginTop: -8 }}>
        <div style={{ borderRadius: '50%', boxShadow: 'var(--bm-e2)', lineHeight: 0 }}>
          <Portada portada={artista.portada} tam={168} radio={84} titulo={artista.nombre} />
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 650, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{artista.nombre}</h1>
        <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.45, maxWidth: 340 }}>{comoSuena(artista.adn)}</p>
      </div>

      {/* Tocar un artista, como en Spotify (29-nov-2026): todas sus canciones, o barajadas. */}
      {(() => {
        const sePuede = (c: (typeof suyas)[number]) => !!biblioteca.versionQueSuena(c);
        const hay = suyas.some(sePuede);
        const tocar = (aleatorio: boolean) => {
          const cola = colaDelArtista(artista.id, biblioteca.canciones, sePuede, { aleatorio });
          if (cola[0]) void reproductor.tocar(cola[0], { cola });
        };
        return hay ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <BotonPrincipal onClick={() => tocar(false)}>
                  <Play size={18} weight="fill" style={{ verticalAlign: '-3px' }} /> Tocar
                </BotonPrincipal>
              </div>
              <BotonSecundario onClick={() => tocar(true)}>
                <Shuffle size={18} style={{ verticalAlign: '-3px' }} /> Aleatorio
              </BotonSecundario>
            </div>
            <BotonSecundario full onClick={() => hazle()}>Hazle una canción</BotonSecundario>
          </div>
        ) : (
          <div style={{ marginTop: 18 }}>
            <BotonPrincipal onClick={() => hazle()}>Hazle una canción</BotonPrincipal>
          </div>
        );
      })()}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, justifyContent: 'center' }}>
        <Chip elegido={editar === 'nombre'} onClick={() => { setNombreNuevo(artista.nombre); setProblemaNombre(null); setEditar(editar === 'nombre' ? null : 'nombre'); }}>
          <PencilSimple size={16} /> Cambiar el nombre
        </Chip>
        {otras.length ? (
          <Chip elegido={editar === 'anadir'} onClick={() => setEditar(editar === 'anadir' ? null : 'anadir')}>
            <Plus size={16} /> Añadir de mis canciones
          </Chip>
        ) : null}
      </div>
      {editar === 'nombre' ? (
        <form
          onSubmit={(e) => e.preventDefault()}
          style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, width: '100%' }}
        >
          <input
            value={nombreNuevo}
            onChange={(e) => setNombreNuevo(e.target.value)}
            aria-label="Nombre del artista"
            maxLength={40}
            autoFocus
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: T.fill, borderRadius: 14, padding: '10px 12px', fontSize: 16, color: T.text, fontFamily: 'inherit' }}
          />
          <BotonPrincipal
            full={false}
            disabled={!nombreNuevo.trim()}
            onClick={async () => {
              const n = nombreNuevo.replace(/\s+/g, ' ').trim();
              const p = validarArtista(n, artista.adn);
              if (p) {
                setProblemaNombre(p.motivo);
                return;
              }
              await biblioteca.guardarArtista({ ...artista, nombre: n, actualizadoEn: Date.now() });
              setEditar(null);
            }}
          >
            Guardar
          </BotonPrincipal>
        </form>
      ) : null}
      {editar === 'nombre' && problemaNombre ? <div style={{ marginTop: 10 }}><Aviso>{problemaNombre}</Aviso></div> : null}
      {editar === 'anadir' ? (
        <Seccion titulo={`Pasar a ${artista.nombre}`}>
          <p style={{ fontSize: 14, color: T.dim }}>Toca las que son suyas. Siguen en tus playlists.</p>
          {otras.map((c) => (
            <Fila
              key={c.id}
              portada={c.portada}
              titulo={c.titulo}
              linea={c.artistaId ? `Ahora de ${biblioteca.artistas.find((x) => x.id === c.artistaId)?.nombre ?? 'otro artista'}` : c.porque}
              onClick={() => void ponerArtista(almacen(), c.id, artista.id)}
              derecha={<Plus size={18} color={T.dim} style={{ marginRight: 8 }} />}
            />
          ))}
        </Seccion>
      ) : null}

      <Tarjeta style={{ marginTop: 16, display: 'grid', gap: 10 }}>
        {[
          ['Estilo', artista.adn.estilo],
          ['Instrumentos', artista.adn.instrumentos.join(', ')],
          ['Voz', artista.adn.voz || 'Sin voz'],
          ['Habla de', artista.adn.voz ? artista.adn.temas : ''],
          ['Tempo', tempo ?? ''],
          ['Nunca', artista.adn.nunca],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: 12, fontSize: 15, lineHeight: 1.4 }}>
              <span style={{ width: 96, flex: 'none', color: T.faint }}>{k}</span>
              <span style={{ minWidth: 0 }}>{v}</span>
            </div>
          ))}
      </Tarjeta>

      <Seccion titulo={suyas.length ? 'Sus canciones' : 'Aún sin canciones'}>
        {suyas.length ? (
          suyas.map((c) => (
            <Fila
              key={c.id}
              cancionId={c.id}
              portada={c.portada}
              titulo={c.titulo}
              linea={c.guardada ? undefined : 'Sin quedártela todavía'}
              activa={reproductor.actual?.cancion.id === c.id}
              onClick={() => nav.ir({ tipo: 'cancion', id: c.id })}
            />
          ))
        ) : (
          <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.45 }}>La primera la eliges tú. Cada canción suya suena a él, aunque le pidas algo distinto.</p>
        )}
      </Seccion>

      <div style={{ marginTop: 28 }}>
        {borrar ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <BotonSecundario full onClick={() => setBorrar(false)}>
              No
            </BotonSecundario>
            <BotonSecundario
              full
              onClick={async () => {
                await borrarArtistaSinPerder(almacen(), artista.id);
                nav.atras();
              }}
            >
              Sí, bórralo
            </BotonSecundario>
          </div>
        ) : (
          <BotonSecundario full onClick={() => setBorrar(true)}>
            <Trash size={18} /> Borrar artista (sus canciones se quedan)
          </BotonSecundario>
        )}
      </div>
    </>
  );
}

const VOCES = ['Sin voz', 'Cálida y cercana', 'Grave, casi hablada', 'Aguda y dulce', 'Rota, con garra', 'A coro'];

/**
 * Crear un artista con chips: estilo, voz, instrumentos, tempo y nombre. Es gratis: es una ficha.
 * Y con aura (29-nov-2026, «crear el artista también con la propia aura y en base a un tema»):
 * se lo describes, o eliges un tema tuyo, y aura rellena la ficha; tú la cambias y la guardas.
 */
export function PantallaNuevoArtista({ cancionId }: { cancionId?: string } = {}) {
  const { biblioteca, cuenta, nav } = useBolsillo();
  const [estilo, setEstilo] = useState('');
  const [voz, setVoz] = useState('Cálida y cercana');
  const [idioma, setIdioma] = useState('es');
  const [instrumentos, setInstrumentos] = useState<string[]>([]);
  const [tempo, setTempo] = useState<IdTempo | null>(null);
  const [temas, setTemas] = useState('');
  const [nunca, setNunca] = useState('');
  const [nombre, setNombre] = useState('');
  const [problema, setProblema] = useState<string | null>(null);

  const conVoz = voz !== 'Sin voz';
  const adn: AdnArtista = {
    estilo,
    instrumentos,
    voz: conVoz ? voz.toLowerCase() : '',
    ...(conVoz ? { idioma } : {}),
    ...(tempo ? { tempo: tempoDe(tempo) } : {}),
    ...(conVoz && temas.trim() ? { temas: temas.trim() } : {}),
    ...(nunca.trim() ? { nunca: nunca.trim() } : {}),
  };
  const sugeridos = useMemo(() => nombresSugeridos(estilo || 'mezcla', 4), [estilo]);

  // aura rellena la ficha: con lo que le cuentas y, si se elige, con el sonido de un tema tuyo.
  const [pedido, setPedido] = useState('');
  const [pensando, setPensando] = useState(false);
  const [dijoAura, setDijoAura] = useState<string | null>(null);
  const [desde, setDesde] = useState<string | undefined>(cancionId);
  // Tus temas ya hechos, con el de partida delante si vienes de una canción.
  const tusTemas = biblioteca.canciones
    .filter((c) => biblioteca.versionQueSuena(c)?.estado === 'lista')
    .sort((a, b) => (a.id === cancionId ? -1 : b.id === cancionId ? 1 : 0))
    .slice(0, 4);
  const inventar = async (texto: string, temaId?: string) => {
    if (pensando) return;
    if (!cuenta.usuario) {
      setDijoAura('Entra con tu cuenta de aura y te lo invento. Rellenarlo a mano sigue siendo gratis.');
      return;
    }
    const tema = temaId ? biblioteca.canciones.find((c) => c.id === temaId) : undefined;
    const receta = tema ? biblioteca.versionQueSuena(tema)?.receta : undefined;
    setPensando(true);
    setDijoAura(null);
    setProblema(null);
    try {
      const salida = await pedirCharla([{ de: 'tu', texto: pedidoDeArtista(texto, tema?.titulo) }], receta ? estadoDesdeReceta(receta) : conversacionVacia());
      if (!salida) {
        setDijoAura('aura no ha podido pensarlo ahora. Prueba otra vez en un momento.');
        return;
      }
      const a = artistaDesdeSalida(salida);
      if (a.estilo) setEstilo(a.estilo);
      if (a.voz) setVoz(a.voz);
      if (a.idioma) setIdioma(a.idioma);
      if (a.instrumentos.length) setInstrumentos(a.instrumentos);
      if (a.tempo) setTempo(a.tempo);
      if (a.temas) setTemas(a.temas);
      if (a.nombre) setNombre(a.nombre);
      setDijoAura(`${salida.respuesta} Lo he dejado rellenado abajo: cámbialo a tu gusto.`);
      setPedido('');
    } finally {
      setPensando(false);
    }
  };
  // Si llegas desde una canción («Crea un artista con este tema»), aura lo propone al entrar.
  const yaPropuso = useRef(false);
  useEffect(() => {
    if (!cancionId || yaPropuso.current || !cuenta.usuario) return;
    yaPropuso.current = true;
    void inventar('', cancionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancionId, cuenta.usuario]);
  const vocesQueSeVen = VOCES.includes(voz) ? VOCES : [voz, ...VOCES];
  const instrumentosQueSeVen = [...instrumentos.filter((i) => !INSTRUMENTOS_SUGERIDOS.includes(i)), ...INSTRUMENTOS_SUGERIDOS];
  const alternar = (i: string) => setInstrumentos((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : xs.length >= 8 ? xs : [...xs, i]));
  const campo = { width: '100%', border: 'none', outline: 'none', background: 'var(--bm-papel)', boxShadow: 'var(--bm-e1), var(--bm-rim)', borderRadius: 16, padding: '12px 14px', fontSize: 16 } as const;

  return (
    <>
      <Cabecera titulo="Nuevo artista" subtitulo="Una banda o una persona inventada que siempre suena a sí misma. Crearla es gratis; pagas sus canciones." onAtras={nav.atras} />
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }} className="bm-respira">
        <Objeto nombre="artista" tam={96} />
      </div>

      <Seccion titulo="Que te lo invente aura">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void inventar(pedido, desde);
          }}
          className="bm-cristal"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 6, paddingLeft: 16, borderRadius: 26 }}
        >
          <input
            value={pedido}
            onChange={(e) => setPedido(e.target.value)}
            placeholder="Descríbelo: «una cantaora de rumba nocturna»"
            aria-label="Cómo quieres que sea el artista"
            enterKeyHint="send"
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: 16, height: 40, color: T.text }}
          />
          <button
            type="submit"
            disabled={pensando || (!pedido.trim() && !desde)}
            aria-label="Pedírselo a aura"
            className="daw-press"
            style={{ appearance: 'none', border: 'none', width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', background: T.text, color: T.inverse, opacity: pensando || (!pedido.trim() && !desde) ? 0.4 : 1, cursor: 'pointer' }}
          >
            <ArrowUp size={20} weight="bold" />
          </button>
        </form>
        {tusTemas.length ? (
          <>
            <p style={{ fontSize: 13, color: T.faint }}>O que nazca de un tema tuyo</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {tusTemas.map((c) => (
                <Chip
                  key={c.id}
                  elegido={desde === c.id}
                  disabled={pensando}
                  onClick={() => {
                    setDesde(c.id);
                    void inventar(pedido, c.id);
                  }}
                >
                  {c.titulo}
                </Chip>
              ))}
            </div>
          </>
        ) : null}
        {pensando ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-live="polite" aria-label="aura está pensando">
            <AvatarAura tam={30} />
            <span className="bm-papel" style={{ padding: '11px 15px', borderRadius: '18px 18px 18px 6px', display: 'inline-flex', gap: 5 }}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="daw-blink" style={{ width: 7, height: 7, borderRadius: 4, background: T.faint, animationDelay: `${i * 180}ms` }} />
              ))}
            </span>
          </div>
        ) : dijoAura ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-live="polite">
            <AvatarAura tam={30} />
            <p className="bm-papel" style={{ padding: '10px 14px', borderRadius: '18px 18px 18px 6px', fontSize: 15, lineHeight: 1.4, color: T.text }}>
              {dijoAura}
            </p>
          </div>
        ) : null}
      </Seccion>

      <Seccion titulo="¿Qué estilo tiene?">
        <input value={estilo} onChange={(e) => setEstilo(e.target.value)} placeholder="Rumba lenta, piano de noche…" aria-label="Estilo" style={campo} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ESTILOS_SUGERIDOS.map((e) => (
            <Chip key={e} elegido={estilo === e} onClick={() => setEstilo(e)}>
              {e}
            </Chip>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="¿Cómo canta?">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {vocesQueSeVen.map((v) => (
            <Chip key={v} elegido={voz === v} onClick={() => setVoz(v)}>
              {v}
            </Chip>
          ))}
        </div>
        {conVoz ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {IDIOMAS.map((i) => (
                <Chip key={i.id} elegido={idioma === i.id} onClick={() => setIdioma(i.id)}>
                  {i.etiqueta}
                </Chip>
              ))}
            </div>
            <input value={temas} onChange={(e) => setTemas(e.target.value)} placeholder="De qué habla: el mar, las noches de verano…" aria-label="De qué habla" style={campo} />
          </>
        ) : null}
      </Seccion>

      <Seccion titulo="Instrumentos">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {instrumentosQueSeVen.map((i) => (
            <Chip key={i} elegido={instrumentos.includes(i)} onClick={() => alternar(i)}>
              {i}
            </Chip>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Tempo">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TEMPOS.map((t) => (
            <Chip key={t.id} elegido={tempo === t.id} onClick={() => setTempo(tempo === t.id ? null : t.id)}>
              {t.etiqueta}
            </Chip>
          ))}
        </div>
        <input value={nunca} onChange={(e) => setNunca(e.target.value)} placeholder="Lo que no hace nunca (opcional)" aria-label="Lo que no hace nunca" style={campo} />
      </Seccion>

      <Seccion titulo="¿Cómo se llama?">
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Su nombre" aria-label="Nombre" style={campo} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {sugeridos.map((n) => (
            <Chip key={n} elegido={nombre === n} onClick={() => setNombre(n)}>
              {n}
            </Chip>
          ))}
        </div>
      </Seccion>

      {problema ? (
        <div style={{ marginTop: 16 }}>
          <Aviso>{problema}</Aviso>
        </div>
      ) : null}

      <div style={{ marginTop: 20 }}>
        <BotonPrincipal
          onClick={async () => {
            const p = validarArtista(nombre, adn);
            if (p) {
              setProblema(p.motivo);
              return;
            }
            const a = nuevoArtista(nombre, adn);
            await biblioteca.guardarArtista(a);
            // Si nació de un tema tuyo y ese tema no tenía artista, ahora es suyo (se relee antes de guardar).
            if (desde) {
              const actual = await almacen().canciones.leer(desde);
              if (actual && !actual.artistaId) await biblioteca.guardarCancion({ ...actual, artistaId: a.id });
            }
            nav.atras();
            setTimeout(() => nav.ir({ tipo: 'artista', id: a.id }), 50);
          }}
        >
          Crear el artista
        </BotonPrincipal>
      </div>
    </>
  );
}
