/**
 * La charla de Crear con un modelo de lenguaje: aura entiende lo que quieres
 * decir con tus palabras, contesta como una persona y propone botones hechos
 * para lo que has dicho. Víctor, 28-nov-2026: «que sea un poco más
 * inteligente, abierta y busque más lo que en realidad quiere decirle el
 * usuario… está bien que te muestre botones, necesitamos muchos».
 *
 * PURA: el texto del sistema, los mensajes que se mandan y la lectura de lo que
 * vuelve. El modelo contesta en JSON y aquí se VALIDA campo a campo: nada que
 * diga el modelo entra en una receta sin pasar por la lista de lo que existe
 * (momentos, idiomas, rangos), y lo que imita a un artista real o promete salud
 * se tira. Si el modelo falla, Crear sigue con la conversación de botones de
 * siempre (`conversacion.ts`).
 */

import { MOMENTOS, type Momento } from '../tipos';
import { tamanoDePlan } from '../playlists/plan';
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';
import type { EstadoConversacion, Quiere } from './conversacion';

/** El modelo de la charla: barato y rápido. Se cobra del monedero de aura por tokens. */
export const MODELO_DE_LA_CHARLA = 'gemini-flash-latest';

const IDIOMAS_VALIDOS = ['es', 'en', 'ca', 'pt', 'fr', 'it'] as const;

export const SISTEMA_DE_LA_CHARLA = `Eres aura, dentro de aura Music: una app para escuchar música hecha a medida con IA. Hablas con UNA persona en castellano de España, cercana, directa y con gracia, sin exclamaciones en cascada ni emojis.

Lo que puede salir de aquí:
- una canción (2-3 min, con o sin voz),
- un paisaje: música larga y en bucle para un fin (dormir, concentrarse, bajar el ritmo); el móvil puede ponerle encima un tono grave (p. ej. 142 Hz), ruido suave o binaural,
- una playlist de varias canciones nuevas con un hilo.

Tu trabajo es ENTENDER lo que quiere de verdad: el momento, cómo se siente, para quién es, qué historia quiere contar, a qué le suena en la cabeza. Escucha más de lo que preguntas. Si la persona ya ha dado bastante, no preguntes: propón. Pregunta como mucho UNA cosa por turno, y solo si cambia mucho el resultado. Si dice «hazla», «dale», «así» o parecido, está lista.

Reglas que no se saltan:
- No imitas a artistas reales ni pones sus nombres en la receta. Si nombra a uno, dile que no copias a nadie y traduce lo que le gusta a palabras de estilo (género, instrumentos, voz, época).
- Nunca prometas efectos de salud (curar, dormir mejor garantizado, quitar migrañas). Puedes decir para qué está pensada («para bajar el ritmo»).
- Respuestas cortas: una o dos frases.

Contesta SOLO con un objeto JSON, sin texto fuera y sin \`\`\`:
{
  "respuesta": "lo que le dices, 1-2 frases",
  "chips": ["2-5 respuestas de un toque, de 1 a 4 palabras, pensadas para lo que ha dicho"],
  "quiere": "cancion" | "paisaje" | "playlist",
  "resumen": "en castellano, una frase con lo que quiere (lo que irá en la ficha)",
  "receta": {
    "momento": "concentrarme" | "dormir" | "desconectar" | "correr" | "para-alguien" | "sorprendeme",
    "estilo": "géneros e instrumentos en castellano, sin nombres de artistas",
    "conVoz": true | false,
    "idioma": "es" | "en" | "ca" | "pt" | "fr" | "it",
    "energia": 0.0-1.0,
    "bpm": 40-200,
    "duracionMin": minutos (solo paisaje),
    "letra": "solo si quiere que diga algo literal (un nombre, una frase)",
    "capas": { "tonoHz": número, "ruido": true|false, "binaural": true|false }
  },
  "descripcion": "en inglés, 1-3 frases para el modelo de música: género, ánimo, instrumentos, voz, de qué trata. Sin artistas, sin hercios ni duraciones",
  "playlist": { "n": 4-12, "nombre": "nombre corto" },
  "listo": true | false
}
Pon en "receta" solo lo que sepas o deduzcas con seguridad. "listo" es true cuando ya se puede hacer algo que le va a gustar.`;

