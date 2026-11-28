'use client';

/**
 * Artistas: una banda o una persona inventada que siempre suena a sí misma
 * («quiero un artista pre-entrenado para crear siempre con él»). Guardar un
 * artista es gratis; lo que cuesta son sus canciones, que se piden en Crear
 * con su ADN dentro. Nunca se parece a nadie real (`validarArtista`).
 */

import { useMemo, useState } from 'react';
import { Trash } from '@phosphor-icons/react';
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
import type { AdnArtista } from '@/lib/bolsillo/tipos';
import { useBolsillo } from '../contexto';
import { Aviso, BotonPrincipal, BotonSecundario, Cabecera, Chip, Fila, Portada, Seccion, Tarjeta, Vacio } from '../kit';
import { Objeto } from '../marca';

/** La ficha de un artista: su cara, cómo suena, sus canciones y «Hazle una canción». */
export function PantallaArtista({ id }: { id: string }) {
  const { biblioteca, reproductor, nav } = useBolsillo();
  const artista = biblioteca.artistas.find((a) => a.id === id);
  const [borrar, setBorrar] = useState(false);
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

      <div style={{ marginTop: 18 }}>
        <BotonPrincipal onClick={() => hazle()}>Hazle una canción</BotonPrincipal>
      </div>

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

/** Crear un artista con chips: estilo, voz, instrumentos, tempo y nombre. Es gratis: es una ficha. */
export function PantallaNuevoArtista() {
  const { biblioteca, nav } = useBolsillo();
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
  const alternar = (i: string) => setInstrumentos((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : xs.length >= 8 ? xs : [...xs, i]));
  const campo = { width: '100%', border: 'none', outline: 'none', background: 'var(--bm-papel)', boxShadow: 'var(--bm-e1), var(--bm-rim)', borderRadius: 16, padding: '12px 14px', fontSize: 16 } as const;

  return (
    <>
      <Cabecera titulo="Nuevo artista" subtitulo="Una banda o una persona inventada que siempre suena a sí misma. Crearla es gratis; pagas sus canciones." onAtras={nav.atras} />
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }} className="bm-respira">
        <Objeto nombre="artista" tam={96} />
      </div>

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
          {VOCES.map((v) => (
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
          {INSTRUMENTOS_SUGERIDOS.map((i) => (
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
