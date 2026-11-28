/**
 * La charla de Crear, en el SERVIDOR de aura Music: comprueba la sesión de aura
 * de quien pide y le pregunta a Claude con el texto del sistema de `charla.ts`.
 *
 * Por qué aquí y no por el chat de aura Studio (/api/aura): esa llamada no
 * contestaba en 45 s y la charla caía siempre a los botones (28-nov-2026, log
 * «[puente] charla → tiempo agotado»). La clave de Anthropic de aura Music ya
 * vive en el servidor (la usa el productor). Hasta que el chat de aura Studio
 * conteste, esta charla la paga aura Music y no el monedero: va con un tope por
 * persona y hora para que no se convierta en un chat gratis.
 */

import Anthropic from '@anthropic-ai/sdk';
import { SISTEMA_DE_LA_CHARLA } from './crear/charla';
import { autorizacionValida, mensajesDeLaCharla } from './puente';

/**
 * Sonnet y no Haiku: la queja de Víctor es justo que no entiende («que sea más inteligente, que
 * busque lo que en realidad quiere decir»). Un turno son ~2.000 tokens de entrada (el sistema va en
 * caché) y ~500 de salida: céntimos de céntimo.
 */
export const MODELO_CHARLA_SERVIDOR = process.env.BOLSILLO_CHARLA_MODELO || 'claude-sonnet-5-5';
/** Si el de arriba no existe en la cuenta (404), se prueba este y se avisa en el log. */
const MODELO_DE_RESERVA = 'claude-sonnet-4-6';
const TOPE_POR_HORA = 60;

const sesiones = new Map<string, { uid: string; hasta: number }>();
const usos = new Map<string, number[]>();

/** Comprueba el token de Firebase con la API de Google (la clave web es pública). uid o null. */
export async function uidDeLaSesion(token: string, pedir: typeof fetch = fetch): Promise<string | null> {
  const guardada = sesiones.get(token);
  if (guardada && guardada.hasta > Date.now()) return guardada.uid;
  const clave = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!clave) return null;
  try {
    const r = await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(clave)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    });
    if (!r.ok) return null;
    const datos = (await r.json()) as { users?: { localId?: string }[] };
    const uid = datos.users?.[0]?.localId;
    if (!uid) return null;
    sesiones.set(token, { uid, hasta: Date.now() + 5 * 60_000 });
    return uid;
  } catch {
    return null;
  }
}

/** Un tope por persona y hora (en memoria: es un freno, no una cuenta). */
export function dentroDelTope(uid: string, ahora = Date.now()): boolean {
  const recientes = (usos.get(uid) ?? []).filter((t) => ahora - t < 3_600_000);
  if (recientes.length >= TOPE_POR_HORA) {
    usos.set(uid, recientes);
    return false;
  }
  recientes.push(ahora);
  usos.set(uid, recientes);
  return true;
}

const json = (status: number, datos: unknown) =>
  new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** Un turno de la charla. Devuelve un mensaje con forma de Anthropic (`content[].text`), como el chat de aura. */
export async function turnoDeCharla(
  autorizacion: string | null,
  cuerpo: unknown,
  dependencias: { uid?: (t: string) => Promise<string | null>; crear?: (p: Anthropic.Messages.MessageCreateParamsNonStreaming) => Promise<unknown> } = {},
): Promise<Response> {
  const a = autorizacionValida(autorizacion);
  if (!a) return json(401, { error: 'Entra con tu cuenta de aura.' });
  const mensajes = mensajesDeLaCharla(cuerpo);
  if (!mensajes) return json(400, { error: 'Esa charla no se entiende.' });
  if (!dependencias.crear && !process.env.ANTHROPIC_API_KEY) {
    console.warn('[charla] falta ANTHROPIC_API_KEY en el servidor');
    return json(503, { error: 'La charla no está disponible ahora.' });
  }
  const uid = await (dependencias.uid ?? uidDeLaSesion)(a.replace(/^Bearer\s+/, ''));
  if (!uid) return json(401, { error: 'Tu sesión de aura ha caducado. Sal y vuelve a entrar.' });
  if (!dentroDelTope(uid)) return json(429, { error: 'Muchas frases seguidas. Espera un poco.' });
  try {
    // Tiempo corto y un solo reintento: el móvil corta a los 30 s y una charla que no contesta es
    // peor que un «se me ha ido el hilo» (`pedirCharla.ts`).
    const crear = dependencias.crear ?? ((p) => new Anthropic({ timeout: 26_000, maxRetries: 1 }).messages.create(p));
    const pedido = (model: string): Anthropic.Messages.MessageCreateParamsNonStreaming => ({
      model,
      max_tokens: 1200,
      // El sistema es fijo: en caché, cada turno solo paga la conversación.
      system: [{ type: 'text', text: SISTEMA_DE_LA_CHARLA, cache_control: { type: 'ephemeral' } }],
      messages: mensajes,
    });
    try {
      return json(200, await crear(pedido(MODELO_CHARLA_SERVIDOR)));
    } catch (error) {
      const estado = (error as { status?: number }).status;
      if (estado !== 404 || MODELO_CHARLA_SERVIDOR === MODELO_DE_RESERVA) throw error;
      console.warn(`[charla] el modelo ${MODELO_CHARLA_SERVIDOR} no existe en la cuenta: uso ${MODELO_DE_RESERVA}`);
      return json(200, await crear(pedido(MODELO_DE_RESERVA)));
    }
  } catch (error) {
    console.warn('[charla] el modelo falló:', error instanceof Error ? error.message : error);
    return json(502, { error: 'aura no ha podido pensar ahora. Vuelve a probar.' });
  }
}
