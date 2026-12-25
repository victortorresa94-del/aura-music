'use client';

/**
 * Una canción con sus versiones: se retoca hasta que te gusta y se guarda con
 * «Me la quedo». Sueño: docs/bolsillo/suenos/3-cancion.jpg.
 * Cada retoque dice su precio; «Con <motor>» es otro retoque: así se mezclan
 * los motores en la misma canción.
 */

import { useState } from 'react';
import type { Receta } from '@/lib/bolsillo/tipos';
import {
  Pause,
  Play,
  Trash,
  ImageSquare,
  Hourglass,
  Moon,
  Metronome,
  Microphone,
  MicrophoneSlash,
  Shuffle,
  Waveform,
  Infinity as Bucle,
  CircleNotch,
  UserPlus,
  type Icon,
} from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import { generarCancion } from '@/lib/bolsillo/crear/generar';
import { letraDe } from '@/lib/bolsillo/motor/auraStudio';
import { CREDITOS_DE_PORTADA, pedirPortadaConAura } from '@/lib/bolsillo/crear/portadaConAura';
import { portadaGenerativa } from '@/lib/bolsillo/biblioteca';
import { almacen } from '@/lib/bolsillo/almacen';
import { nombreDeMotor, retoquesDe } from '@/lib/bolsillo/crear/retoques';
import { usaMotorFalso } from '@/lib/bolsillo/motor/motores';
import { cambioDeLaParte, recetaDeLaParte, sePuedeCambiar } from '@/lib/bolsillo/crear/unaParte';
import { creditosDeReceta, textoCreditos } from '@/lib/bolsillo/precios';
import { useBolsillo } from '../contexto';
import { Aviso, BotonPrincipal, BotonSecundario, Cabecera, Chip, Portada, Seccion, Tarjeta, Vacio } from '../kit';
import { Objeto, ObjetoEnPlato } from '../marca';
import { EditarConAura } from './EditarConAura';
import { CambiarUnaParte } from './CambiarUnaParte';
import { OrdenarCancion } from '../OrdenarCancion';
import { BotonAnadirAPlaylist } from '../AnadirAPlaylist';

