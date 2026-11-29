/**
 * La charla de Crear, en el SERVIDOR de aura Music: comprueba la sesión de aura
 * de quien pide y le pregunta a Claude con el texto del sistema de `charla.ts`.
 *
 * Por qué aquí y no por el chat de aura Studio (/api/aura): esa llamada no
 * contestaba en 45 s y la charla caía siempre a los botones (28-nov-2026, log
 * «[puente] charla → tiempo agotado»). La clave de Anthropic de aura Music ya
 * vive en el servidor (la usa el productor). Hasta que el chat de aura Studio
 * conteste, esta charla la paga aura Music y no el monedero.
 *
 * Para que no sea un Claude gratis para cualquiera con una cuenta (revisión del
 * 28-nov): solo vuelve lo que la charla sabe usar (la salida LEÍDA y validada,
 * nunca el texto libre del modelo), y hay topes por persona y hora, por persona
 * y día y por instancia y hora. Los topes viven en memoria: son un freno, no una
 * cuenta; la cuenta de verdad sería cobrar del monedero (pendiente).
 */

import Anthropic from '@anthropic-ai/sdk';
import { leerSalidaDeCharla, SISTEMA_DE_LA_CHARLA } from './crear/charla';
import { cienciaParaElTurno } from './ciencia/ciencia';
import { oficioParaElTurno } from './oficio/oficio';
import { textoDeLaRespuesta } from './crear/pedirCharla';
import { autorizacionValida, mensajesDeLaCharla } from './puente';

/**
 * Sonnet y no Haiku: la queja de Víctor es justo que no entiende («que sea más inteligente, que
 * busque lo que en realidad quiere decir»). Un turno son ~2.500 tokens de entrada (el sistema va en
 * caché) y ~500 de salida: un céntimo y poco.
 */
export const MODELO_CHARLA_SERVIDOR = process.env.BOLSILLO_CHARLA_MODELO || 'claude-sonnet-5-5';
/** Si el de arriba no existe en la cuenta (404), se prueba este y se avisa en el log. */
const MODELO_DE_RESERVA = 'claude-sonnet-4-6';

export const TOPES = { porHora: 60, porDia: 250, instanciaPorHora: 600 } as const;
const HORA = 3_600_000;
const DIA = 24 * HORA;

const sesiones = new Map<string, { uid: string; hasta: number }>();
const usos = new Map<string, number[]>();
let usosDeLaInstancia: number[] = [];

/** Lo caducado fuera, para que la memoria de una instancia larga no crezca sin fin. */
function podar(ahora: number) {
  if (sesiones.size > 500) for (const [t, s] of sesiones) if (s.hasta <= ahora) sesiones.delete(t);
  if (usos.size > 500) for (const [u, l] of usos) if (!l.some((t) => ahora - t < DIA)) usos.delete(u);
}

/** Comprueba el token de Firebase con la API de Google (la clave web es pública). uid o null. */
export async function uidDeLaSesion(token: string, pedir: typeof fetch = fetch): Promise<string | null> {
  const ahora = Date.now();
  const guardada = sesiones.get(token);
  if (guardada && guardada.hasta > ahora) return guardada.uid;
  const clave = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!clave) return null;
  try {
    const r = await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(clave)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    });
    if (!r.ok) return null;
    const datos = (await r.json()) as { users?: { localId?: string; disabled?: boolean }[] };
    const u = datos.users?.[0];
    if (!u?.localId || u.disabled) return null;
    podar(ahora);
    sesiones.set(token, { uid: u.localId, hasta: ahora + 5 * 60_000 });
    return u.localId;
  } catch {
    return null;
  }
}

/** Los topes por persona (hora y día) y por instancia (hora). true = puede seguir, y se apunta. */
export function dentroDelTope(uid: string, ahora = Date.now()): boolean {
  const suyos = (usos.get(uid) ?? []).filter((t) => ahora - t < DIA);
  const enLaHora = suyos.filter((t) => ahora - t < HORA).length;
  usosDeLaInstancia = usosDeLaInstancia.filter((t) => ahora - t < HORA);
  if (enLaHora >= TOPES.porHora || suyos.length >= TOPES.porDia || usosDeLaInstancia.length >= TOPES.instanciaPorHora) {
    usos.set(uid, suyos);
    return false;
  }
  suyos.push(ahora);
  usos.set(uid, suyos);
  usosDeLaInstancia.push(ahora);
  return true;
}

