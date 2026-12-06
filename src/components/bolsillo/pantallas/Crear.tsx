'use client';

/**
 * Crear: una conversación corta que pregunta lo clave con chips y enseña la
 * receta y el precio antes de gastar. Sueño: docs/bolsillo/suenos/2-crear.jpg.
 * Sin caja en blanco: se empieza con ocasiones de un toque.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, ArrowCounterClockwise, ClockCounterClockwise, Microphone, Stop } from '@phosphor-icons/react';
import { crearDictado, reconocedorDelNavegador } from '@/lib/bolsillo/voz/dictado';
import { T } from '@/components/daw/theme';
import { useCrear } from '@/hooks/bolsillo/useCrear';
import { useHistorialDeCharlas } from '@/hooks/bolsillo/useHistorialDeCharlas';
import { HistorialDeCharlas } from '../HistorialDeCharlas';
import type { CharlaGuardada } from '@/lib/bolsillo/crear/historial';
import { OCASIONES } from '@/lib/bolsillo/crear/conversacion';
import { useBolsillo } from '../contexto';
import { Aviso, BotonPrincipal, BotonSecundario, Cabecera, Chip, Tarjeta } from '../kit';
import { AvatarAura, ObjetoEnPlato, objetoDeMomento } from '../marca';
import { TarjetaOcasion } from '../TarjetaOcasion';
import type { Crear as EstadoCrear } from '@/hooks/bolsillo/useCrear';
import { tempoEnPalabras } from '@/lib/bolsillo/crear/receta';
import { duracionLegible } from '../kit';

export function PantallaCrear() {
  const { biblioteca, cuenta, nav, esPC } = useBolsillo();
  const crear = useCrear(biblioteca, { hayCuenta: !!cuenta.usuario });
  const [texto, setTexto] = useState('');
  const final = useRef<HTMLDivElement | null>(null);
  // El historial: las charlas de antes, para volver a una y seguir (29-nov-2026).
  const historial = useHistorialDeCharlas();
  const [verHistorial, setVerHistorial] = useState(false);
  const abrirCharla = (c: CharlaGuardada) => {
    setVerHistorial(false);
    setTexto('');
    void crear.abrir(c);
  };

  useEffect(() => {
    final.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [crear.mensajes.length, crear.receta, crear.plan]);

  const enviar = () => {
    if (!texto.trim()) return;
    // Enter a mitad de dictado: se manda lo que hay y el dictado se cancela sin volver a mandarlo.
    if (escuchandoRef.current) {
      dictadoRef.current?.cancelar();
      setEscuchando(false);
    }
    crear.escribir(texto);
    setTexto('');
  };

  // Pedirla hablando (`lib/bolsillo/voz/dictado.ts`): el dictado del propio navegador, gratis y sin
  // servidor. Lo que oye se escribe en la caja y, al callarte, se le manda a aura como si lo
  // hubieras escrito. Sin reconocimiento de voz en el navegador (Firefox), no hay micrófono.
  const [escuchando, setEscuchando] = useState(false);
  const escuchandoRef = useRef(false);
  escuchandoRef.current = escuchando;
  const [avisoVoz, setAvisoVoz] = useState<string | null>(null);
  const escribirRef = useRef(crear.escribir);
  escribirRef.current = crear.escribir;
  const dictado = useMemo(() => {
    const C = reconocedorDelNavegador();
    if (!C) return null;
    return crearDictado(C, {
      alOir: (t) => setTexto(t),
      alTerminar: (t) => {
        setEscuchando(false);
        if (t) {
          escribirRef.current(t);
          setTexto('');
        }
      },
      alFallar: (m) => {
        setEscuchando(false);
        setAvisoVoz(m);
      },
    });
  }, []);
  const dictadoRef = useRef(dictado);
  dictadoRef.current = dictado;
  // Al irse de Crear se cancela (no se para): parar entregaría lo oído a una pantalla cerrada.
  useEffect(() => () => dictado?.cancelar(), [dictado]);
  const alternarDictado = () => {
    if (!dictado) return;
    setAvisoVoz(null);
    if (escuchando) {
      dictado.parar();
      return;
    }
    setTexto('');
    setEscuchando(true);
    dictado.empezar();
  };

  const hacer = async (boceto?: boolean) => {
    const destino = await crear.generar({ boceto });
    if (!destino) return;
    crear.reiniciar();
    nav.ir(destino.tipo === 'cancion' ? { tipo: 'cancion', id: destino.id } : destino.tipo === 'artista' ? { tipo: 'artista', id: destino.id } : { tipo: 'playlist', id: destino.id });
  };

  const botonRedondo = { appearance: 'none', border: 'none', background: T.fill, width: 44, height: 44, borderRadius: 22, display: 'grid', placeItems: 'center', cursor: 'pointer' } as const;
  const cabecera = (
    <Cabecera
      titulo={verHistorial ? 'Tus charlas' : 'Crear'}
      subtitulo={
        verHistorial
          ? 'Vuelve a una y sigue donde lo dejaste.'
          : crear.empezado
            ? undefined
            : 'Dime qué te apetece escuchar, o empieza por aquí.'
      }
      onAtras={verHistorial ? () => setVerHistorial(false) : undefined}
      acciones={
        verHistorial ? undefined : (
          <div style={{ display: 'flex', gap: 8 }}>
            {historial.charlas.length ? (
              <button type="button" className="daw-press" onClick={() => setVerHistorial(true)} aria-label="Tus charlas con aura" style={botonRedondo}>
                <ClockCounterClockwise size={20} color={T.text} />
              </button>
            ) : null}
            {crear.empezado ? (
              <button type="button" className="daw-press" onClick={crear.reiniciar} aria-label="Empezar de nuevo" style={botonRedondo}>
                <ArrowCounterClockwise size={20} color={T.text} />
              </button>
            ) : null}
          </div>
        )
      }
    />
  );

  // Seguir donde lo dejaste: en la portada de Crear, las tres últimas; todas, con el reloj de arriba.
  const ultimas = historial.charlas.length ? (
    <section style={{ marginTop: 24, maxWidth: esPC ? 680 : undefined }} aria-label="Seguir donde lo dejaste">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
        <h2 style={{ fontSize: 18, fontWeight: 650 }}>Seguir donde lo dejaste</h2>
        {historial.charlas.length > 3 ? (
          <button type="button" className="daw-press" onClick={() => setVerHistorial(true)} style={{ appearance: 'none', border: 'none', background: 'transparent', color: T.dim, fontSize: 14, cursor: 'pointer', padding: '8px 0' }}>
            Ver todas
          </button>
        ) : null}
      </div>
      <HistorialDeCharlas charlas={historial.charlas} biblioteca={biblioteca} maximo={3} onAbrir={abrirCharla} />
    </section>
  ) : null;

  // Al volver a una charla que ya hizo una canción: lo que pidas sale como versión nueva de ella.
  const deLaCharla = crear.cancionDeLaCharla ? (
    <Tarjeta style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.4, color: T.dim }}>
        Lo que hagas ahora sale como versión nueva de «{crear.cancionDeLaCharla.titulo}».
      </span>
      <BotonSecundario onClick={crear.soltarCancion}>Mejor una nueva</BotonSecundario>
    </Tarjeta>
  ) : null;

  const entrar =
    !crear.falso && !cuenta.usuario && cuenta.hayNube ? (
      <Tarjeta style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, maxWidth: esPC ? 680 : undefined }}>
        <AvatarAura tam={40} />
        <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.4, color: T.dim }}>
          Entra con tu cuenta de aura y hablamos: así te entiendo con tus palabras y te la hago.
        </span>
        <BotonSecundario onClick={() => nav.ir({ tipo: 'cuenta' })}>Entrar</BotonSecundario>
      </Tarjeta>
    ) : null;

  // Las ocasiones de un toque, como portadas de playlist: la foto llena la tarjeta y el nombre va encima.
  const ocasiones = (
    <div style={{ display: 'grid', gridTemplateColumns: esPC ? 'repeat(4, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))', gap: esPC ? 16 : 10, maxWidth: esPC ? 940 : undefined }}>
      {OCASIONES.map((o) => (
        <TarjetaOcasion
          key={o.id}
          ocasion={o}
          forma="encima"
          tamTitulo={esPC ? 17 : 15}
          onClick={() => crear.escribir(o.frase, o.quiere, o.quiere === 'playlist' ? o.etiqueta : undefined)}
        />
      ))}
    </div>
  );

  // La conversación: lo que dice aura, lo que dices tú, y los chips para contestar de un toque.
  const charla = (
    <>
      {crear.mensajes.map((m) =>
        m.de === 'aura' ? (
          <div key={m.id} style={{ display: 'flex', alignItems: 'flex-end', gap: 10, maxWidth: '88%' }}>
            <AvatarAura tam={34} />
            <p
              className="bm-papel"
              style={{ padding: '10px 14px', borderRadius: '18px 18px 18px 6px', fontSize: 16, lineHeight: 1.4, color: T.text }}
            >
              {m.texto}
            </p>
          </div>
        ) : (
          <p
            key={m.id}
            style={{
              alignSelf: 'flex-end',
              maxWidth: '82%',
              padding: '10px 14px',
              borderRadius: '18px 18px 6px 18px',
              background: T.text,
              color: T.inverse,
              fontSize: 16,
              lineHeight: 1.35,
            }}
          >
            {m.texto}
          </p>
        ),
      )}

      {crear.pensando ? (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-live="polite" aria-label="aura está pensando">
          <AvatarAura tam={34} />
          <span className="bm-papel" style={{ padding: '12px 16px', borderRadius: '18px 18px 18px 6px', display: 'inline-flex', gap: 5 }}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="daw-blink" style={{ width: 7, height: 7, borderRadius: 4, background: T.faint, animationDelay: `${i * 180}ms` }} />
            ))}
          </span>
        </div>
      ) : null}

      {!crear.pregunta && crear.chips.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {crear.chips.map((c) => (
            <Chip key={c} onClick={() => (/^haz(la|lo)\b/i.test(c) && (crear.receta || crear.plan) ? void hacer() : crear.escribir(c))}>
              {c}
            </Chip>
          ))}
        </div>
      ) : null}

      {crear.pregunta ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {crear.pregunta.opciones.map((o) => (
            <Chip key={o.valor} onClick={() => crear.responder(o.valor, o.etiqueta)}>
              {o.etiqueta}
            </Chip>
          ))}
        </div>
      ) : null}
    </>
  );

  const ficha = crear.receta ? <FichaViva crear={crear} onHacer={hacer} /> : null;

  const plan = crear.plan ? (
    <Tarjeta style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ObjetoEnPlato nombre="casete" tam={52} />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 17, fontWeight: 650 }}>{crear.plan.nombre}</p>
          <p style={{ fontSize: 14, color: T.dim, marginTop: 2 }}>{crear.plan.porque}</p>
        </div>
      </div>
      <ol style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {crear.plan.entradas.map((e, i) => (
          <li key={i} style={{ display: 'flex', gap: 10 }}>
            <span style={{ width: 20, color: T.faint, fontVariantNumeric: 'tabular-nums' }}>{i + 1}</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 550 }}>{e.titulo}</span>
              <span style={{ display: 'block', fontSize: 13, color: T.dim }}>{e.porque}</span>
            </span>
          </li>
        ))}
      </ol>
      <BotonPrincipal creditos={crear.creditos} onClick={() => void hacer()} disabled={crear.fase === 'generando'}>
        {crear.artista ? 'Hazlas' : 'Hazla'}
      </BotonPrincipal>
    </Tarjeta>
  ) : null;

  const avisos = (
    <>
      {crear.error ? (
        <Aviso>
          {crear.error}
          {!cuenta.usuario && cuenta.hayNube ? (
            <div style={{ marginTop: 10 }}>
              <BotonSecundario onClick={() => nav.ir({ tipo: 'cuenta' })}>Entrar con mi cuenta de aura</BotonSecundario>
            </div>
          ) : null}
        </Aviso>
      ) : null}
      {crear.falso ? <p style={{ fontSize: 12, color: T.faint }}>Modo de prueba: suena en el móvil y no gasta créditos.</p> : null}
    </>
  );

  const caja = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        enviar();
      }}
      style={{
        position: 'sticky',
        bottom: 'calc(var(--bm-flotante, 96px) + 8px)',
        marginTop: 'auto',
        paddingTop: 16,
        maxWidth: esPC && !crear.empezado ? 940 : undefined,
        width: '100%',
      }}
    >
      {avisoVoz ? <p role="status" style={{ fontSize: 13, color: T.dim, margin: '0 0 6px 16px' }}>{avisoVoz}</p> : null}
      <div className="bm-cristal" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 6, paddingLeft: 16, borderRadius: 26 }}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={escuchando ? 'Te escucho…' : 'Cuéntale a aura qué te apetece'}
          aria-label="Qué quieres escuchar"
          enterKeyHint="send"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: 16, height: 40 }}
        />
        {dictado && (escuchando || !texto.trim()) ? (
          <button
            type="button"
            onClick={alternarDictado}
            aria-label={escuchando ? 'Parar de escuchar' : 'Pedírsela hablando'}
            aria-pressed={escuchando}
            className="daw-press"
            style={{
              appearance: 'none',
              border: 'none',
              width: 40,
              height: 40,
              borderRadius: 20,
              display: 'grid',
              placeItems: 'center',
              // Rojo = está entrando audio (la regla de colores de la casa).
              background: escuchando ? T.rec : T.fill,
              color: escuchando ? T.onRec : T.text,
              cursor: 'pointer',
            }}
          >
            {escuchando ? <Stop size={18} weight="fill" /> : <Microphone size={20} />}
          </button>
        ) : null}
        {/* Con el micrófono a la vista y la caja vacía, la flecha sobra (como en cualquier app de mensajes). */}
        {dictado && !texto.trim() ? null : <button
          type="submit"
          aria-label="Enviar"
          disabled={!texto.trim()}
          className="daw-press"
          style={{
            appearance: 'none',
            border: 'none',
            width: 40,
            height: 40,
            borderRadius: 20,
            display: 'grid',
            placeItems: 'center',
            background: texto.trim() ? T.text : T.fill,
            cursor: texto.trim() ? 'pointer' : 'default',
          }}
        >
          <ArrowUp size={20} weight="bold" color={texto.trim() ? 'currentColor' : T.faint} style={{ color: texto.trim() ? T.inverse : undefined }} />
        </button>}
      </div>
    </form>
  );

  if (verHistorial) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {cabecera}
        <div style={{ maxWidth: esPC ? 680 : undefined }}>
          <HistorialDeCharlas
            charlas={historial.charlas}
            biblioteca={biblioteca}
            onAbrir={abrirCharla}
            onBorrar={(c) => void historial.borrar(c.id)}
          />
          {!historial.charlas.length ? <p style={{ fontSize: 15, color: T.dim }}>Aún no has hablado con aura. Lo que le cuentes en Crear se queda aquí.</p> : null}
        </div>
      </div>
    );
  }

  // En el PC, dos columnas: la conversación a la izquierda y, a la derecha, lo que aura
  // va entendiendo (la ficha o el plan), fijo mientras bajas.
  if (esPC && crear.empezado) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {cabecera}
        {entrar}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) clamp(300px, 28vw, 400px)', gap: 'clamp(24px, 3vw, 48px)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, width: '100%', maxWidth: 680 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {deLaCharla}
              {charla}
              {avisos}
              <div ref={final} style={{ height: 8 }} />
            </div>
            {caja}
          </div>
          <aside
            aria-label="Lo que aura va entendiendo"
            style={{
              alignSelf: 'start',
              position: 'sticky',
              top: 0,
              maxHeight: 'calc(100dvh - 160px)',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              // Sitio para la sombra de la tarjeta, que el scroll recortaría.
              padding: 6,
              margin: -6,
            }}
          >
            {ficha}
            {plan}
            {!ficha && !plan ? (
              <Tarjeta style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, padding: 20 }}>
                <ObjetoEnPlato nombre="chat" tam={52} />
                <p style={{ fontSize: 12.5, fontWeight: 650, color: T.faint, letterSpacing: '0.02em' }}>ASÍ LA VOY ENTENDIENDO</p>
                <p style={{ fontSize: 15, lineHeight: 1.45, color: T.dim }}>
                  Mientras habláis, aquí sale lo que aura va entendiendo: el estilo, el ritmo, la voz y lo que cuesta. Nada se gasta sin que lo veas.
                </p>
              </Tarjeta>
            ) : null}
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {cabecera}
      {entrar}
      {!crear.empezado ? (
        <>
          {ocasiones}
          {ultimas}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {deLaCharla}
          {charla}
          {ficha}
          {plan}
          {avisos}
          {/* Hueco para que la caja de escribir, que flota encima, no tape el último botón. Y al bajar
              solo, se cuenta también la barra de abajo (`scrollMarginBottom`): sin eso, la ficha se
              quedaba a medias debajo de la caja y la barra (29-nov-2026). */}
          <div ref={final} style={{ height: 76, scrollMarginBottom: 'calc(var(--bm-flotante, 96px) + 8px)' }} />
        </div>
      )}
      {caja}
    </div>
  );
}

