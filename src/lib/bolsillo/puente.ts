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
 * Acotado a lo que usa bolsillo: crear música, mirar cómo va, leer el saldo y
 * la portada de una canción (`image`, con el modelo y el formato fijados aquí).
 * Cualquier otra op de `/api/fal` no pasa por aquí. La charla de Crear ya no
 * va a aura Studio (no contestaba a tiempo): la hace `charlaServidor.ts`.
 */

import { apuntarEncargo, encargoValido, leerEncargo } from './encargos';

/** El modelo de las portadas (GPT Image 2.5 por fal, 0,07 € → 6 créditos). Lo pone el puente, no el navegador. */
export const MODELO_DE_PORTADA = 'gpt-image-2.5-flare-fal';

export const OPS_DEL_PUENTE: ReadonlySet<string> = new Set(['music', 'job-status', 'image', 'encargo']);

/**
 * La portada: del navegador solo se acepta el texto. El modelo, el formato y
 * la calidad los pone el puente, y nada de referencias ni de cola: así no se
 * convierte en una puerta para generar cualquier imagen con cualquier modelo.
 */
export function cuerpoDePortada(cuerpo: unknown): { op: 'image'; prompt: string; model: string; aspectRatio: '1:1' } | null {
  const prompt = cuerpo && typeof cuerpo === 'object' ? (cuerpo as { prompt?: unknown }).prompt : undefined;
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 1200) return null;
  return { op: 'image', prompt: prompt.trim(), model: MODELO_DE_PORTADA, aspectRatio: '1:1' };
}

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
  /** Para los tests: quien habla con Firestore (los encargos). */
  pedirFirestore?: typeof fetch;
}

/** Reenvía a aura Studio y devuelve lo que conteste, tal cual (estado y JSON). Nunca lanza. */
export async function reenviarAAuraStudio(r: Reenvio): Promise<Response> {
  const autorizacion = autorizacionValida(r.autorizacion);
  if (!autorizacion) return json(401, { error: 'Entra con tu cuenta de aura para crear.' });
  if (r.que === 'fal') {
    const op = r.cuerpo && typeof r.cuerpo === 'object' ? (r.cuerpo as { op?: unknown }).op : undefined;
    if (typeof op !== 'string' || !OPS_DEL_PUENTE.has(op)) return json(400, { error: 'Eso no se pide desde aura Music.' });
  }
  const token = autorizacion.replace(/^Bearer\s+/, '');
  // «¿Qué pasó con mi canción?»: lo que aura Studio contestó, apuntado en tu cuenta (`encargos.ts`).
  if (r.que === 'fal' && (r.cuerpo as { op?: unknown }).op === 'encargo') {
    const encargo = encargoValido((r.cuerpo as { encargo?: unknown }).encargo);
    if (!encargo) return json(400, { error: 'Ese encargo no se entiende.' });
    const lectura = await leerEncargo(token, encargo, r.pedirFirestore);
    return lectura ? json(200, lectura) : json(502, { error: 'No puedo mirar ahora cómo va. Vuelve a probar en un momento.' });
  }
  let cuerpo: unknown = r.cuerpo;
  // Una canción se apunta con su encargo; a aura Studio no le llega (no es suyo).
  let encargo: string | null = null;
  if (r.que === 'fal' && (r.cuerpo as { op?: unknown }).op === 'music') {
    const { encargo: e, ...resto } = r.cuerpo as { encargo?: unknown };
    encargo = encargoValido(e);
    cuerpo = resto;
  }
  // Lo que contestó aura Studio, apuntado en la cuenta aunque el móvil ya no esté esperando.
  const apuntar = async (status: number, texto: string) => {
    if (encargo) await apuntarEncargo({ token, encargo, status, cuerpo: texto, pedir: r.pedirFirestore });
  };
  if (r.que === 'fal' && (r.cuerpo as { op?: unknown }).op === 'image') {
    cuerpo = cuerpoDePortada(r.cuerpo);
    if (!cuerpo) return json(400, { error: 'Esa portada no se entiende.' });
  }
  const base = r.base ?? urlDeAuraStudioServidor();
  const destino = r.que === 'fal' ? `${base}/api/fal` : `${base}/api/admin?action=saldo`;
  const conCuerpo = r.que !== 'saldo';
  const pedir = r.pedir ?? fetch;
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), r.esperaMs ?? 295_000);
  try {
    const respuesta = await pedir(destino, {
      method: conCuerpo ? 'POST' : 'GET',
      headers: { Authorization: autorizacion, Accept: 'application/json', ...(conCuerpo ? { 'Content-Type': 'application/json' } : {}) },
      ...(conCuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      cache: 'no-store',
      redirect: 'follow',
      signal: corte.signal,
    });
    const texto = await respuesta.text();
    // Para ver en los registros de Vercel si algo falla: solo qué y el código, nunca datos de nadie.
    if (!respuesta.ok) console.warn(`[puente] ${r.que} → aura Studio ${respuesta.status}`);
    await apuntar(respuesta.status, texto || '{}');
    return new Response(texto || '{}', {
      status: respuesta.status,
      headers: { 'Content-Type': respuesta.headers.get('content-type') ?? 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    console.warn(`[puente] ${r.que} → sin respuesta de aura Studio${corte.signal.aborted ? ' (tiempo agotado)' : ''}`);
    const fallo = corte.signal.aborted
      ? { status: 504, error: 'aura ha tardado demasiado en contestar. Vuelve a probar en un rato.' }
      : { status: 502, error: 'aura Studio no contesta ahora. Vuelve a probar en un momento.' };
    await apuntar(fallo.status, JSON.stringify({ error: fallo.error }));
    return json(fallo.status, { error: fallo.error });
  } finally {
    clearTimeout(reloj);
  }
}

/** Solo mensajes de texto, alternos y cortos: nada de herramientas ni de otro sistema. */
export function mensajesDeLaCharla(cuerpo: unknown): { role: 'user' | 'assistant'; content: string }[] | null {
  const lista = cuerpo && typeof cuerpo === 'object' ? (cuerpo as { mensajes?: unknown }).mensajes : undefined;
  // El navegador manda los últimos 12 turnos (`mensajesParaElModelo`): más es otra cosa.
  if (!Array.isArray(lista) || !lista.length || lista.length > 14) return null;
  const salida: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of lista) {
    const role = m && typeof m === 'object' ? (m as { role?: unknown }).role : undefined;
    const content = m && typeof m === 'object' ? (m as { content?: unknown }).content : undefined;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) return null;
    salida.push({ role, content: content.slice(0, 1500) });
  }
  return salida[0].role === 'user' && salida[salida.length - 1].role === 'user' ? salida : null;
}
