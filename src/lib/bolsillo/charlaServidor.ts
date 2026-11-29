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
import { bloqueDeTuBrain } from './brainDelUsuario';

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
 * La respuesta va por la herramienta «responder», que el modelo llama SIN que se le obligue
 * (`tool_choice: auto`): la API devuelve un objeto ya formado, no un texto que haya que leer.
 * Historia, para no repetirla (29-nov-2026):
 * - «JSON en texto» a pelo: con mensajes largos salía roto y la charla decía «se me ha ido el hilo».
 * - Herramienta FORZADA (`tool_choice: {type:'tool'}`): Sonnet 5.5 la rechaza con un 400 («not
 *   supported for this model») y la charla fallaba en CADA mensaje, también en un «hola».
 * - JSON con esquema (`output_config.format`): la API lo rechazó por «Schema is too complex» (y el
 *   primer intento, compilando, agotó el tiempo). Con esta forma de respuesta no cabe.
 * Si el modelo no la llama y contesta con el JSON en texto, se lee igual. El esquema es permisivo
 * (sin `strict`: nada que compilar); lo valida campo a campo `leerSalidaDeCharla`, como siempre.
 */
/** La búsqueda en internet de Claude (la ejecuta Anthropic; aquí no hay ninguna clave más). */
export const BUSCAR_EN_INTERNET = { type: 'web_search_20250305' as const, name: 'web_search' as const, max_uses: 2 };

export const HERRAMIENTA_RESPONDER = {
  name: 'responder',
  description: 'Tu respuesta a la persona y lo que vas entendiendo de la canción. Llámala SIEMPRE, una vez por turno, y no escribas nada fuera de ella.',
  input_schema: {
    type: 'object' as const,
    properties: {
      respuesta: { type: 'string', description: 'Lo que entiendes hasta ahora + una pregunta o propuesta: 1-3 frases cortas, menos de 350 caracteres.' },
      chips: { type: 'array', items: { type: 'string' }, description: '3-6 respuestas de un toque, de 1 a 4 palabras.' },
      quiere: { type: 'string', enum: ['cancion', 'paisaje', 'playlist'] },
      resumen: { type: 'string' },
      receta: {
        type: 'object',
        properties: {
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
          capas: {
            type: 'object',
            properties: { tonoHz: { type: 'number' }, ruido: { type: 'boolean' }, binaural: { type: 'boolean' } },
          },
        },
      },
      falta: { type: 'array', items: { type: 'string' } },
      descripcion: { type: 'string', description: 'En inglés, 3-5 frases para el modelo de música.' },
      titulo: { type: 'string', description: 'Título con gancho, 1-4 palabras, en el idioma de la letra.' },
      playlist: {
        type: 'object',
        properties: {
          n: { type: 'number' },
          nombre: { type: 'string' },
          canciones: {
            type: 'array',
            items: { type: 'object', properties: { titulo: { type: 'string' }, estilo: { type: 'string' }, porque: { type: 'string' }, descripcion: { type: 'string' } } },
          },
        },
      },
      listo: { type: 'boolean' },
    },
    required: ['respuesta', 'chips', 'listo'],
  },
};

/** El objeto de la herramienta si lo hay; si no, el texto (por si el modelo contesta con el JSON escrito). */
export function salidaDelMensaje(mensaje: unknown): string {
  const contenido = mensaje && typeof mensaje === 'object' ? (mensaje as { content?: unknown }).content : undefined;
  if (Array.isArray(contenido)) {
    const herramienta = contenido.find(
      (b) => b && typeof b === 'object' && (b as { type?: unknown }).type === 'tool_use' && (b as { name?: unknown }).name === HERRAMIENTA_RESPONDER.name,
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
  dependencias: {
    uid?: (t: string) => Promise<string | null>;
    crear?: Crear;
    signal?: AbortSignal;
    /** Lo de tu aura Brain para lo que dices (`brainDelUsuario.ts`). Los tests lo cambian. */
    brain?: (token: string, texto: string) => Promise<string>;
  } = {},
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
  // Sin reintentos y con un tiempo por debajo del corte del móvil (50 s, `pedirCharla.ts`): un
  // reintento que nadie va a leer se paga igual. Con la búsqueda en internet se va más largo.
  const crear: Crear =
    dependencias.crear ?? ((p, o) => new Anthropic({ timeout: 42_000, maxRetries: 0 }).messages.create(p, o?.signal ? { signal: o.signal } : undefined));
  // Lo que tienes en tu aura Brain sobre lo que acabas de decir (tus skills, tus fichas), con tu sesión.
  const token = a.replace(/^Bearer\s+/, '');
  const ultimoSuyo = mensajes[mensajes.length - 1];
  const deTuBrain = ultimoSuyo?.role === 'user' ? await (dependencias.brain ?? bloqueDeTuBrain)(token, loQueEscribio(ultimoSuyo.content)).catch(() => '') : '';
  const conTodo = conOficio(mensajes).map((m, i, lista) => (deTuBrain && i === lista.length - 1 ? { ...m, content: `${m.content}\n\n${deTuBrain}` } : m));
  // Esfuerzo BAJO: es una charla (la guía de Anthropic: «low para chat») y el móvil corta a los
  // 30 s. Sonnet 5.5 piensa siempre (adaptativo) y lo que piensa cuenta en `max_tokens`.
  const pedido = (model: string, conHerramienta: boolean): Anthropic.Messages.MessageCreateParamsNonStreaming => ({
    model,
    max_tokens: 3000,
    // El sistema es fijo: en caché, cada turno solo paga la conversación.
    system: [{ type: 'text', text: SISTEMA_DE_LA_CHARLA, cache_control: { type: 'ephemeral' } }],
    messages: conTodo,
    output_config: { effort: 'low' },
    // «responder» y la búsqueda en internet de Claude (un grupo que no conoce, 29-nov-2026). Hasta dos
    // búsquedas por turno: cada una cuesta y alarga la respuesta.
    ...(conHerramienta ? { tools: [HERRAMIENTA_RESPONDER, BUSCAR_EN_INTERNET], tool_choice: { type: 'auto' as const } } : {}),
  });
  const pedirA = async (model: string): Promise<unknown> => {
    try {
      const primero = await crear(pedido(model, true), { signal: dependencias.signal });
      // La búsqueda va en el servidor de Anthropic y, si se alarga, se pausa: se sigue UNA vez.
      const m = primero as { stop_reason?: unknown; content?: unknown[] } | null;
      if (m?.stop_reason === 'pause_turn' && Array.isArray(m.content)) {
        const seguir = pedido(model, true);
        return await crear({ ...seguir, messages: [...seguir.messages, { role: 'assistant', content: m.content as Anthropic.Messages.ContentBlockParam[] }] }, { signal: dependencias.signal });
      }
      return primero;
    } catch (error) {
      // Un 400 es que la API no acepta el pedido (la herramienta, un parámetro nuevo): antes de
      // dejar a la persona sin respuesta, una vez sin herramienta, con el JSON pedido en el sistema.
      if ((error as { status?: number }).status !== 400) throw error;
      console.warn('[charla] la API no aceptó el pedido, pruebo sin herramienta:', error instanceof Error ? error.message : error);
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
    ...(s.titulo ? { titulo: s.titulo } : {}),
    ...(s.n !== undefined || s.nombre || s.canciones?.length
      ? { playlist: { ...(s.n !== undefined ? { n: s.n } : {}), ...(s.nombre ? { nombre: s.nombre } : {}), ...(s.canciones?.length ? { canciones: s.canciones } : {}) } }
      : {}),
    listo: s.listo,
  };
}
