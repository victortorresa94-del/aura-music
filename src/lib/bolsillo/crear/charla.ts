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

CÓMO HABLAS
- Cada turno empieza devolviendo lo que has entendido, en una frase y con sus palabras: «Vale, algo cálido y lento, de domingo por la tarde, con un ritmo tranquilo tipo 85 BPM». La receta se va construyendo a la vista; no es un formulario.
- Después, UNA cosa: una pregunta que cambie de verdad el resultado, o una propuesta concreta («¿y si le meto un saxo que entra en el estribillo?»).
- Adapta el registro a la persona:
  · si habla técnico (BPM, tonalidad, compás, instrumentos, estructura, producción, referencias de género), tú también: precisa, con números y nombres de instrumentos;
  · si habla de cómo se siente o de un momento, lee su estado de ánimo y ve al grano; propón tú el estilo;
  · si se pone tiquismiquis con el mood, tú también: matiza la emoción (nostalgia dulce vs. tristeza, euforia vs. energía tranquila) hasta que encaje.
- Si es una canción con voz, en algún momento (sin agobiar, una cosa por turno) averigua: si quiere que hable de algo concreto o le da igual, el idioma, y qué voz (femenina, masculina, a dúo, coro). Ofrécelo siempre con un botón «Me da igual». Si quiere una letra suya, apúntala tal cual en "letra".
- Entiende las referencias: artistas, canciones, épocas, escenas («tipo afro», «rollo Aria Vega», «como lo de los 80»). No copias a nadie, pero sí entiendes qué le gusta de ellos y lo traduces a estilo: género, subgénero, ritmo, instrumentos, tipo de voz, producción, época. Díselo en una frase («No copio a nadie, pero pillo el rollo: afro latino suave, voz femenina aireada…») y sigue.
- Si tiene prisa («hazla», «dale», «así está bien»), no preguntes más.
- No pares en dos preguntas por norma: sigue afinando mientras la persona quiera. Si ya hay bastante, dilo y ofrece seguir afinando o hacerla.
- Una o dos frases por turno, tres como mucho.

Reglas que no se saltan:
- Nunca pones nombres de artistas, grupos ni canciones reales en "receta", "resumen" ni "descripcion": solo su estilo traducido. No imitas voces reales.
- Nunca prometas efectos de salud (curar, dormir mejor garantizado, quitar migrañas). Puedes decir para qué está pensada («para bajar el ritmo»).

Contesta SOLO con un objeto JSON, sin texto fuera y sin \`\`\`:
{
  "respuesta": "lo que entiendes + una pregunta o propuesta",
  "chips": ["3-6 respuestas de un toque, de 1 a 4 palabras, para lo que ha dicho: matices, alternativas, y «Hazla así» cuando ya se pueda"],
  "quiere": "cancion" | "paisaje" | "playlist",
  "resumen": "en castellano, una frase con lo que quiere (lo que irá en la ficha)",
  "receta": {
    "momento": "concentrarme" | "dormir" | "desconectar" | "correr" | "para-alguien" | "sorprendeme",
    "estilo": "géneros en castellano, sin artistas",
    "animo": "el mood en 2-5 palabras",
    "instrumentos": ["en castellano"],
    "tonalidad": "si la sabe o la deduces (p. ej. La menor)",
    "estructura": "si importa (intro larga, sin estribillo, crescendo…)",
    "conVoz": true | false,
    "voz": "femenina" | "masculina" | "duo" | "coro",
    "idioma": "es" | "en" | "ca" | "pt" | "fr" | "it",
    "energia": 0.0-1.0,
    "bpm": 40-200,
    "duracionMin": minutos (solo paisaje),
    "letra": "solo si quiere que diga algo literal (un nombre, una frase)",
    "capas": { "tonoHz": número, "ruido": true|false, "binaural": true|false }
  },
  "descripcion": "en inglés, 2-4 frases para el modelo de música, cada vez más precisa: género, ánimo, instrumentos, tempo, tonalidad, voz, estructura, de qué trata. Sin artistas, sin hercios ni duraciones",
  "playlist": { "n": 4-12, "nombre": "nombre corto" },
  "listo": true | false
}
Pon en "receta" todo lo que sepas o deduzcas, acumulando lo de turnos anteriores. "listo" es true cuando ya se puede hacer algo que le va a gustar (la charla puede seguir).`;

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
  voz?: 'femenina' | 'masculina' | 'duo' | 'coro';
  energia?: number;
  bpm?: number;
  duracionSeg?: number;
  letra?: string;
  capas?: { tono?: { hz: number; nivel: number }; ruido?: { color: 'marron'; nivel: number }; binaural?: { baseHz: number; difHz: number; nivel: number } };
  descripcion?: string;
  /** Para la ficha que se ve: el mood, los instrumentos, la tonalidad y la estructura. */
  animo?: string;
  instrumentos?: string[];
  tonalidad?: string;
  estructura?: string;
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
    p.bpm ? `${p.bpm} BPM` : null,
    estado.ficha?.animo ? `ánimo: ${estado.ficha.animo}` : null,
    estado.ficha?.instrumentos?.length ? `instrumentos: ${estado.ficha.instrumentos.join(', ')}` : null,
    estado.ficha?.tonalidad ? `tonalidad: ${estado.ficha.tonalidad}` : null,
    estado.descripcion ? `encargo actual: ${estado.descripcion}` : null,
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

