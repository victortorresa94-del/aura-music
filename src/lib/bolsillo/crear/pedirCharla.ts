/**
 * Pide un turno de la charla de Crear a aura (por el puente de nuestro
 * servidor, `/api/aura-studio/charla`). Nunca lanza: si algo falla devuelve
 * null y Crear sigue con los botones de siempre.
 */

import { resumenGuardado } from '../cerebro/guardado';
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
  dependencias: {
    pedir?: typeof fetch;
    token?: () => Promise<string | null>;
    esperaMs?: number;
    /** Lo que aura sabe de tus gustos para lo que pides (`cerebro/resumen.ts`). Por defecto, el del móvil. */
    gustos?: (texto: string) => Promise<string>;
  } = {},
): Promise<SalidaDeCharla | null> {
  // Un tope para TODO (sesión incluida): sin él, un token que no llega dejaba a aura «pensando»
  // para siempre (28-nov-2026, cinco minutos con un «hola»).
  // 50 s: con la búsqueda en internet (un grupo que aura no conoce) un turno puede tardar más.
  const espera = dependencias.esperaMs ?? 50_000;
  const corte = new AbortController();
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const tope = new Promise<null>((resolver) => {
    reloj = setTimeout(() => {
      corte.abort();
      resolver(null);
    }, espera);
  });
  const turno = (async (): Promise<SalidaDeCharla | null> => {
    try {
      // Lo que aura sabe de ti, para lo que se pide en esta charla. Si el cerebro falla, se sigue sin él.
      const tuyo = historial.filter((m) => m.de === 'tu').map((m) => m.texto).join('\n');
      const leerGustos = dependencias.gustos ?? ((t: string) => resumenGuardado(t));
      const gustos = await Promise.resolve()
        .then(() => leerGustos(tuyo))
        .catch(() => '');
      const mensajes = mensajesParaElModelo(historial, estado, { gustos });
      if (!mensajes.length) return null;
      const token = await (dependencias.token ?? (() => obtenerToken()))();
      if (!token) return null;
      const pedir = dependencias.pedir ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
      const r = await pedir('/api/aura-studio/charla', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mensajes }),
        signal: corte.signal,
      });
      if (!r.ok) {
        console.warn(`[charla] aura contestó ${r.status}`);
        return null;
      }
      const salida = leerSalidaDeCharla(textoDeLaRespuesta(await r.json()));
      if (!salida) console.warn('[charla] la respuesta del modelo no se pudo leer');
      return salida;
    } catch (error) {
      if (!corte.signal.aborted) console.warn('[charla] falló:', error instanceof Error ? error.message : error);
      return null;
    }
  })();
  try {
    return await Promise.race([turno, tope]);
  } finally {
    clearTimeout(reloj);
  }
}