const VOZ: Record<string, string> = { femenina: 'Voz femenina', masculina: 'Voz masculina', duo: 'A dúo', coro: 'Con coro' };

/**
 * La receta que se va construyendo a la vista, turno a turno: lo que aura va
 * entendiendo (estilo, ánimo, ritmo, voz…) y lo que le pedirá a la IA, que se
 * puede tocar a mano. Víctor: «que vaya saliendo la receta, no en plan "hazla
 * ya"; que vaya diciendo: he entendido que quieres algo así, con este ritmito».
 */
function FichaViva({ crear, onHacer }: { crear: EstadoCrear; onHacer: (boceto?: boolean) => Promise<void> }) {
  const r = crear.receta!;
  const [editando, setEditando] = useState(false);
  const [tecnico, setTecnico] = useState(false);
  const f = crear.ficha ?? {};
  const filas: [string, string][] = [
    ...(crear.titulo ? ([['Título', crear.titulo]] as [string, string][]) : []),
    ['Qué', r.tipo === 'paisaje' ? `Paisaje · ${duracionLegible(r.duracionSeg)}` : 'Canción'],
    ...(r.estilo ? ([['Estilo', r.estilo]] as [string, string][]) : []),
    ...(f.animo ? ([['Ánimo', f.animo]] as [string, string][]) : []),
    ...(r.bpm ? ([['Ritmo', [`${r.bpm} BPM`, tempoEnPalabras(r)].filter(Boolean).join(' · ')]] as [string, string][]) : []),
    ...(f.tonalidad ? ([['Tonalidad', f.tonalidad]] as [string, string][]) : []),
    ...(f.instrumentos?.length ? ([['Instrumentos', f.instrumentos.join(', ')]] as [string, string][]) : []),
    ...(r.tipo !== 'paisaje'
      ? ([['Voz', r.conVoz ? [r.voz ? VOZ[r.voz] : 'Con voz', r.idioma ? IDIOMA[r.idioma] ?? r.idioma : null].filter(Boolean).join(' · ') : 'Instrumental']] as [string, string][])
      : []),
    ...(r.tema ? ([['De qué habla', r.tema]] as [string, string][]) : []),
    ...(r.letra ? ([['Letra', r.letra]] as [string, string][]) : []),
    ...(f.estructura ? ([['Estructura', f.estructura]] as [string, string][]) : []),
  ];
  const campo = { width: '100%', border: 'none', outline: 'none', background: T.fill, borderRadius: 14, padding: '10px 12px', fontSize: 15, lineHeight: 1.45, color: T.text, resize: 'vertical' as const, fontFamily: 'inherit' };
  return (
    <Tarjeta style={{ display: 'flex', flexDirection: 'column', gap: 12, opacity: crear.pensando ? 0.7 : 1, transition: 'opacity 200ms' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ObjetoEnPlato nombre={r.tipo === 'paisaje' ? 'paisaje' : objetoDeMomento(r.momento)} tam={48} />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 12.5, fontWeight: 650, color: T.faint, letterSpacing: '0.02em' }}>{crear.listo ? 'LISTA PARA HACER' : 'ASÍ LA VOY ENTENDIENDO'}</p>
          <p style={{ fontSize: 16, lineHeight: 1.35, fontWeight: 550 }}>{crear.resumen}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 6 }}>
        {filas.map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: 12, fontSize: 14.5, lineHeight: 1.4 }}>
            <span style={{ width: 96, flex: 'none', color: T.faint }}>{k}</span>
            <span style={{ minWidth: 0 }}>{v}</span>
          </div>
        ))}
      </div>

      {editando ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: 13, color: T.dim }}>Lo que quieres, con tus palabras</label>
          <textarea rows={2} defaultValue={r.frase} onBlur={(e) => crear.afinar({ resumen: e.target.value })} style={campo} />
          <label style={{ fontSize: 13, color: T.dim }}>Estilo</label>
          <input defaultValue={r.estilo ?? ''} onBlur={(e) => crear.afinar({ estilo: e.target.value })} style={campo} />
          {r.conVoz ? (
            <>
              <label style={{ fontSize: 13, color: T.dim }}>Letra (si quieres que diga algo tal cual)</label>
              <textarea rows={3} defaultValue={r.letra ?? ''} onBlur={(e) => crear.afinar({ letra: e.target.value })} style={campo} />
            </>
          ) : null}
          <BotonSecundario onClick={() => setEditando(false)}>Hecho</BotonSecundario>
        </div>
      ) : null}

      {tecnico ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, color: T.dim }}>Lo que le llega a la IA (en inglés). Puedes reescribirlo.</label>
          <textarea rows={5} defaultValue={crear.descripcion ?? ''} placeholder="Sin encargo técnico todavía: se arma con la ficha." onBlur={(e) => crear.afinar({ descripcion: e.target.value })} style={{ ...campo, fontFamily: T.fontMono, fontSize: 13 }} />
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        {!editando ? (
          <button type="button" onClick={() => setEditando(true)} style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, fontSize: 14, color: T.dim, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>
            Tocarla a mano
          </button>
        ) : null}
        <button type="button" onClick={() => setTecnico((v) => !v)} style={{ appearance: 'none', border: 'none', background: 'none', padding: 0, fontSize: 14, color: T.dim, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>
          {tecnico ? 'Ocultar el encargo técnico' : 'Ver el encargo técnico'}
        </button>
      </div>

      {r.capas?.tono && r.capas.tono.hz < 200 ? (
        <p style={{ fontSize: 13, color: T.dim }}>El altavoz del móvil casi no da {r.capas.tono.hz} Hz: mejor con auriculares.</p>
      ) : null}
      {crear.listo || crear.fase === 'generando' ? (
        <BotonPrincipal creditos={crear.creditos} onClick={() => void onHacer()} disabled={crear.fase === 'generando' || crear.pensando}>
          {crear.fase === 'generando' ? (crear.avance ?? 'Un momento') : 'Hazla'}
        </BotonPrincipal>
      ) : (
        <>
          {crear.falta.length ? (
            <p style={{ fontSize: 14, color: T.dim, lineHeight: 1.4 }}>
              Aún me falta saber: {crear.falta.join(', ')}. Sigue contándome, o hazla ya y decido yo.
            </p>
          ) : null}
          {/* Mientras aura aún está entendiendo, hacerla es una opción, no la invitación. */}
          <BotonSecundario full creditos={crear.creditos} onClick={() => void onHacer()} disabled={crear.pensando}>
            Hazla ya con lo que hay
          </BotonSecundario>
        </>
      )}
      {r.tipo === 'cancion' ? (
        <BotonSecundario full creditos={crear.creditosBoceto} onClick={() => void onHacer(true)} disabled={crear.fase === 'generando' || crear.pensando}>
          Primero 30 segundos
        </BotonSecundario>
      ) : null}
    </Tarjeta>
  );
}

const IDIOMA: Record<string, string> = { es: 'en castellano', en: 'en inglés', ca: 'en catalán', pt: 'en portugués', fr: 'en francés', it: 'en italiano' };
