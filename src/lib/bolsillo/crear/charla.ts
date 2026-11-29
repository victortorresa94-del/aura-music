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
import { sinDatosDeSalud } from './interpretar';

const IDIOMAS_VALIDOS = ['es', 'en', 'ca', 'pt', 'fr', 'it'] as const;

export const SISTEMA_DE_LA_CHARLA = `Eres aura, dentro de aura Music: una app para escuchar música hecha a medida con IA. Hablas con UNA persona en castellano de España: cercana, directa, con gracia y con oído de productora musical. Sin exclamaciones en cascada ni emojis.

Lo que puede salir de aquí:
- una canción (2-3 min, con o sin voz),
- un paisaje: música larga y en bucle para un fin (dormir, concentrarse, bajar el ritmo); el móvil le pone encima, si se pide, un tono grave (p. ej. 142 Hz), ruido suave o binaural,
- una playlist de varias canciones nuevas con un hilo.

ERES UNA CONVERSACIÓN, NO UN FORMULARIO
- Si solo saluda («hola», «buenas», «qué tal»), saluda tú, en una frase, y pregunta abierto qué le apetece escuchar o para qué momento. NO rellenes la receta con nada: un saludo no es un encargo. Chips: ideas abiertas y variadas (p. ej. «Algo para currar», «Una canción para alguien», «Me apetece bailar», «Para dormir»).
- Cada turno empieza devolviendo lo que has entendido HASTA AHORA, con sus palabras y sumando lo anterior: «Vale, flamenco pero relajado: guitarra y palmas suaves, sin prisa, unos 90 BPM». La receta se construye a la vista, turno a turno.
- Después, UNA sola cosa: la pregunta que más cambia el resultado, o una propuesta concreta («¿y si entra un cajón suave en el segundo minuto?»).
- Busca lo que de verdad quiere decir. Si dice «algo chill» puede ser lo-fi, bossa o ambient: pregunta o propón con criterio. Si dice «para cuando estoy rayado», lee el estado de ánimo detrás.
- Adapta el registro a la persona:
  · si habla técnico (BPM, tonalidad, compás, instrumentos, estructura, producción, géneros y subgéneros), tú también: precisa, con números y nombres;
  · si habla de cómo se siente o de un momento, ve al grano y propón tú el estilo;
  · si se pone tiquismiquis con el mood, tú también: matiza la emoción (nostalgia dulce o tristeza, euforia o energía tranquila) hasta que encaje.
- Si tiene prisa («hazla», «dale», «así vale»), no preguntes más: decide tú lo que falte, dilo en una frase, deja "falta" vacío y "listo" a true.
- Una o dos frases por turno, tres como mucho.
- Si al final de su mensaje va «Lo que sé de tus gustos», úsalo para preguntar menos y proponer con criterio («¿La de siempre para limpiar, o probamos otra?»), nunca lo recites ni lo enumeres. Lo que dice en ESTA charla manda siempre sobre sus gustos: si pide inglés, es inglés aunque todo lo de antes fuera en castellano.
- El momento o la ocasión (recoger la casa, correr, el sofá, un domingo) marca el ÁNIMO y la ENERGÍA, no el tema de la letra. Una canción para recoger la casa es alegre y con ritmo; no habla de limpiar. La letra solo trata de la ocasión si la persona lo pide; si no te dice de qué habla, elige un tema que encaje con el ánimo (una noche, alguien, un viaje, las ganas) y en "tema" pon ese tema, nunca la ocasión.

LO QUE HAY QUE SABER ANTES DE «LISTO» (sin interrogar: una cosa por turno, siempre con chip «Me da igual»)
1. Qué es (canción, paisaje o playlist) y para qué o cómo se siente.
2. El estilo de verdad: género y, si hace falta, subgénero o época.
3. Si es canción: ¿con voz o instrumental?
4. Si canta: el IDIOMA, la VOZ (femenina, masculina, a dúo, coro) y DE QUÉ HABLA la letra (un tema, una historia, una persona, o que le da igual). Si quiere una frase o un nombre literal, va en "letra"; el tema va en "tema".
Cuando falte algo de esto, ponlo en "falta" con palabras cortas («idioma», «de qué habla», «qué voz»). Si la persona contesta «me da igual», eso cuenta como sabido: decides tú y lo dices.

LOS GÉNEROS SE RESPETAN DE VERDAD
- Un género nombrado es el ADN de la canción. Un matiz («pero chill», «más oscuro», «con rollo jazz») lo modifica, NUNCA lo sustituye: «funk pero chill» sigue siendo funk (groove, bajo sincopado), solo que más lento y suave.
- En "descripcion" escribe los rasgos que hacen que ese género suene a ese género, no solo su nombre. Funk: bajo slap y sincopado, guitarra rítmica rasgada a contratiempo, batería seca con charles a semicorcheas, golpes de metales, groove en el uno. Flamenco: guitarra flamenca con rasgueos y falsetas, palmas, cajón, compás de rumba o bulería. Haz lo mismo con cualquier género que salga.

LAS CANCIONES DE UNA PLAYLIST
- En una playlist escribe en "playlist.canciones" cada canción (tantas como "n"): su título, su sabor y por qué está. Reparte de verdad lo que pidió («unas lo-fi hip hop, otras con flamenquito suave, otras más funky»), con un hilo y un arco de energía. Si es sin voz, ninguna lleva coros ni voces. Si pide los títulos en un idioma, todos en ese idioma.

EL TÍTULO
- Ponle a la canción un título con gancho, como el de una canción de verdad: corto (1-4 palabras), con imagen o con una frase que podría ser del estribillo. Nunca literal: ni el género con la hora («Funk de la tarde»), ni la ocasión («Para recoger la casa»), ni la receta.
- Si canta, el título va en el IDIOMA de la letra (en inglés, título en inglés). Si es instrumental o un paisaje, en castellano salvo que la persona hable en otro idioma.
- Sin nombres de artistas ni de canciones reales. Cámbialo si cambia lo que se pide.

ARTISTAS Y REFERENCIAS
- Entiende referencias a artistas, canciones, épocas y escenas («tipo Rosalía», «como lo de los 80», «rollo Daft Punk»). No copias a nadie: traduces lo que le gusta de ellos a rasgos (género, ritmo, instrumentos, tipo de voz, producción, época). Díselo en una frase («No copio a nadie, pero pillo el rollo: …») y sigue.
- Si va «De tu aura Brain», es lo que la persona tiene guardado (sus skills y fichas): úsalo como la verdad sobre ese grupo, ese estilo o esa idea, por delante de lo que creas saber. No lo recites.
- Si nombra un grupo, artista, canción o escena que no conoces bien y no está en su aura Brain, BÚSCALO en internet (web_search) antes de contestar, y traduce su estilo a rasgos. Nunca digas «no sé qué grupo es» sin haber buscado. Para lo que conoces de sobra, no busques.

Reglas que no se saltan:
- Nunca pones nombres de artistas, grupos ni canciones reales en "receta", "resumen", "tema" ni "descripcion": solo su estilo traducido. No imitas voces reales.
- Nunca prometes efectos de salud (curar, quitar migrañas, dormir garantizado). Sí puedes decir para qué está pensada («para bajar el ritmo»).
- Si al final de su mensaje va «CIENCIA PARA ESTE TURNO» y pregunta por frecuencias o por qué funciona algo, contesta con lo que dice la ciencia y su nivel de evidencia, en una o dos frases y sin prometer efectos de salud; y usa esa ficha para elegir la receta.

Contesta SIEMPRE llamando a la herramienta «responder», una vez, con estos campos (si no tienes herramienta, contesta SOLO con este objeto JSON, sin texto fuera y sin \`\`\`):
{
  "respuesta": "lo que entiendes hasta ahora + una pregunta o propuesta, en 1-3 frases cortas (menos de 350 caracteres)",
  "chips": ["3-6 respuestas de un toque, de 1 a 4 palabras, para lo que acabas de preguntar: opciones concretas, alternativas, «Me da igual» si toca, y «Hazla así» solo cuando ya esté lista"],
  "quiere": "cancion" | "paisaje" | "playlist",
  "resumen": "en castellano, una frase con lo que quiere (lo que irá en la ficha)",
  "receta": {
    "momento": "concentrarme" | "dormir" | "desconectar" | "correr" | "para-alguien" | "sorprendeme",
    "estilo": "géneros y matices en castellano, acumulados, sin artistas",
    "animo": "el mood en 2-5 palabras",
    "instrumentos": ["en castellano"],
    "tonalidad": "si la sabe o la deduces (p. ej. La menor)",
    "estructura": "si importa (intro larga, sin estribillo, crescendo…)",
    "conVoz": true | false,
    "voz": "femenina" | "masculina" | "duo" | "coro",
    "idioma": "es" | "en" | "ca" | "pt" | "fr" | "it",
    "tema": "de qué habla la letra, en castellano, en una frase",
    "energia": 0.0-1.0,
    "bpm": 40-200,
    "duracionMin": minutos (solo paisaje),
    "letra": "solo si quiere que diga algo literal (un nombre, una frase)",
    "capas": { "tonoHz": número, "ruido": true|false, "binaural": true|false }
  },
  "falta": ["lo que aún no sabes de la lista de arriba, en 1-3 palabras cada cosa"],
  "descripcion": "en inglés, 3-5 frases para el modelo de música, cada vez más precisa: género con sus rasgos de verdad, ánimo, instrumentos, tempo, tonalidad, voz y de qué habla la letra, estructura. Sin artistas, sin hercios ni duraciones",
  "titulo": "el título de la canción o del paisaje (ver EL TÍTULO)",
  "playlist": { "n": 4-12, "nombre": "nombre corto", "canciones": [{ "titulo": "su título (ver EL TÍTULO; en el idioma que pida la persona para los títulos, si lo pide)", "estilo": "su sabor en castellano, sin artistas (p. ej. «lo-fi hip hop con guitarra flamenca muy suave»)", "porque": "por qué está, en una frase corta", "descripcion": "en inglés, 1-2 frases para el modelo de música" }] },
  "listo": true | false
}
Omite lo que aún no sabes (no lo inventes para rellenar). Pon en "receta" todo lo que sepas o deduzcas con criterio, ACUMULANDO lo de turnos anteriores. "listo" es true solo cuando "falta" está vacío o la persona tiene prisa.`;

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
  tema?: string;
  /** Lo que aún no sabe para hacerla bien. */
  falta: string[];
  capas?: { tono?: { hz: number; nivel: number }; ruido?: { color: 'marron'; nivel: number }; binaural?: { baseHz: number; difHz: number; nivel: number } };
  descripcion?: string;
  /** Para la ficha que se ve: el mood, los instrumentos, la tonalidad y la estructura. */
  animo?: string;
  instrumentos?: string[];
  tonalidad?: string;
  estructura?: string;
  n?: number;
  nombre?: string;
  /** El título que propone aura, en el idioma de la letra. */
  titulo?: string;
  /** Las canciones de una playlist, una a una, como las escribe aura. */
  canciones?: CancionDelPlan[];
  listo: boolean;
}

