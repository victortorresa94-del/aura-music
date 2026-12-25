'use client';

/**
 * «Cambia solo una parte», en la ficha de una versión hecha con Lyria 4 (25-dic-2026).
 *
 * Los demás retoques hacen la canción otra vez entera; este toca un trozo, un instrumento, la letra o el final y deja lo demás
 * como suena (`lib/bolsillo/crear/unaParte.ts`). Sale una versión nueva y la de ahora se queda.
 */

import { useState } from 'react';
import { T } from '@/components/daw/theme';
import { QUE_SE_CAMBIA, ordenDeCambio, type QueSeCambia } from '@/lib/bolsillo/crear/unaParte';
import { BotonPrincipal, Chip } from '../kit';

export function CambiarUnaParte({
  creditos,
  bloqueado,
  onHacer,
}: {
  creditos: number;
  bloqueado: boolean;
  /** Hace la versión nueva (cobra). Si falla, lanza con el motivo. */
  onHacer: (orden: string, texto: string) => Promise<void>;
}) {
  const [que, setQue] = useState<QueSeCambia>('trozo');
  const [texto, setTexto] = useState('');
  const [haciendo, setHaciendo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const pista = QUE_SE_CAMBIA.find((q) => q.id === que)?.pista;

  const hacer = async () => {
    if (haciendo || !texto.trim()) return;
    const orden = ordenDeCambio(que, texto);
    if (!orden) {
      setAviso('Dilo sin nombrar a un artista ni hablar de salud, solo cómo tiene que sonar.');
      return;
    }
    setHaciendo(true);
    setAviso(null);
    try {
      await onHacer(orden, texto);
      setTexto('');
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'No ha salido. Prueba otra vez.');
    } finally {
      setHaciendo(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
      <p style={{ fontSize: 13, color: T.faint }}>Cambia solo una parte y deja lo demás como suena</p>
      <div role="group" aria-label="Qué parte cambias" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {QUE_SE_CAMBIA.map((q) => (
          <Chip key={q.id} elegido={q.id === que} disabled={haciendo || bloqueado} onClick={() => setQue(q.id)}>
            {q.nombre}
          </Chip>
        ))}
      </div>
      <textarea
        className="bm-papel"
        rows={2}
        maxLength={400}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={pista}
        aria-label="Qué quieres que cambie"
        disabled={haciendo || bloqueado}
        style={{ width: '100%', boxSizing: 'border-box', resize: 'none', border: 'none', outline: 'none', borderRadius: 18, padding: '12px 16px', fontSize: 16, lineHeight: 1.4, fontFamily: 'inherit', color: T.text }}
      />
      {texto.trim() ? (
        <BotonPrincipal creditos={creditos} onClick={() => void hacer()} disabled={haciendo || bloqueado}>
          {haciendo ? 'Cambiándola…' : 'Cambia solo eso'}
        </BotonPrincipal>
      ) : null}
      {aviso ? <p role="status" style={{ fontSize: 13, color: T.dim, marginLeft: 4 }}>{aviso}</p> : null}
    </div>
  );
}