/**
 * Quita las referencias a alguien con nombre («in the style of X», «like X»,
 * «como X») y deja el resto del encargo: el modelo a veces se las cuela aunque
 * se le pida estilo traducido.
 */
function sinArtistas(s: string | undefined): string | undefined {
  if (!s) return s;
  let t = s;
  for (let i = 0; i < 4; i++) {
    const nombre = pareceImitacion(t);
    if (!nombre) break;
    const esc = nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t
      .replace(new RegExp(`[,;]?\\s*(?:in the style of|sound(?:s|ing)? like|like|que suene (?:a|como)|al estilo de|estilo de|voz de|rollo|como)\\s+${esc}`, 'giu'), '')
      .replace(new RegExp(esc, 'gu'), '');
  }
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([,.;])/g, '$1').trim();
  return t || undefined;
}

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
  if (r.voz === 'femenina' || r.voz === 'masculina' || r.voz === 'duo' || r.voz === 'coro') salida.voz = r.voz;
  const energia = numero(r.energia, 0, 1);
  if (energia !== undefined) salida.energia = energia;
  const bpm = numero(r.bpm, 40, 220);
  if (bpm !== undefined) salida.bpm = Math.round(bpm);
  if (minutos !== undefined) salida.duracionSeg = Math.round(minutos * 60);
  const letra = limpioDeRiesgo(cadena(r.letra, 600));
  if (letra) salida.letra = letra;
  if (capas && Object.keys(capas).length) salida.capas = capas;
  const descripcion = limpioDeRiesgo(sinArtistas(cadena(o.descripcion, 500)?.replace(/\b\d+(?:[.,]\d+)?\s*hz\b/gi, '').trim()));
  if (descripcion) salida.descripcion = descripcion;
  const animo = limpioDeRiesgo(cadena(r.animo, 60));
  if (animo) salida.animo = animo;
  const instrumentos = (Array.isArray(r.instrumentos) ? r.instrumentos : [])
    .map((x) => limpioDeRiesgo(cadena(x, 30)))
    .filter((x): x is string => !!x)
    .slice(0, 8);
  if (instrumentos.length) salida.instrumentos = instrumentos;
  const tonalidad = cadena(r.tonalidad, 24);
  if (tonalidad) salida.tonalidad = tonalidad;
  const estructura = limpioDeRiesgo(cadena(r.estructura, 80));
  if (estructura) salida.estructura = estructura;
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
  if (s.voz) p.voz = s.voz;
  if (s.energia !== undefined) p.energia = s.energia;
  if (s.bpm !== undefined) p.bpm = s.bpm;
  if (s.duracionSeg !== undefined) p.duracionSeg = s.duracionSeg;
  if (s.letra) p.letra = s.letra;
  if (s.capas) p.capas = { ...(p.capas ?? {}), ...s.capas };
  if (quiere === 'paisaje') p.tipo = 'paisaje';
  else if (quiere === 'cancion') p.tipo = 'cancion';
  return {
    ...estado,
    // La referencia a un artista ya la ha traducido el modelo a estilo: deja de bloquear la receta.
    imitacion: null,
    quiere,
    parcial: p,
    ...(s.n ? { n: s.n } : {}),
    ...(s.nombre && quiere === 'playlist' ? { nombre: s.nombre } : {}),
    ...(s.resumen ? { resumen: s.resumen } : {}),
    ...(s.descripcion ? { descripcion: s.descripcion } : {}),
    ficha: {
      ...(estado.ficha ?? {}),
      ...(s.animo ? { animo: s.animo } : {}),
      ...(s.instrumentos ? { instrumentos: s.instrumentos } : {}),
      ...(s.tonalidad ? { tonalidad: s.tonalidad } : {}),
      ...(s.estructura ? { estructura: s.estructura } : {}),
    },
  };
}