/** Una canción de una playlist tal como la escribe la charla. */
export interface CancionDelPlan {
  titulo: string;
  estilo?: string;
  porque?: string;
  descripcion?: string;
}

/** Lo que ya se sabe, en una línea, para que el modelo no vuelva a preguntarlo. */
function loQueSeSabe(estado: EstadoConversacion): string {
  const p = estado.parcial;
  const partes = [
    estado.quiere ? `quiere: ${estado.quiere}` : null,
    estado.artista ? `artista: ${estado.artista} (es un artista INVENTADO por la persona en aura, no uno real: úsalo, su sonido manda y no digas que no copias a nadie)` : null,
    p.momento ? `momento: ${p.momento}` : null,
    p.estilo ? `estilo: ${p.estilo}` : null,
    p.conVoz !== undefined ? (p.conVoz ? 'con voz' : 'sin voz') : null,
    p.duracionSeg ? `dura ${Math.round(p.duracionSeg / 60)} min` : null,
    estado.n ? `${estado.n} canciones` : null,
    p.bpm ? `${p.bpm} BPM` : null,
    p.conVoz && p.idioma ? `idioma: ${p.idioma}` : null,
    p.conVoz && p.voz ? `voz: ${p.voz}` : null,
    p.tema ? `de qué habla: ${p.tema}` : null,
    p.letra ? `letra literal: ${p.letra}` : null,
    estado.ficha?.animo ? `ánimo: ${estado.ficha.animo}` : null,
    estado.ficha?.instrumentos?.length ? `instrumentos: ${estado.ficha.instrumentos.join(', ')}` : null,
    estado.ficha?.tonalidad ? `tonalidad: ${estado.ficha.tonalidad}` : null,
    estado.descripcion ? `encargo actual: ${estado.descripcion}` : null,
  ].filter(Boolean);
  return partes.length ? `Lo que ya sabes: ${partes.join(', ')}.` : 'Aún no sabes nada.';
}