export function PantallaCancion({ id }: { id: string }) {
  const { biblioteca, reproductor, cuenta, nav, esPC } = useBolsillo();
  const cancion = biblioteca.cancion(id);
  const versiones = biblioteca.versionesDe(id);
  const suena = cancion ? biblioteca.versionQueSuena(cancion) : null;
  const [vista, setVista] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [borrar, setBorrar] = useState(false);
  const [portadaEnCurso, setPortadaEnCurso] = useState(false);

  if (!cancion) return <Vacio texto="Esta canción ya no está." accion={<BotonSecundario onClick={nav.atras}>Volver</BotonSecundario>} />;

  const elegida = versiones.find((v) => v.id === (vista ?? suena?.id)) ?? suena ?? versiones[versiones.length - 1];
  const estaSonando = reproductor.actual?.version.id === elegida?.id && reproductor.sonando;
  const falso = usaMotorFalso();
  const retoques = elegida ? retoquesDe(elegida.receta, { falso }) : [];
  const generando = versiones.some((v) => v.estado === 'generando');
  const artista = cancion.artistaId ? biblioteca.artistas.find((x) => x.id === cancion.artistaId) : undefined;

  const retocar = async (retoqueId: string) => {
    const r = retoques.find((x) => x.id === retoqueId);
    if (!r) return;
    if (!falso && !cuenta.usuario) {
      setError('Entra con tu cuenta de aura para retocarla: cada versión se paga con tus créditos.');
      return;
    }
    setOcupado(r.etiqueta);
    setError(null);
    try {
      const hecho = await generarCancion(r.receta, { titulo: cancion.titulo, cancionId: cancion.id, cambio: r.cambio });
      setVista(hecho.versionId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No ha salido. Prueba otra vez.');
    } finally {
      setOcupado(null);
    }
  };

  // Un cambio pedido a aura con tus palabras (`EditarConAura`): la receta ya viene hecha y con su
  // precio enseñado; aquí solo se lanza la versión. Si falla, el motivo vuelve a la caja.
  const rehacerConAura = async (receta: Receta, cambio: string) => {
    if (!falso && !cuenta.usuario) throw new Error('Entra con tu cuenta de aura para cambiarla: cada versión se paga con tus créditos.');
    setOcupado(cambio);
    setError(null);
    try {
      const hecho = await generarCancion(receta, { titulo: cancion.titulo, cancionId: cancion.id, cambio });
      setVista(hecho.versionId);
    } finally {
      setOcupado(null);
    }
  };

  // Solo una parte (Lyria 4): la misma receta, con la orden del cambio sobre la versión que tienes delante.
  const cambiarParte = async (orden: string, texto: string) => {
    if (!elegida?.interaccion) return;
    if (!cuenta.usuario) throw new Error('Entra con tu cuenta de aura para cambiarla: cada versión se paga con tus créditos.');
    const cambio = cambioDeLaParte(texto);
    setOcupado(cambio);
    setError(null);
    try {
      const hecho = await generarCancion(recetaDeLaParte(elegida.receta), { titulo: cancion.titulo, cancionId: cancion.id, cambio, parte: { cambiaDe: elegida.interaccion, orden } });
      setVista(hecho.versionId);
    } finally {
      setOcupado(null);
    }
  };

  // La portada con aura Studio: opcional y con su precio dicho. La generativa sigue siendo la de fábrica.
  const hacerPortada = async () => {
    if (!falso && !cuenta.usuario) {
      setError('Entra con tu cuenta de aura para hacerle una portada.');
      return;
    }
    setPortadaEnCurso(true);
    setError(null);
    try {
      const portada = await pedirPortadaConAura(cancion, elegida?.receta);
      // Se relee al llegar: mientras se pintaba pudiste quedártela, escucharla o borrarla, y
      // guardar la copia de cuando pulsaste lo desharía (o la resucitaría sin versiones).
      const actual = await almacen().canciones.leer(cancion.id);
      if (actual) await biblioteca.guardarCancion({ ...actual, portada });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'La portada no ha salido. Prueba otra vez.');
    } finally {
      setPortadaEnCurso(false);
    }
  };

  // La portada grande, con el tocadiscos encima mientras se hace la versión.
  const portadaGrande = (tam: number | string) => (
    <div style={{ position: 'relative', borderRadius: 24, boxShadow: 'var(--bm-e2)', lineHeight: 0, flex: 'none' }}>
      <Portada portada={cancion.portada} tam={tam} radio={24} titulo={cancion.titulo} />
      {elegida?.estado === 'generando' ? (
        <span
          aria-hidden
          style={{ position: 'absolute', inset: 0, borderRadius: 24, display: 'grid', placeItems: 'center', background: 'rgba(255, 255, 255, 0.28)', WebkitBackdropFilter: 'blur(6px)', backdropFilter: 'blur(6px)' }}
        >
          <span className="bm-respira" style={{ display: 'grid' }}>
            <ObjetoEnPlato nombre="tocadiscos" tam={132} objeto={110} />
          </span>
        </span>
      ) : null}
    </div>
  );

  // Se dice siempre que está hecha con IA y con qué (Ley de IA, art. 50; política de IA de Spotify).
  const hechaConIA =
    elegida && elegida.motor !== 'falso' ? (
      <p style={{ display: 'inline-flex', alignItems: 'center', alignSelf: 'flex-start', gap: 6, marginTop: 8, padding: '4px 10px', borderRadius: 999, background: 'var(--bm-acento-suave)', fontSize: 12.5, fontWeight: 550, color: T.text }}>
        <span aria-hidden style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--bm-acento)' }} />
        Hecha con IA · {nombreDeMotor(elegida.motor)}
      </p>
    ) : null;

  const botonTocar = (
    <button
      type="button"
      className="daw-press daw-sink"
      disabled={!elegida || elegida.estado !== 'lista'}
      aria-label={estaSonando ? 'Pausar' : 'Tocar'}
      onClick={() => {
        haptic(8);
        if (estaSonando) reproductor.pausar();
        else if (elegida) void reproductor.tocar(cancion.id, { versionId: elegida.id });
      }}
      style={{ appearance: 'none', border: 'none', width: 64, height: 64, flex: 'none', borderRadius: 32, background: T.text, display: 'grid', placeItems: 'center', boxShadow: 'var(--bm-primario-sombra)', cursor: 'pointer', opacity: elegida?.estado === 'lista' ? 1 : 0.4 }}
    >
      {estaSonando ? <Pause size={26} weight="fill" color="currentColor" style={{ color: T.inverse }} /> : <Play size={26} weight="fill" style={{ color: T.inverse }} />}
    </button>
  );

  // «Me la quedo»: en el móvil, abajo y a lo ancho; en el PC, junto al botón de tocar.
  const quedarse = (full: boolean) =>
    elegida?.estado === 'lista' && (!cancion.guardada || cancion.versionElegida !== elegida.id) ? (
      <BotonPrincipal full={full} onClick={() => void biblioteca.quedarme(cancion.id, elegida.id)}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Objeto nombre="corazon" tam={24} style={{ filter: 'none' }} />
          {cancion.guardada ? `Quedarme con la v${elegida.n}` : 'Me la quedo'}
        </span>
      </BotonPrincipal>
    ) : cancion.guardada ? (
      <p style={{ textAlign: full ? 'center' : 'left', fontSize: 14, color: T.dim }}>Está en tu biblioteca.</p>
    ) : null;

  return (
    <>
      <Cabecera titulo="" onAtras={nav.atras} />
      {esPC ? (
        // En el PC, como un álbum: la portada a la izquierda y, a su lado, el título y lo que se hace con ella.
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, marginTop: -4 }}>
          {portadaGrande(232)}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 2 }}>
            <p style={{ fontSize: 13, fontWeight: 650, color: T.faint, letterSpacing: '0.04em' }}>
              {cancion.tipo === 'paisaje' ? 'PAISAJE' : 'CANCIÓN'}
              {versiones.length > 1 ? ` · ${versiones.length} VERSIONES` : ''}
            </p>
            <h1 style={{ fontSize: 48, fontWeight: 650, letterSpacing: '-0.04em', lineHeight: 1.04, overflowWrap: 'anywhere' }}>{cancion.titulo}</h1>
            {artista ? (
              <button
                type="button"
                onClick={() => nav.ir({ tipo: 'artista', id: artista.id })}
                style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, alignSelf: 'flex-start', fontSize: 16, fontWeight: 600, color: T.text, cursor: 'pointer', textDecoration: 'underline', textDecorationColor: 'var(--bm-borde)', textUnderlineOffset: 4 }}
              >
                {artista.nombre}
              </button>
            ) : null}
            {cancion.porque ? <p style={{ fontSize: 16, color: T.dim, lineHeight: 1.45, marginTop: 2 }}>{cancion.porque}</p> : null}
            {hechaConIA}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
              {botonTocar}
              <BotonAnadirAPlaylist cancionId={cancion.id} titulo={cancion.titulo} tam={44} />
              {quedarse(false)}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: -8 }}>{portadaGrande('min(72vw, 300px)')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 20 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <h1 style={{ fontSize: 28, fontWeight: 650, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{cancion.titulo}</h1>
              {cancion.porque ? <p style={{ fontSize: 15, color: T.dim, marginTop: 6 }}>{cancion.porque}</p> : null}
              {hechaConIA}
            </div>
            <BotonAnadirAPlaylist cancionId={cancion.id} titulo={cancion.titulo} tam={44} />
            {botonTocar}
          </div>
        </>
      )}

      {versiones.length ? (
        <div className="bm-papel" style={{ marginTop: esPC ? 26 : 18, padding: 6, borderRadius: 22, maxWidth: esPC ? 620 : undefined }}>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
            {versiones.map((v) => {
              const activa = v.id === elegida?.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  className="daw-press"
                  onClick={() => setVista(v.id)}
                  style={{
                    appearance: 'none',
                    border: 'none',
                    flex: '1 0 64px',
                    minHeight: 44,
                    borderRadius: 16,
                    background: activa ? T.fill : 'transparent',
                    fontWeight: activa ? 650 : 500,
                    color: v.estado === 'fallo' ? T.faint : T.text,
                    cursor: 'pointer',
                  }}
                >
                  v{v.n}
                  {v.estado === 'generando' ? <span className="daw-blink" style={{ color: 'var(--bm-acento)' }}> ·</span> : null}
                </button>
              );
            })}
          </div>
          {elegida ? (
            <p style={{ textAlign: 'center', fontSize: 13, color: T.dim, padding: '6px 4px 2px' }}>
              {elegida.estado === 'generando' ? 'Se está haciendo…' : elegida.estado === 'fallo' ? (elegida.error ?? 'No salió') : elegida.cambio}
              {elegida.estado === 'lista' ? ` · ${nombreDeMotor(elegida.motor)} · ${textoCreditos(elegida.creditos)}` : ''}
            </p>
          ) : null}
        </div>
      ) : null}

      {elegida?.estado === 'generando' ? (
        <Tarjeta style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 14, maxWidth: esPC ? 620 : undefined }}>
          <span className="bm-respira" style={{ display: 'grid' }}>
            <ObjetoEnPlato nombre="reloj-de-arena" tam={56} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 16, fontWeight: 650 }}>aura la está haciendo con {nombreDeMotor(elegida.motor)}</span>
            <span style={{ display: 'block', fontSize: 14, color: T.dim, marginTop: 3, lineHeight: 1.4 }}>
              Suele tardar uno o dos minutos. Puedes salir: cuando vuelvas, estará aquí.
            </span>
          </span>
        </Tarjeta>
      ) : null}

      <Seccion titulo="Retócala">
        {/* Losetas con icono (29-nov-2026, «estos botones pueden mejorar mucho, pongamos iconos»):
            lo que cambia la canción arriba, y los otros motores aparte, más pequeños. */}
        {elegida?.estado === 'lista' ? (
          <EditarConAura receta={elegida.receta} falso={falso} conCuenta={!!cuenta.usuario} bloqueado={!!ocupado || generando} onHacer={rehacerConAura} />
        ) : null}
        {elegida && !falso && sePuedeCambiar(elegida) ? (
          <CambiarUnaParte key={elegida.id} creditos={creditosDeReceta(recetaDeLaParte(elegida.receta))} bloqueado={!!ocupado || generando} onHacer={cambiarParte} />
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${esPC ? 4 : 2}, minmax(0, 1fr))`, gap: 10 }}>
          {retoques
            .filter((r) => !r.id.startsWith('motor-'))
            .map((r) => (
              <LosetaRetoque
                key={r.id}
                icono={ICONO_RETOQUE[r.id] ?? Shuffle}
                etiqueta={r.etiqueta}
                linea={r.creditos ? textoCreditos(r.creditos) : 'Gratis'}
                haciendo={ocupado === r.etiqueta}
                disabled={!!ocupado || generando}
                onClick={() => void retocar(r.id)}
              />
            ))}
          <LosetaRetoque
            icono={Bucle}
            etiqueta="Hazla larga, en bucle"
            linea="Gratis"
            onClick={() => nav.ir({ tipo: 'paisaje', cancionId: cancion.id })}
          />
        </div>
        {retoques.some((r) => r.id.startsWith('motor-')) ? (
          <div style={{ marginTop: 14 }}>
            <p style={{ fontSize: 13, color: T.faint, marginBottom: 8 }}>La misma, con otro motor</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {retoques
                .filter((r) => r.id.startsWith('motor-'))
                .map((r) => (
                  <Chip key={r.id} disabled={!!ocupado || generando} onClick={() => void retocar(r.id)}>
                    <Waveform size={16} />
                    {r.etiqueta.replace(/^Con /, '')}
                    <span style={{ color: T.faint, fontWeight: 400 }}>· {r.creditos || 'Gratis'}</span>
                  </Chip>
                ))}
            </div>
          </div>
        ) : null}
        {ocupado ? <p style={{ fontSize: 14, color: T.dim }}>Haciendo «{ocupado}»…</p> : null}
        {error ? <Aviso>{error}</Aviso> : null}
      </Seccion>

      <OrdenarCancion cancion={cancion} />

      {/* Un artista que nace de este tema (29-nov-2026): aura lo propone con su sonido, es gratis. */}
      {!artista && elegida?.estado === 'lista' ? (
        <Seccion titulo="Artista">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Chip onClick={() => nav.ir({ tipo: 'nuevo-artista', cancionId: cancion.id })}>
              <UserPlus size={16} />
              Crea un artista con este tema
            </Chip>
          </div>
        </Seccion>
      ) : null}

      {!falso ? (
        <Seccion titulo="Portada">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Chip disabled={portadaEnCurso} onClick={() => void hacerPortada()}>
              <ImageSquare size={16} />
              {portadaEnCurso ? 'aura la está pintando…' : cancion.portada.tipo === 'imagen' ? 'Otra portada con aura' : 'Hazle una portada con aura'}
              <span style={{ color: T.faint, fontWeight: 400 }}>· {CREDITOS_DE_PORTADA}</span>
            </Chip>
            {cancion.portada.tipo === 'imagen' && !portadaEnCurso ? (
              <Chip onClick={() => void biblioteca.guardarCancion({ ...cancion, portada: portadaGenerativa(`${cancion.id}:${cancion.titulo}`) })}>
                Volver a la de siempre
              </Chip>
            ) : null}
          </div>
        </Seccion>
      ) : null}

      {letraDe(elegida?.letra) ? (
        <Seccion titulo="Letra">
          <p style={{ whiteSpace: 'pre-wrap', fontSize: 15, lineHeight: 1.6, color: T.dim }}>{elegida.letra}</p>
        </Seccion>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 28, maxWidth: esPC ? 420 : undefined }}>
        {esPC ? null : quedarse(true)}
        {borrar ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <BotonSecundario full onClick={() => setBorrar(false)}>
              No
            </BotonSecundario>
            <BotonSecundario
              full
              onClick={async () => {
                await biblioteca.borrarCancion(cancion.id);
                nav.atras();
              }}
            >
              Sí, bórrala
            </BotonSecundario>
          </div>
        ) : (
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: esPC ? 'flex-start' : 'stretch' }}>
            <BotonSecundario onClick={() => setBorrar(true)}>
              <Trash size={18} /> Borrar
            </BotonSecundario>
          </span>
        )}
      </div>
    </>
  );
}

/** El icono de cada retoque, por su id (`retoques.ts`). */
const ICONO_RETOQUE: Record<string, Icon> = {
  lenta: Hourglass,
  tranquila: Moon,
  ritmo: Metronome,
  'con-voz': Microphone,
  'sin-voz': MicrophoneSlash,
  otra: Shuffle,
};

/** Un retoque como loseta: icono en su plato, qué hace y lo que cuesta. Mientras se hace, gira. */
function LosetaRetoque({
  icono: Icono,
  etiqueta,
  linea,
  haciendo,
  disabled,
  onClick,
}: {
  icono: Icon;
  etiqueta: string;
  linea: string;
  haciendo?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="bm-papel daw-press"
      disabled={disabled}
      aria-busy={haciendo || undefined}
      onClick={() => {
        if (disabled) return;
        haptic(6);
        onClick();
      }}
      style={{
        appearance: 'none',
        border: 'none',
        borderRadius: 18,
        padding: '12px 12px 11px',
        minHeight: 64,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        textAlign: 'left',
        color: T.text,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled && !haciendo ? 0.5 : 1,
        transition: 'opacity 160ms',
      }}
    >
      <span
        aria-hidden
        style={{ width: 38, height: 38, flex: 'none', borderRadius: 19, display: 'grid', placeItems: 'center', background: haciendo ? 'var(--bm-acento-suave)' : T.fill }}
      >
        {haciendo ? <CircleNotch size={20} className="bm-gira" /> : <Icono size={20} weight="regular" />}
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>{etiqueta}</span>
        <span style={{ display: 'block', fontSize: 13, color: T.faint, marginTop: 2 }}>{haciendo ? 'Haciéndola…' : linea}</span>
      </span>
    </button>
  );
}
