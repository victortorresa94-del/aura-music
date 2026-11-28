/**
 * Pide un turno de la charla de Crear a aura (por el puente de nuestro
 * servidor, `/api/aura-studio/charla`). Nunca lanza: si algo falla devuelve
 * null y Crear sigue con los botones de siempre.
 */

import { obtenerToken } from '../cuenta';
import { leerSalidaDeCharla, mensajesParaElModelo, type MensajeDeCharla, type SalidaDeCharla } from './charla';
import type { EstadoConversacion } from './conversacion';

/** El texto de una respuesta con forma de mensaje de Anthropic (la que devuelve el chat de aura Studio). */
export function textoDeLaRespuesta(datos: unknown): string {
  const contenido = datos && typeof datos === 'object' ? (datos as { content?: unknown }).content : undefined;
  if (!Array.isArray(contenido)) return '';
  return contenido
    .map((b) => (b && typeof b === 'object' && (b as { type?: unknown }).type === 'text' ? String((b as { text?: unknown }).text ?? '') : ''))
    .join('');
}

export async function pedirCharla(
  historial: MensajeDeCharla[],
  estado: EstadoConversacion,
  dependencias: { pedir?: typeof fetch; token?: () => Promise<string | null>; esperaMs?: number } = {},
): Promise<SalidaDeCharla | null> {
  const mensajes = mensajesParaElModelo(historial, estado);
  if (!mensajes.length) return null;
  let token: string | null = null;
  try {
    token = await (dependencias.token ?? (() => obtenerToken()))();
  } catch {
    return null;
  }
  if (!token) return null;
  const pedir = dependencias.pedir ?? fetch;
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), dependencias.esperaMs ?? 30_000);
  try {
    const r = await pedir('/api/aura-studio/charla', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ mensajes }),
      signal: corte.signal,
    });
    if (!r.ok) return null;
    return leerSalidaDeCharla(textoDeLaRespuesta(await r.json()));
  } catch {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}