export interface MensajeDeCharla {
  de: 'aura' | 'tu';
  texto: string;
}

export interface SalidaDeCharla {
  respuesta: string;
  chips: string[];
  quiere?: Quiere;
  resumen?: string;
  momento?: Momento;
  estilo?: string;
  conVoz?: boolean;
  idioma?: string;
  energia?: number;
  bpm?: number;
  duracionSeg?: number;
  letra?: string;
  capas?: { tono?: { hz: number; nivel: number }; ruido?: { color: 'marron'; nivel: number }; binaural?: { baseHz: number; difHz: number; nivel: number } };
  descripcion?: string;
  n?: number;
  nombre?: string;
  listo: boolean;
}

/** Lo que ya se sabe, en una línea, para que el modelo no vuelva a preguntarlo. */
function loQueSeSabe(estado: EstadoConversacion): string {
  const p = estado.parcial;
  const partes = [
    estado.quiere ? `quiere: ${estado.quiere}` : null,
    p.momento ? `momento: ${p.momento}` : null,
    p.estilo ? `estilo: ${p.estilo}` : null,
    p.conVoz !== undefined ? (p.conVoz ? 'con voz' : 'sin voz') : null,
    p.duracionSeg ? `dura ${Math.round(p.duracionSeg / 60)} min` : null,
    estado.n ? `${estado.n} canciones` : null,
  ].filter(Boolean);
  return partes.length ? `Lo que ya sabes: ${partes.join(', ')}.` : 'Aún no sabes nada.';
}

/** Los mensajes para el modelo: los últimos turnos y, al final, lo que ya se sabe. */
export function mensajesParaElModelo(historial: MensajeDeCharla[], estado: EstadoConversacion): { role: 'user' | 'assistant'; content: string }[] {
  const ultimos = historial.slice(-12);
  const salida: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of ultimos) {
    const role = m.de === 'tu' ? 'user' : 'assistant';
    const previo = salida[salida.length - 1];
    if (previo && previo.role === role) previo.content += `\n${m.texto}`;
    else salida.push({ role, content: m.texto });
  }
  // La conversación empieza siempre por la persona.
  while (salida.length && salida[0].role !== 'user') salida.shift();
  const ultimo = salida[salida.length - 1];
  if (ultimo && ultimo.role === 'user') ultimo.content += `\n\n(${loQueSeSabe(estado)})`;
  return salida;
}