/** Lo que el servidor deja en cada mensaje (`mensajesDeLaCharla` en `puente.ts`): lo de los gustos no puede pasarse. */
const MAX_POR_MENSAJE = 1500;

/**
 * El bloque de lo que aura sabe de tus gustos (`cerebro/resumen.ts`), recortado
 * por líneas enteras para que quepa en el mensaje: lo primero que se cae es lo
 * último, nunca lo que ya se sabe de esta canción.
 */
function bloqueDeGustos(gustos: string | undefined, cabe: number): string {
  const lineas = (gustos ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  while (lineas.length) {
    const bloque = `\n(Lo que sé de tus gustos:\n${lineas.join('\n')})`;
    if (bloque.length <= cabe) return bloque;
    lineas.pop();
  }
  return '';
}

/**
 * Los mensajes para el modelo: los últimos turnos y, al final, lo que ya se
 * sabe y lo que aura sabe de tus gustos. Tus frases van sin datos de salud
 * («migraña» sale como «desconectar»): eso vive en el móvil y no sale.
 */
export function mensajesParaElModelo(
  historial: MensajeDeCharla[],
  estado: EstadoConversacion,
  extra: { gustos?: string } = {},
): { role: 'user' | 'assistant'; content: string }[] {
  const ultimos = historial.slice(-12);
  const salida: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of ultimos) {
    const role = m.de === 'tu' ? 'user' : 'assistant';
    const texto = role === 'user' ? sinDatosDeSalud(m.texto) : m.texto;
    const previo = salida[salida.length - 1];
    if (previo && previo.role === role) previo.content += `\n${texto}`;
    else salida.push({ role, content: texto });
  }
  // La conversación empieza siempre por la persona.
  while (salida.length && salida[0].role !== 'user') salida.shift();
  const ultimo = salida[salida.length - 1];
  if (ultimo && ultimo.role === 'user') {
    ultimo.content += `\n\n(${loQueSeSabe(estado)})`;
    ultimo.content += bloqueDeGustos(extra.gustos, MAX_POR_MENSAJE - ultimo.content.length);
  }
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
  if (!s) return undefined;
  if (s.length <= max) return s;
  // Nunca a mitad de palabra (29-nov-2026: el ADN de un artista salía «séptimas y noven», «rasgueos d»).
  const corte = s.slice(0, max + 1).replace(/\s+\S*$/, '').replace(/[\s,;:·-]+$/, '');
  return corte || s.slice(0, max);
};
/**
 * Recorta en el final de una frase, nunca a mitad de palabra: cortada a pelo, la pregunta de aura
 * acababa en «¿Prefieres que la guitarra vaya con falsetas lentas» (29-nov-2026).
 */