const json = (status: number, datos: unknown) =>
  new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/**
 * La respuesta sale como JSON con su ESQUEMA (`output_config.format`): la API solo deja escribir lo
 * que el esquema admite, así que el texto siempre se puede leer. Historia, para no repetirla:
 * - Hasta el 29-nov-2026 era «JSON en texto» a pelo, y con mensajes largos («para dormir con rollo
 *   flamenco, guitarra con mucho reverb y frecuencias clave») salía roto y la charla decía «se me
 *   ha ido el hilo».
 * - Se pasó a una herramienta FORZADA (`tool_choice: {type:'tool'}`), y Sonnet 5.5 la rechaza con
 *   un 400 («tool_choice: type "tool" and "any" are not supported for this model»): la charla
 *   fallaba en CADA mensaje, también en un «hola» (29-nov, captura de Víctor).
 * El esquema cabe en los límites de la API: todos los objetos cerrados (`additionalProperties:
 * false`), sin mínimos ni máximos y ≤ 24 campos opcionales (hoy, 16). Lo valida campo a campo
 * `leerSalidaDeCharla`, como siempre: el esquema da la forma, la regla da el contenido.
 */
const cerrado = (properties: Record<string, unknown>, required: string[]) => ({
  type: 'object' as const,
  properties,
  required,
  additionalProperties: false as const,
});

export const ESQUEMA_DE_LA_CHARLA = cerrado(
  {
    respuesta: { type: 'string', description: 'Lo que entiendes hasta ahora + una pregunta o propuesta (1-3 frases).' },
    chips: { type: 'array', items: { type: 'string' }, description: '3-6 respuestas de un toque, de 1 a 4 palabras.' },
    quiere: { type: 'string', enum: ['cancion', 'paisaje', 'playlist'] },
    resumen: { type: 'string', description: 'Vacío si aún no lo sabes.' },
    receta: cerrado(
      {
        momento: { type: 'string', enum: ['concentrarme', 'dormir', 'desconectar', 'correr', 'para-alguien', 'sorprendeme'] },
        estilo: { type: 'string' },
        animo: { type: 'string' },
        instrumentos: { type: 'array', items: { type: 'string' } },
        tonalidad: { type: 'string' },
        estructura: { type: 'string' },
        conVoz: { type: 'boolean' },
        voz: { type: 'string', enum: ['femenina', 'masculina', 'duo', 'coro'] },
        idioma: { type: 'string', enum: ['es', 'en', 'ca', 'pt', 'fr', 'it'] },
        tema: { type: 'string' },
        energia: { type: 'number' },
        bpm: { type: 'number' },
        duracionMin: { type: 'number' },
        letra: { type: 'string' },
        capas: cerrado({ tonoHz: { type: 'number' }, ruido: { type: 'boolean' }, binaural: { type: 'boolean' } }, ['tonoHz', 'ruido', 'binaural']),
      },
      [],
    ),
    falta: { type: 'array', items: { type: 'string' } },
    descripcion: { type: 'string', description: 'En inglés, 3-5 frases para el modelo de música. Vacío si aún no hay nada.' },
    playlist: cerrado({ n: { type: 'number' }, nombre: { type: 'string' } }, ['n', 'nombre']),
    listo: { type: 'boolean' },
  },
  ['respuesta', 'chips', 'quiere', 'resumen', 'receta', 'falta', 'descripcion', 'listo'],
);

/** Lo que se pide a la API para que la respuesta salga con el esquema. */
const FORMATO_DE_LA_CHARLA = { type: 'json_schema' as const, schema: ESQUEMA_DE_LA_CHARLA };

/** Cómo se llamaba la herramienta de antes: si un modelo aún contesta por ella, se lee igual. */
const HERRAMIENTA_DE_ANTES = 'responder';

