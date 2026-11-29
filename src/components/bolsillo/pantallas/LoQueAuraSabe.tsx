'use client';

/**
 * «Lo que aura sabe de tu música», dentro de Tu cuenta: cada cosa que ha
 * aprendido con su origen (lo dijiste tú o lo dedujo de lo que haces) y un
 * botón para borrarla; lo que solo sospecha, con «Sí, es así» y «No». Como el
 * cerebro del productor del estudio: un cerebro que no puedes revisar no es tuyo.
 *
 * Borrar pide un segundo toque: lo que borras se veta y no vuelve solo.
 *
 * Reglas de la casa: tokens `T.*`, el kit de bolsillo, nada de rojo.
 */

import { useState, type CSSProperties } from 'react';
import { X } from '@phosphor-icons/react';
import { T, haptic } from '@/components/daw/theme';
import type { CosaQueSabe, LoQueHaces } from '@/lib/bolsillo/cerebro/cerebro';
import { useCerebroMusical } from '@/hooks/bolsillo/useCerebroMusical';
import { BotonSecundario, Chip, FilaChips, Seccion, Tarjeta } from '../kit';

const dim: CSSProperties = { fontSize: 15, color: T.dim, lineHeight: 1.45 };
const subtitulo: CSSProperties = { fontSize: 15, fontWeight: 600, color: T.text, marginTop: 6 };

function Borrar({ texto, pidiendo, onPedir, onBorrar }: { texto: string; pidiendo: boolean; onPedir: () => void; onBorrar: () => void }) {
  const base: CSSProperties = {
    appearance: 'none',
    border: 'none',
    background: 'none',
    font: 'inherit',
    color: T.dim,
    cursor: 'pointer',
    minHeight: 44,
    minWidth: 44,
    display: 'grid',
    placeItems: 'center',
    borderRadius: 12,
    flexShrink: 0,
  };
  if (pidiendo) {
    return (
      <button
        type="button"
        className="daw-press"
        onClick={() => {
          haptic(10);
          onBorrar();
        }}
        aria-label={`Sí, borrar «${texto}»`}
        style={{ ...base, padding: '0 12px', color: T.text, fontSize: 14, fontWeight: 600, background: T.fill }}
      >
        Borrar
      </button>
    );
  }
  return (
    <button type="button" className="daw-press" onClick={onPedir} aria-label={`Borrar «${texto}»`} style={base}>
      <X size={18} weight="bold" />
    </button>
  );
}

function Grupo({
  titulo,
  cosas,
  pidiendo,
  setPidiendo,
  borrar,
}: {
  titulo: string;
  cosas: CosaQueSabe[];
  pidiendo: string | null;
  setPidiendo: (clave: string | null) => void;
  borrar: (clave: string) => void;
}) {
  if (!cosas.length) return null;
  return (
    <>
      <h3 style={subtitulo}>{titulo}</h3>
      <Tarjeta style={{ padding: '4px 8px 4px 16px' }}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {cosas.map((c, i) => (
            <li
              key={c.clave}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 56,
                padding: '6px 0',
                borderTop: i ? `1px solid ${T.rowLine}` : 'none',
              }}
            >
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 550, color: T.text, lineHeight: 1.35 }}>{c.texto}</span>
                <span style={{ fontSize: 13, color: T.dim, lineHeight: 1.35 }}>{c.detalle}</span>
              </span>
              <Borrar
                texto={c.texto}
                pidiendo={pidiendo === c.clave}
                onPedir={() => setPidiendo(c.clave)}
                onBorrar={() => {
                  setPidiendo(null);
                  borrar(c.clave);
                }}
              />
            </li>
          ))}
        </ul>
      </Tarjeta>
    </>
  );
}

const veces = (n: number, una: string, varias: string) => (n === 1 ? una : varias.replace('{n}', String(n)));

/** «Te has quedado 4 canciones, has retocado 3…»: el cajón de lo que haces, en una frase. */
function fraseDeLoQueHaces(h: LoQueHaces): string {
  const partes: string[] = [];
  if (h.quedadas) partes.push(veces(h.quedadas, 'te has quedado 1 canción', 'te has quedado {n} canciones'));
  if (h.retoques) partes.push(veces(h.retoques, 'has retocado 1', 'has retocado {n}'));
  if (h.descartes) partes.push(veces(h.descartes, 'has descartado 1', 'has descartado {n}'));
  if (h.escuchas) partes.push(veces(h.escuchas, 'has escuchado 1 vez', 'has escuchado {n} veces'));
  if (h.enteras) partes.push(veces(h.enteras, '1 entera', '{n} enteras'));
  if (h.saltos) partes.push(veces(h.saltos, 'has saltado 1', 'has saltado {n}'));
  if (h.charlas) partes.push(veces(h.charlas, 'has hablado con aura 1 vez', 'has hablado con aura {n} veces'));
  if (!partes.length) return '';
  const frase = partes.join(', ');
  return `${frase.charAt(0).toUpperCase()}${frase.slice(1)}.`;
}