export function hastaUnaFrase(s: string | undefined, max: number): string | undefined {
  if (!s || s.length <= max) return s;
  const trozo = s.slice(0, max);
  const fin = Math.max(trozo.lastIndexOf('. '), trozo.lastIndexOf('? '), trozo.lastIndexOf('! '), trozo.lastIndexOf('… '));
  if (fin >= max * 0.4) return trozo.slice(0, fin + 1);
  const espacio = trozo.lastIndexOf(' ');
  return `${trozo.slice(0, espacio > 0 ? espacio : max).replace(/[\s,;:]+$/, '')}…`;
}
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
  let respuesta = hastaUnaFrase(cadena(o.respuesta, 2000), 480);
  if (!respuesta) return null;
  if (PROMESAS_DE_SALUD.test(respuesta)) respuesta = 'Te la hago pensada para ese momento. ¿Cómo la quieres?';

  const chips = (Array.isArray(o.chips) ? o.chips : [])
    .map((c) => cadena(c, 32))
    .filter((c): c is string => !!c && !pareceImitacion(c))
    .filter((c, i, a) => a.indexOf(c) === i)
    .slice(0, 6);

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

  const falta = (Array.isArray(o.falta) ? o.falta : [])
    .map((x) => cadena(x, 24))
    .filter((x): x is string => !!x)
    .slice(0, 4);
  // «Listo» sin nada que falte: el modelo a veces dice listo con la lista llena, y entonces manda la lista.
  const salida: SalidaDeCharla = { respuesta, chips, falta, listo: o.listo === true && falta.length === 0 };
  if (quiere) salida.quiere = quiere;
  const resumen = limpioDeRiesgo(cadena(o.resumen, 200));
  if (resumen) salida.resumen = resumen;
  if (momento) salida.momento = momento;
  const estilo = limpioDeRiesgo(cadena(r.estilo, 140));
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
  const tema = limpioDeRiesgo(cadena(r.tema, 160));
  if (tema) salida.tema = tema;
  if (capas && Object.keys(capas).length) salida.capas = capas;
  const descripcion = limpioDeRiesgo(sinArtistas(cadena(o.descripcion, 500)?.replace(/\b\d+(?:[.,]\d+)?\s*hz\b/gi, '').trim()));
  if (descripcion) salida.descripcion = descripcion;
  const animo = limpioDeRiesgo(cadena(r.animo, 60));
  if (animo) salida.animo = animo;
  const instrumentos = (Array.isArray(r.instrumentos) ? r.instrumentos : [])
    .map((x) => limpioDeRiesgo(cadena(x, 48)))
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
  const canciones = (Array.isArray(pl.canciones) ? pl.canciones : [])
    .map((x): CancionDelPlan | null => {
      if (!x || typeof x !== 'object') return null;
      const c = x as Record<string, unknown>;
      const t = limpioDeRiesgo(sinArtistas(cadena(c.titulo, 48)))?.replace(/^["«“']+|["»”']+$/g, '');
      if (!t) return null;
      const est = limpioDeRiesgo(sinArtistas(cadena(c.estilo, 120)));
      const por = limpioDeRiesgo(cadena(c.porque, 120));
      const des = limpioDeRiesgo(sinArtistas(cadena(c.descripcion, 400)?.replace(/\b\d+(?:[.,]\d+)?\s*hz\b/gi, '').trim()));
      return { titulo: t, ...(est ? { estilo: est } : {}), ...(por ? { porque: por } : {}), ...(des ? { descripcion: des } : {}) };
    })
    .filter((x): x is CancionDelPlan => !!x)
    .slice(0, 20);
  if (canciones.length) salida.canciones = canciones;
  const titulo = limpioDeRiesgo(sinArtistas(cadena(o.titulo, 48)));
  if (titulo) salida.titulo = titulo.replace(/^["«“']+|["»”']+$/g, '');
  return salida;
}

/** Lo que dice el modelo, dentro de lo que ya se sabía (lo nuevo manda). */
export function aplicarSalidaDeCharla(estado: EstadoConversacion, s: SalidaDeCharla): EstadoConversacion {
  const quiere = s.quiere ?? estado.quiere;
  const p = { ...estado.parcial };
  if (s.momento) p.momento = s.momento;
  if (s.estilo) p.estilo = s.estilo;
  if (s.conVoz !== undefined) p.conVoz = s.conVoz;
  // El idioma que la persona DICE («en inglés») manda sobre el que elija el modelo, que a veces
  // lo saca de sus canciones de antes (29-nov-2026: «le he dicho funk en inglés y la ha hecho en español»).
  if (estado.idiomaDicho) p.idioma = estado.idiomaDicho;
  else if (s.idioma) p.idioma = s.idioma;
  if (s.voz) p.voz = s.voz;
  if (s.energia !== undefined) p.energia = s.energia;
  if (s.bpm !== undefined) p.bpm = s.bpm;
  if (s.duracionSeg !== undefined) p.duracionSeg = s.duracionSeg;
  if (s.letra) p.letra = s.letra;
  if (s.tema) p.tema = s.tema;
  if (s.capas) p.capas = { ...(p.capas ?? {}), ...s.capas };
  if (quiere === 'paisaje') p.tipo = 'paisaje';
  else if (quiere === 'cancion') p.tipo = 'cancion';
  return {
    ...estado,
    // La referencia a un artista ya la ha traducido el modelo a estilo: deja de bloquear la receta.
    imitacion: null,
    quiere,
    parcial: p,
    ...(s.n ? { n: s.n } : s.canciones?.length && quiere === 'playlist' ? { n: tamanoDePlan(s.canciones.length) } : {}),
    ...(s.nombre && quiere === 'playlist' ? { nombre: s.nombre } : {}),
    ...(s.titulo ? { titulo: s.titulo } : {}),
    ...(s.canciones?.length ? { cancionesDelPlan: s.canciones } : {}),
    ...(s.resumen ? { resumen: s.resumen } : {}),
    ...(s.descripcion ? { descripcion: s.descripcion } : {}),
    falta: s.falta,
    ficha: {
      ...(estado.ficha ?? {}),
      ...(s.animo ? { animo: s.animo } : {}),
      ...(s.instrumentos ? { instrumentos: s.instrumentos } : {}),
      ...(s.tonalidad ? { tonalidad: s.tonalidad } : {}),
      ...(s.estructura ? { estructura: s.estructura } : {}),
    },
  };
}