/** El texto JSON de la respuesta (o, de red, el objeto de una herramienta «responder»). */
export function salidaDelMensaje(mensaje: unknown): string {
  const contenido = mensaje && typeof mensaje === 'object' ? (mensaje as { content?: unknown }).content : undefined;
  if (Array.isArray(contenido)) {
    const herramienta = contenido.find(
      (b) => b && typeof b === 'object' && (b as { type?: unknown }).type === 'tool_use' && (b as { name?: unknown }).name === HERRAMIENTA_DE_ANTES,
    ) as { input?: unknown } | undefined;
    if (herramienta?.input && typeof herramienta.input === 'object') return JSON.stringify(herramienta.input);
  }
  return textoDeLaRespuesta(mensaje);
}

type Crear = (p: Anthropic.Messages.MessageCreateParamsNonStreaming, o?: { signal?: AbortSignal }) => Promise<unknown>;

/**
 * Un turno de la charla. Devuelve un mensaje con forma de Anthropic (`content[].text`), como el
 * chat de aura, pero cuyo texto es SOLO la salida leída y validada (`leerSalidaDeCharla`).
 */
export async function turnoDeCharla(
  autorizacion: string | null,
  cuerpo: unknown,
  dependencias: { uid?: (t: string) => Promise<string | null>; crear?: Crear; signal?: AbortSignal } = {},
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
  // Sin reintentos y con un tiempo por debajo del corte del móvil (30 s, `pedirCharla.ts`): un
  // reintento que nadie va a leer se paga igual.
  const crear: Crear =
    dependencias.crear ?? ((p, o) => new Anthropic({ timeout: 24_000, maxRetries: 0 }).messages.create(p, o?.signal ? { signal: o.signal } : undefined));
  // Esfuerzo BAJO: es una charla (la guía de Anthropic: «low para chat») y el móvil corta a los
  // 30 s. Sonnet 5.5 piensa siempre (adaptativo) y lo que piensa cuenta en `max_tokens`.
  const pedido = (model: string, conFormato: boolean): Anthropic.Messages.MessageCreateParamsNonStreaming => ({
    model,
    max_tokens: 3000,
    // El sistema es fijo: en caché, cada turno solo paga la conversación.
    system: [{ type: 'text', text: SISTEMA_DE_LA_CHARLA, cache_control: { type: 'ephemeral' } }],
    messages: conOficio(mensajes),
    output_config: conFormato ? { effort: 'low', format: FORMATO_DE_LA_CHARLA } : { effort: 'low' },
  });
  const pedirA = async (model: string): Promise<unknown> => {
    try {
      return await crear(pedido(model, true), { signal: dependencias.signal });
    } catch (error) {
      // Un 400 aquí es que la API no acepta el pedido (el esquema, un parámetro nuevo): antes de
      // dejar a la persona sin respuesta, una vez sin formato, con el JSON pedido en el sistema.
      if ((error as { status?: number }).status !== 400) throw error;
      console.warn('[charla] la API no aceptó el formato, pruebo sin él:', error instanceof Error ? error.message : error);
      return crear(pedido(model, false), { signal: dependencias.signal });
    }
  };
  let mensaje: unknown;
  try {
    try {
      mensaje = await pedirA(MODELO_CHARLA_SERVIDOR);
    } catch (error) {
      const estado = (error as { status?: number }).status;
      if (estado !== 404 || MODELO_CHARLA_SERVIDOR === MODELO_DE_RESERVA) throw error;
      console.warn(`[charla] el modelo ${MODELO_CHARLA_SERVIDOR} no existe en la cuenta: uso ${MODELO_DE_RESERVA}`);
      mensaje = await pedirA(MODELO_DE_RESERVA);
    }
  } catch (error) {
    console.warn('[charla] el modelo falló:', error instanceof Error ? error.message : error);
    return json(502, { error: 'aura no ha podido pensar ahora. Vuelve a probar.' });
  }
  // Solo sale lo que la charla sabe usar: un prompt que intente sacar otra cosa se queda en nada.
  const salida = leerSalidaDeCharla(salidaDelMensaje(mensaje));
  if (!salida) {
    // Qué pasó, sin lo que dijo la persona: el motivo de parada y la forma de lo que volvió.
    const m = mensaje as { stop_reason?: unknown; content?: { type?: unknown }[] } | null;
    console.warn(
      `[charla] la respuesta del modelo no se pudo leer · stop_reason=${String(m?.stop_reason)} · bloques=${(m?.content ?? []).map((b) => String(b?.type)).join(',')}`,
    );
    return json(502, { error: 'aura no ha podido pensar ahora. Vuelve a probar.' });
  }
  return json(200, { content: [{ type: 'text', text: JSON.stringify(aJsonDeLaCharla(salida)) }] });
}