/** El primer objeto JSON del texto, aunque el modelo lo envuelva en ``` o añada algo. */
function primerObjeto(texto: string): Record<string, unknown> | null {
  const limpio = texto.replace(/```(?:json)?/gi, '');
  const ini = limpio.indexOf('{');
  const fin = limpio.lastIndexOf('}');
  if (ini < 0 || fin <= ini) return null;
  try {
    const o = JSON.parse(limpio.slice(ini, fin + 1)) as unknown;
    return o && typeof o === 'object' && !Array.isArray(o) ? (o as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const cadena = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const s = v.replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, max) : undefined;
};
const numero = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined;

/** Ni artistas reales ni promesas de salud: lo que lo tenga, fuera. */
function limpioDeRiesgo(s: string | undefined): string | undefined {
  if (!s) return s;
  if (pareceImitacion(s)) return undefined;
  if (PROMESAS_DE_SALUD.test(s)) return undefined;
  return s;
}

/**
 * Lee lo que devuelve el modelo y lo deja en lo que la app sabe usar. Devuelve
 * null si no hay nada que se pueda enseñar (sin respuesta): entonces Crear
 * sigue con los botones de siempre.
 */
export function leerSalidaDeCharla(texto: string): SalidaDeCharla | null {
  const o = primerObjeto(texto);
  if (!o) return null;
  let respuesta = cadena(o.respuesta, 400);
  if (!respuesta) return null;
  if (PROMESAS_DE_SALUD.test(respuesta)) respuesta = 'Te la hago pensada para ese momento. ¿Cómo la quieres?';

  const chips = (Array.isArray(o.chips) ? o.chips : [])
    .map((c) => cadena(c, 32))
    .filter((c): c is string => !!c && !pareceImitacion(c))
    .filter((c, i, a) => a.indexOf(c) === i)
    .slice(0, 5);

  const quiere = o.quiere === 'cancion' || o.quiere === 'paisaje' || o.quiere === 'playlist' ? o.quiere : undefined;
  const r = (o.receta && typeof o.receta === 'object' ? o.receta : {}) as Record<string, unknown>;
  const momento = (MOMENTOS as readonly string[]).includes(String(r.momento)) ? (r.momento as Momento) : undefined;
  const idioma = (IDIOMAS_VALIDOS as readonly string[]).includes(String(r.idioma)) ? String(r.idioma) : undefined;
  const minutos = numero(r.duracionMin, 1, 480);
  const capasO = (r.capas && typeof r.capas === 'object' ? r.capas : null) as Record<string, unknown> | null;
  let capas: SalidaDeCharla['capas'];
  if (capasO) {
    const hz = numero(capasO.tonoHz, 40, 500);
    capas = {
      ...(hz ? { tono: { hz: Math.round(hz), nivel: 0.15 } } : {}),
      ...(capasO.ruido === true ? { ruido: { color: 'marron' as const, nivel: 0.3 } } : {}),
      ...(capasO.binaural === true ? { binaural: { baseHz: 200, difHz: 6, nivel: 0.2 } } : {}),
    };
  }
  const pl = (o.playlist && typeof o.playlist === 'object' ? o.playlist : {}) as Record<string, unknown>;
  const n = numero(pl.n, 3, 20);

  const salida: SalidaDeCharla = { respuesta, chips, listo: o.listo === true };
  if (quiere) salida.quiere = quiere;
  const resumen = limpioDeRiesgo(cadena(o.resumen, 200));
  if (resumen) salida.resumen = resumen;
  if (momento) salida.momento = momento;
  const estilo = limpioDeRiesgo(cadena(r.estilo, 80));
  if (estilo) salida.estilo = estilo;
  if (typeof r.conVoz === 'boolean') salida.conVoz = r.conVoz;
  if (idioma) salida.idioma = idioma;
  const energia = numero(r.energia, 0, 1);
  if (energia !== undefined) salida.energia = energia;
  const bpm = numero(r.bpm, 40, 220);
  if (bpm !== undefined) salida.bpm = Math.round(bpm);
  if (minutos !== undefined) salida.duracionSeg = Math.round(minutos * 60);
  const letra = limpioDeRiesgo(cadena(r.letra, 600));
  if (letra) salida.letra = letra;
  if (capas && Object.keys(capas).length) salida.capas = capas;
  const descripcion = limpioDeRiesgo(cadena(o.descripcion, 500)?.replace(/\b\d+(?:[.,]\d+)?\s*hz\b/gi, '').trim());
  if (descripcion) salida.descripcion = descripcion;
  if (n !== undefined) salida.n = tamanoDePlan(Math.round(n));
  const nombre = limpioDeRiesgo(cadena(pl.nombre, 40));
  if (nombre) salida.nombre = nombre;
  return salida;
}

/** Lo que dice el modelo, dentro de lo que ya se sabía (lo nuevo manda). */
export function aplicarSalidaDeCharla(estado: EstadoConversacion, s: SalidaDeCharla): EstadoConversacion {
  const quiere = s.quiere ?? estado.quiere;
  const p = { ...estado.parcial };
  if (s.momento) p.momento = s.momento;
  if (s.estilo) p.estilo = s.estilo;
  if (s.conVoz !== undefined) p.conVoz = s.conVoz;
  if (s.idioma) p.idioma = s.idioma;
  if (s.energia !== undefined) p.energia = s.energia;
  if (s.bpm !== undefined) p.bpm = s.bpm;
  if (s.duracionSeg !== undefined) p.duracionSeg = s.duracionSeg;
  if (s.letra) p.letra = s.letra;
  if (s.capas) p.capas = { ...(p.capas ?? {}), ...s.capas };
  if (quiere === 'paisaje') p.tipo = 'paisaje';
  else if (quiere === 'cancion') p.tipo = 'cancion';
  return {
    ...estado,
    quiere,
    parcial: p,
    ...(s.n ? { n: s.n } : {}),
    ...(s.nombre && quiere === 'playlist' ? { nombre: s.nombre } : {}),
    ...(s.resumen ? { resumen: s.resumen } : {}),
    ...(s.descripcion ? { descripcion: s.descripcion } : {}),
  };
}
