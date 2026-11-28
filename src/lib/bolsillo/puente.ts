/**
 * El puente a aura Studio, en el SERVIDOR de aura Music.
 *
 * aura Studio solo deja que lo llame su propia web (`Access-Control-Allow-Origin:
 * https://aurastudio.cat`), así que el navegador de aura Music no puede pedirle
 * nada directamente: el CORS corta la petición antes de salir (28-nov-2026, «le
 * doy a crear y me sale "No llego a aura" enseguida»). De servidor a servidor no
 * hay CORS: el navegador llama a `/api/aura-studio/*` (misma web) y esto lo
 * reenvía con la MISMA sesión de quien pide (su token de Firebase). Aquí no hay
 * ninguna clave: aura Studio comprueba el token, cobra del monedero y pone sus
 * frenos como siempre.
 *
 * Acotado a lo que usa bolsillo: crear música, mirar cómo va y leer el saldo.
 * Cualquier otra op de `/api/fal` no pasa por aquí.
 */

export const OPS_DEL_PUENTE: ReadonlySet<string> = new Set(['music', 'job-status']);

/** Dónde está aura Studio, visto desde el servidor. */
export function urlDeAuraStudioServidor(): string {
  const v = process.env.AURA_STUDIO_URL?.trim() || process.env.NEXT_PUBLIC_AURA_STUDIO_URL?.trim();
  return (v || 'https://aurastudio.cat').replace(/\/+$/, '');
}

const json = (status: number, datos: unknown) =>
  new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** Solo un `Bearer <token>`: nada de cookies ni de otras cabeceras viaja a aura Studio. */
export function autorizacionValida(cabecera: string | null): string | null {
  const v = cabecera?.trim() ?? '';
  return /^Bearer\s+[\w.-]{20,}$/.test(v) ? v : null;
}

export interface Reenvio {
  /** `fal` (POST con su cuerpo) o `saldo` (GET). */
  que: 'fal' | 'saldo';
  autorizacion: string | null;
  cuerpo?: unknown;
  pedir?: typeof fetch;
  base?: string;
  esperaMs?: number;
}

/** Reenvía a aura Studio y devuelve lo que conteste, tal cual (estado y JSON). Nunca lanza. */
export async function reenviarAAuraStudio(r: Reenvio): Promise<Response> {
  const autorizacion = autorizacionValida(r.autorizacion);
  if (!autorizacion) return json(401, { error: 'Entra con tu cuenta de aura para crear.' });
  if (r.que === 'fal') {
    const op = r.cuerpo && typeof r.cuerpo === 'object' ? (r.cuerpo as { op?: unknown }).op : undefined;
    if (typeof op !== 'string' || !OPS_DEL_PUENTE.has(op)) return json(400, { error: 'Eso no se pide desde aura Music.' });
  }
  const base = r.base ?? urlDeAuraStudioServidor();
  const destino = r.que === 'fal' ? `${base}/api/fal` : `${base}/api/admin?action=saldo`;
  const pedir = r.pedir ?? fetch;
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), r.esperaMs ?? 295_000);
  try {
    const respuesta = await pedir(destino, {
      method: r.que === 'fal' ? 'POST' : 'GET',
      headers: { Authorization: autorizacion, Accept: 'application/json', ...(r.que === 'fal' ? { 'Content-Type': 'application/json' } : {}) },
      ...(r.que === 'fal' ? { body: JSON.stringify(r.cuerpo) } : {}),
      cache: 'no-store',
      redirect: 'follow',
      signal: corte.signal,
    });
    const texto = await respuesta.text();
    return new Response(texto || '{}', {
      status: respuesta.status,
      headers: { 'Content-Type': respuesta.headers.get('content-type') ?? 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    if (corte.signal.aborted) return json(504, { error: 'aura ha tardado demasiado en contestar. Vuelve a probar en un rato.' });
    return json(502, { error: 'aura Studio no contesta ahora. Vuelve a probar en un momento.' });
  } finally {
    clearTimeout(reloj);
  }
}