/**
 * Lo que ESCRIBIÓ la persona en un mensaje: el navegador le pega detrás «(Lo que
 * ya sabes…)», «(Aún no sabes…)» y «(Lo que sé de tus gustos…)», y elegir con eso
 * metía la skill de funk en un «hola» o con un «Nunca: funk» (revisión del 28-nov).
 */
export function loQueEscribio(contenido: string): string {
  return contenido.split(/\n\n\((?:Lo que ya sabes|Aún no sabes|Lo que sé de tus gustos)/)[0];
}

/**
 * El oficio de aura (el pack `skills-musica/`: 1-3 skills) y la ciencia de la
 * música (`ciencia-musica/`: 0-2 fichas con su nivel de evidencia) que encajan con
 * lo que se acaba de decir, pegados al ÚLTIMO mensaje de la persona y no al
 * sistema (así el sistema sigue en caché). Los dos se eligen con lo mismo: lo que
 * escribió la persona (`loQueEscribio`), que el navegador ya manda sin palabras de
 * salud (`sinDatosDeSalud`). Se ponen aquí y no en el navegador: los bloques miden hasta 2.500 y
 * 1.500 caracteres, y el puente corta cada mensaje a 1.500.
 */
export function conOficio<M extends { role: 'user' | 'assistant'; content: string }>(mensajes: M[]): M[] {
  const ultimo = mensajes[mensajes.length - 1];
  if (!ultimo || ultimo.role !== 'user') return mensajes;
  const suyo = loQueEscribio(ultimo.content);
  const bloques = [oficioParaElTurno(suyo).bloque, cienciaParaElTurno(suyo).bloque].filter(Boolean);
  if (!bloques.length) return mensajes;
  return [...mensajes.slice(0, -1), { ...ultimo, content: `${ultimo.content}\n\n${bloques.join('\n\n')}` }];
}

/**
 * La salida leída, otra vez en la forma que devuelve el modelo (la que lee
 * `leerSalidaDeCharla` en el navegador): así el cliente no cambia y lo que viaja
 * ya está validado.
 */
function aJsonDeLaCharla(s: NonNullable<ReturnType<typeof leerSalidaDeCharla>>) {
  return {
    respuesta: s.respuesta,
    chips: s.chips,
    ...(s.quiere ? { quiere: s.quiere } : {}),
    ...(s.resumen ? { resumen: s.resumen } : {}),
    receta: {
      ...(s.momento ? { momento: s.momento } : {}),
      ...(s.estilo ? { estilo: s.estilo } : {}),
      ...(s.animo ? { animo: s.animo } : {}),
      ...(s.instrumentos ? { instrumentos: s.instrumentos } : {}),
      ...(s.tonalidad ? { tonalidad: s.tonalidad } : {}),
      ...(s.estructura ? { estructura: s.estructura } : {}),
      ...(s.conVoz !== undefined ? { conVoz: s.conVoz } : {}),
      ...(s.voz ? { voz: s.voz } : {}),
      ...(s.idioma ? { idioma: s.idioma } : {}),
      ...(s.tema ? { tema: s.tema } : {}),
      ...(s.energia !== undefined ? { energia: s.energia } : {}),
      ...(s.bpm !== undefined ? { bpm: s.bpm } : {}),
      ...(s.duracionSeg !== undefined ? { duracionMin: s.duracionSeg / 60 } : {}),
      ...(s.letra ? { letra: s.letra } : {}),
      ...(s.capas
        ? { capas: { ...(s.capas.tono ? { tonoHz: s.capas.tono.hz } : {}), ...(s.capas.ruido ? { ruido: true } : {}), ...(s.capas.binaural ? { binaural: true } : {}) } }
        : {}),
    },
    falta: s.falta,
    ...(s.descripcion ? { descripcion: s.descripcion } : {}),
    ...(s.n !== undefined || s.nombre ? { playlist: { ...(s.n !== undefined ? { n: s.n } : {}), ...(s.nombre ? { nombre: s.nombre } : {}) } } : {}),
    listo: s.listo,
  };
}
