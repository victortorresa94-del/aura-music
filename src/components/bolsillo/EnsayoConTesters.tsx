'use client';

/**
 * El ensayo con testers simulados, solo para el equipo de aura: catorce personas
 * inventadas hablan con aura por el mismo camino que la app y se mira lo que
 * recibiría la IA de música (`src/lib/bolsillo/testers/`). Corre en el servidor
 * con la clave de Claude de la charla; tarda unos minutos y gasta un poco de API.
 */

import { useEffect, useState } from 'react';
import { Check, X } from '@phosphor-icons/react';
import { T } from '@/components/daw/theme';
import { obtenerToken } from '@/lib/bolsillo/cuenta';
import type { ResumenTester } from '@/lib/bolsillo/testers/servidor';
import { Aviso, BotonSecundario, Seccion } from './kit';

interface Resultado {
  informe: string;
  resumen: ResumenTester[];
  sinTerminar: string[];
}

async function pedir(metodo: 'GET' | 'POST', cuerpo?: unknown): Promise<Response | null> {
  const token = await obtenerToken().catch(() => null);
  if (!token) return null;
  return fetch('/api/testers', {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
    ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
  }).catch(() => null);
}

export function EnsayoConTesters() {
  const [puede, setPuede] = useState(false);
  const [lanzado, setLanzado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let vivo = true;
    void pedir('GET').then(async (r) => {
      const d = r?.ok ? ((await r.json().catch(() => null)) as { puede?: boolean } | null) : null;
      if (vivo) setPuede(d?.puede === true);
    });
    return () => {
      vivo = false;
    };
  }, []);

  if (!puede) return null;

  const lanzar = async () => {
    setLanzado(true);
    setError(null);
    setResultado(null);
    const r = await pedir('POST', {});
    const d = r ? ((await r.json().catch(() => null)) as (Resultado & { error?: string }) | null) : null;
    setLanzado(false);
    if (!r || !r.ok || !d?.resumen) {
      setError(d?.error ?? 'El ensayo no ha terminado. Mira la conexión y vuelve a probar.');
      return;
    }
    setResultado(d);
  };

  const bien = resultado?.resumen.filter((x) => x.bien).length ?? 0;
  return (
    <Seccion titulo="Ensayo con testers simulados">
      <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.45 }}>
        Catorce personas inventadas (con prisa, técnicas, en inglés, que no saben de música) hablan con aura y piden su canción. Se comprueba si lo
        que recibiría la IA respeta lo que pidieron. Tarda unos tres minutos y gasta unos céntimos de Claude. No genera canciones.
      </p>
      <BotonSecundario full onClick={() => void lanzar()} disabled={lanzado}>
        {lanzado ? 'Los testers están hablando con aura…' : 'Lanzar el ensayo'}
      </BotonSecundario>
      {error ? <Aviso>{error}</Aviso> : null}
      {resultado ? (
        <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ fontSize: 15, color: T.text, fontWeight: 600 }}>
            {bien} de {resultado.resumen.length} sin fallos{resultado.sinTerminar.length ? ` · ${resultado.sinTerminar.length} sin terminar a tiempo` : ''}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {resultado.resumen.map((x) => (
              <li key={x.id} style={{ fontSize: 14, lineHeight: 1.4 }}>
                <span style={{ fontWeight: 600, color: T.text, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {x.bien ? <Check size={16} aria-label="Sin fallos" /> : <X size={16} aria-label="Con fallos" />} {x.nombre}
                  {x.nota !== null ? ` · ${x.nota}/10` : ''}
                </span>
                {x.problemas.map((p, i) => (
                  <span key={i} style={{ display: 'block', color: T.dim }}>
                    {p}
                  </span>
                ))}
              </li>
            ))}
          </ul>
          <BotonSecundario
            onClick={() => {
              void navigator.clipboard?.writeText(resultado.informe).then(() => setCopiado(true));
            }}
          >
            {copiado ? 'Informe copiado' : 'Copiar el informe entero'}
          </BotonSecundario>
        </div>
      ) : null}
    </Seccion>
  );
}
