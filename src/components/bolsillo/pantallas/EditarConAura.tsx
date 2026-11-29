'use client';

/**
 * «Dile a aura qué le cambiarías», en la ficha de una canción (29-nov-2026, Víctor: «debería
 * poder editar una canción también mediante aura y prompting una ya creada»).
 *
 * Es la charla de Crear en pequeño, sembrada con la receta de la versión que tienes delante
 * (`lib/bolsillo/crear/editarConAura.ts`): escribes o dictas el cambio, aura contesta qué va a
 * hacer (o pregunta si no lo tiene claro) y la nueva versión se hace con un toque, con su precio
 * en el botón. Nada se gasta antes.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Microphone, Stop } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { aplicarSalidaDeCharla, type MensajeDeCharla } from '@/lib/bolsillo/crear/charla';
import { pedirCharla } from '@/lib/bolsillo/crear/pedirCharla';
import { cambioDe, estadoDesdeReceta, pedidoDeCambio, recetaEditada } from '@/lib/bolsillo/crear/editarConAura';
import type { EstadoConversacion } from '@/lib/bolsillo/crear/conversacion';
import { creditosDeReceta } from '@/lib/bolsillo/precios';
import { crearDictado, reconocedorDelNavegador } from '@/lib/bolsillo/voz/dictado';
import type { Receta } from '@/lib/bolsillo/tipos';
import { BotonPrincipal, BotonSecundario, Chip } from '../kit';
import { AvatarAura } from '../marca';

export function EditarConAura({
  receta,
  falso,
  conCuenta,
  bloqueado,
  onHacer,
}: {
  /** La receta de la versión que tienes delante. */
  receta: Receta;
  falso: boolean;
  /** Sin cuenta de aura no hay charla: se dice, en vez de un «no ha podido pensarlo». */
  conCuenta: boolean;
  /** Mientras se hace otra versión no se pide nada más. */
  bloqueado: boolean;
  /** Hace la versión nueva (cobra). Si falla, lanza con el motivo. */
  onHacer: (receta: Receta, cambio: string) => Promise<void>;
}) {
  const [texto, setTexto] = useState('');
  const [historial, setHistorial] = useState<MensajeDeCharla[]>([]);
  const [estado, setEstado] = useState<EstadoConversacion | null>(null);
  const [instrucciones, setInstrucciones] = useState<string[]>([]);
  const [respuesta, setRespuesta] = useState<string | null>(null);
  const [chips, setChips] = useState<string[]>([]);
  const [pensando, setPensando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  // Si cambias de versión, la charla empieza de cero sobre la que ahora tienes delante.
  const huella = JSON.stringify(receta);
  useEffect(() => {
    setHistorial([]);
    setEstado(null);
    setInstrucciones([]);
    setRespuesta(null);
    setChips([]);
    setAviso(null);
  }, [huella]);

  const decir = async (frase: string) => {
    const limpio = frase.replace(/\s+/g, ' ').trim();
    if (!limpio || pensando) return;
    if (!conCuenta) {
      setAviso('Entra con tu cuenta de aura para pedírselo: así te entiende con tus palabras.');
      return;
    }
    const base = estado ?? estadoDesdeReceta(receta);
    const turno: MensajeDeCharla = { de: 'tu', texto: historial.length ? limpio : pedidoDeCambio(limpio) };
    const nuevo = [...historial, turno];
    setHistorial(nuevo);
    setInstrucciones((xs) => [...xs, limpio]);
    setTexto('');
    setPensando(true);
    setAviso(null);
    try {
      const salida = await pedirCharla(nuevo, base);
      if (!salida) {
        setAviso('aura no ha podido pensarlo ahora. Vuelve a probar en un momento.');
        setHistorial(historial);
        setInstrucciones((xs) => xs.slice(0, -1));
        return;
      }
      setEstado(aplicarSalidaDeCharla(base, salida));
      setHistorial([...nuevo, { de: 'aura', texto: salida.respuesta }]);
      setRespuesta(salida.respuesta);
      setChips(salida.chips.filter((c) => !/^haz(la|lo)\b/i.test(c)).slice(0, 4));
    } finally {
      setPensando(false);
    }
  };
  const decirRef = useRef(decir);
  decirRef.current = decir;

  // Dictado del navegador, como en Crear: lo que oye se escribe y, al callarte, se manda.
  const [escuchando, setEscuchando] = useState(false);
  const dictado = useMemo(() => {
    const C = reconocedorDelNavegador();
    if (!C) return null;
    return crearDictado(C, {
      alOir: (t) => setTexto(t),
      alTerminar: (t) => {
        setEscuchando(false);
        if (t) void decirRef.current(t);
      },
      alFallar: (m) => {
        setEscuchando(false);
        setAviso(m);
      },
    });
  }, []);
  useEffect(() => () => dictado?.cancelar(), [dictado]);

  const propuesta = estado ? recetaEditada(receta, estado, { falso }) : null;
  const creditos = propuesta ? creditosDeReceta(propuesta) : 0;
  const [haciendo, setHaciendo] = useState(false);
  const hacer = async () => {
    if (!propuesta || haciendo) return;
    setHaciendo(true);
    setAviso(null);
    try {
      await onHacer(propuesta, cambioDe(instrucciones));
      setHistorial([]);
      setEstado(null);
      setInstrucciones([]);
      setRespuesta(null);
      setChips([]);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'No ha salido. Prueba otra vez.');
    } finally {
      setHaciendo(false);
    }
  };
  const empezarDeNuevo = () => {
    dictado?.cancelar();
    setEscuchando(false);
    setHistorial([]);
    setEstado(null);
    setInstrucciones([]);
    setRespuesta(null);
    setChips([]);
    setAviso(null);
  };

  const ocupado = pensando || haciendo || bloqueado;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (escuchando) {
            dictado?.cancelar();
            setEscuchando(false);
          }
          void decir(texto);
        }}
        className="bm-cristal"
        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 6, paddingLeft: 16, borderRadius: 26 }}
      >
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={escuchando ? 'Te escucho…' : historial.length ? 'Contesta a aura o pide otra cosa' : 'Dile a aura qué le cambiarías'}
          aria-label="Qué le cambiarías a esta canción"
          enterKeyHint="send"
          disabled={ocupado && !pensando}
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: 16, height: 40, color: T.text }}
        />
        {dictado && (escuchando || !texto.trim()) ? (
          <button
            type="button"
            onClick={() => {
              setAviso(null);
              if (escuchando) {
                dictado.parar();
                return;
              }
              setTexto('');
              setEscuchando(true);
              dictado.empezar();
            }}
            disabled={ocupado}
            aria-label={escuchando ? 'Parar de escuchar' : 'Decírselo hablando'}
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
        ) : (
          <button
            type="submit"
            disabled={!texto.trim() || ocupado}
            aria-label="Pedírselo a aura"
            className="daw-press"
            style={{
              appearance: 'none',
              border: 'none',
              width: 40,
              height: 40,
              borderRadius: 20,
              display: 'grid',
              placeItems: 'center',
              background: T.text,
              color: T.inverse,
              opacity: !texto.trim() || ocupado ? 0.4 : 1,
              cursor: 'pointer',
            }}
          >
            <ArrowUp size={20} weight="bold" />
          </button>
        )}
      </form>

      {pensando ? (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-live="polite" aria-label="aura está pensando">
          <AvatarAura tam={30} />
          <span className="bm-papel" style={{ padding: '11px 15px', borderRadius: '18px 18px 18px 6px', display: 'inline-flex', gap: 5 }}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="daw-blink" style={{ width: 7, height: 7, borderRadius: 4, background: T.faint, animationDelay: `${i * 180}ms` }} />
            ))}
          </span>
        </div>
      ) : respuesta ? (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-live="polite">
          <AvatarAura tam={30} />
          <p className="bm-papel" style={{ padding: '10px 14px', borderRadius: '18px 18px 18px 6px', fontSize: 15, lineHeight: 1.4, color: T.text }}>
            {respuesta}
          </p>
        </div>
      ) : null}

      {!pensando && chips.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {chips.map((c) => (
            <Chip key={c} disabled={ocupado} onClick={() => void decir(c)}>
              {c}
            </Chip>
          ))}
        </div>
      ) : null}

      {propuesta && !pensando ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <BotonPrincipal creditos={falso ? undefined : creditos} onClick={() => void hacer()} disabled={ocupado}>
            {haciendo ? 'Haciéndola…' : 'Hazla así'}
          </BotonPrincipal>
          <BotonSecundario onClick={empezarDeNuevo}>Dejarla como está</BotonSecundario>
        </div>
      ) : null}

      {aviso ? <p role="status" style={{ fontSize: 13, color: T.dim, marginLeft: 4 }}>{aviso}</p> : null}
    </div>
  );
}