export function LoQueAuraSabe() {
  const cerebro = useCerebroMusical();
  const [pidiendo, setPidiendo] = useState<string | null>(null);
  const [verDormidas, setVerDormidas] = useState(false);
  const [olvidar, setOlvidar] = useState<'haces' | 'todo' | null>(null);
  const v = cerebro.vista;

  return (
    <Seccion titulo="Lo que aura sabe de tu música">
      <p style={dim}>Lo va aprendiendo de lo que pides y de lo que haces, y lo usa para preguntarte menos. Vive en este móvil. Lo que borras no vuelve.</p>
      {!v && cerebro.error ? (
        <p style={dim} role="status">
          {cerebro.error}
        </p>
      ) : !v ? (
        <p style={dim} aria-busy="true">
          Mirando…
        </p>
      ) : v.vacio ? (
        <Tarjeta>
          <p style={dim}>Todavía no sabe nada de ti. Pide algo en Crear y quédate lo que te guste: a la segunda ya pregunta menos.</p>
        </Tarjeta>
      ) : (
        <>
          {v.propuestas.length ? (
            <>
              <h3 style={subtitulo}>¿Es así?</h3>
              {v.propuestas.slice(0, 6).map((p) => (
                <Tarjeta key={p.clave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 550, color: T.text, lineHeight: 1.35 }}>{p.pregunta}</span>
                    <span style={{ fontSize: 13, color: T.dim }}>{p.detalle}</span>
                  </span>
                  <FilaChips>
                    <Chip onClick={() => void cerebro.confirmar(p.clave)}>Sí, es así</Chip>
                    <Chip onClick={() => void cerebro.rechazar(p.clave)}>No</Chip>
                  </FilaChips>
                </Tarjeta>
              ))}
            </>
          ) : null}

          <Grupo titulo="Lo que te gusta" cosas={v.gustos} pidiendo={pidiendo} setPidiendo={setPidiendo} borrar={(c) => void cerebro.borrar(c)} />
          <Grupo titulo="Lo que no quieres nunca" cosas={v.nunca} pidiendo={pidiendo} setPidiendo={setPidiendo} borrar={(c) => void cerebro.borrar(c)} />
          <Grupo titulo="Tus momentos" cosas={v.momentos} pidiendo={pidiendo} setPidiendo={setPidiendo} borrar={(c) => void cerebro.borrar(c)} />
          <Grupo titulo="Lo que ha visto en lo que haces" cosas={v.lecciones} pidiendo={pidiendo} setPidiendo={setPidiendo} borrar={(c) => void cerebro.borrar(c)} />

          {v.dormidas.length ? (
            <>
              <BotonSecundario onClick={() => setVerDormidas((x) => !x)}>
                {verDormidas ? 'Esconder lo dormido' : veces(v.dormidas.length, 'Ver 1 cosa dormida', 'Ver {n} cosas dormidas')}
              </BotonSecundario>
              {verDormidas ? (
                <>
                  <p style={{ ...dim, fontSize: 14 }}>Lleva 90 días sin salir: no se usa, pero se despierta si vuelve a pasar.</p>
                  <Grupo titulo="Dormido" cosas={v.dormidas} pidiendo={pidiendo} setPidiendo={setPidiendo} borrar={(c) => void cerebro.borrar(c)} />
                </>
              ) : null}
            </>
          ) : null}

          {fraseDeLoQueHaces(v.haces) ? (
            <>
              <h3 style={subtitulo}>Lo que haces</h3>
              <p style={dim}>{fraseDeLoQueHaces(v.haces)}</p>
            </>
          ) : null}

          {olvidar ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p style={{ ...dim, color: T.text }}>
                {olvidar === 'haces'
                  ? 'Olvida lo que te quedas, retocas, escuchas y descartas. Lo que le has dicho se queda.'
                  : 'Olvida todo lo que sabe de tu música. Lo que ya le dijiste que no sigue sin volver.'}
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <BotonSecundario full onClick={() => setOlvidar(null)}>
                  No
                </BotonSecundario>
                <BotonSecundario
                  full
                  onClick={() => {
                    const que = olvidar;
                    setOlvidar(null);
                    void (que === 'haces' ? cerebro.olvidarLoQueHaces() : cerebro.olvidarTodo());
                  }}
                >
                  Sí, olvídalo
                </BotonSecundario>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <BotonSecundario onClick={() => setOlvidar('haces')}>Olvidar lo que he hecho</BotonSecundario>
              <BotonSecundario onClick={() => setOlvidar('todo')}>Olvidarlo todo</BotonSecundario>
            </div>
          )}
        </>
      )}
    </Seccion>
  );
}
