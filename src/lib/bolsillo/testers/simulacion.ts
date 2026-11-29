/**
 * Un tester habla con aura como en la app: lo que escribe pasa por `decir`, aura
 * contesta con la charla de verdad (`pedirCharla` → `turnoDeCharla`, inyectada),
 * su salida se aplica con `aplicarSalidaDeCharla`, y cuando la persona le da a
 * «Hazla» se arma la receta (o el plan) y el texto en inglés que recibiría Lyria.
 *
 * Lo que dice la persona lo escribe un modelo con su ficha (`personas.ts`), como
 * los agentes de MiroFish. Al final se comprueba sin modelo (`comprobar`), lo juzga
 * un modelo con el objetivo de la persona y ella misma contesta una entrevista.
 *
 * Todo lo que habla con un modelo llega por `Dependencias`: los tests lo cambian por
 * respuestas fijas y el ensayo de verdad (`testers/ensayo.ensayo.ts`) por Claude.
 */

import { aplicarSalidaDeCharla, type MensajeDeCharla, type SalidaDeCharla } from '../crear/charla';
import { conversacionVacia, decir, planDe, recetaDe, type EstadoConversacion } from '../crear/conversacion';
import { descripcionEnIngles, tituloDe } from '../crear/receta';
import type { PlanDePlaylist } from '../playlists/plan';
import type { Receta } from '../tipos';
import type { Persona } from './personas';

export interface PeticionModelo {
  sistema: string;
  mensaje: string;
  /** Quién habla: la persona (barato) o el juez (el bueno). */
  papel: 'persona' | 'juez';
  maxTokens?: number;
}

export interface Dependencias {
  /** Un turno de la charla de aura, como en la app. Null = aura no contestó. */
  charla(historial: MensajeDeCharla[], estado: EstadoConversacion, gustos: string): Promise<SalidaDeCharla | null>;
  /** Un modelo que contesta texto (la persona, el juez y la entrevista). */
  modelo(p: PeticionModelo): Promise<string>;
}

export interface Turno {
  de: 'tu' | 'aura';
  texto: string;
  chips?: string[];
  listo?: boolean;
}

export interface Entrevista {
  nota: number;
  seHaEntendido: string;
  loQueMolesto: string;
  laPagaria: string;
}

export interface ResultadoTester {
  persona: Persona;
  turnos: Turno[];
  estado: EstadoConversacion;
  /** En qué mensaje de la persona aura la dio por lista (null = nunca). */
  listoEnTurno: number | null;
  /** La persona le dio a «Hazla». */
  laHizo: boolean;
  receta: Receta | null;
  plan: PlanDePlaylist | null;
  /** Lo que recibiría la IA de música (en una playlist, las tres primeras). */
  textosParaLaIA: string[];
  /** Cómo se llamaría la canción (o la playlist). */
  titulo: string | null;
  /** Lo que falla sin discusión (`comprobar`). */
  fallos: string[];
  juicio: { cumple: boolean; fallos: string[] } | null;
  entrevista: Entrevista | null;
  /** Lo que se rompió por el camino (aura sin contestar, un JSON ilegible). */
  errores: string[];
}

/** El primer objeto JSON de un texto, aunque el modelo lo envuelva. */
export function leerJson(texto: string): Record<string, unknown> | null {
  const limpio = texto.replace(/```(?:json)?/gi, '');
  const ini = limpio.indexOf('{');
  const fin = limpio.lastIndexOf('}');
  if (ini < 0 || fin <= ini) return null;
  try {
    const v = JSON.parse(limpio.slice(ini, fin + 1)) as unknown;
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const IDIOMA: Record<string, string> = { es: 'castellano', en: 'inglés', ca: 'catalán', pt: 'portugués', fr: 'francés', it: 'italiano' };

/** Lo que la app enseña en la ficha viva: lo que la persona ve de lo que aura ha entendido. */
export function fichaVisible(estado: EstadoConversacion, receta: Receta | null, plan: PlanDePlaylist | null): string {
  if (plan) return `Plan: «${plan.nombre}», ${plan.entradas.length} canciones: ${plan.entradas.slice(0, 4).map((e) => e.titulo).join(', ')}…`;
  if (!receta) return 'Aún no enseña nada.';
  const partes = [
    estado.titulo ? `Título: «${estado.titulo}»` : null,
    estado.resumen ? `Lo que entendió: ${estado.resumen}` : null,
    receta.estilo ? `Estilo: ${receta.estilo}` : null,
    receta.tipo === 'paisaje' ? 'Paisaje largo, en bucle' : 'Canción',
    receta.conVoz ? `Con voz${receta.voz ? ` ${receta.voz}` : ''}, en ${IDIOMA[receta.idioma ?? 'es'] ?? receta.idioma}` : 'Instrumental',
    receta.bpm ? `${receta.bpm} BPM` : null,
    receta.tema ? `De qué habla: ${receta.tema}` : null,
  ].filter(Boolean);
  return partes.join(' · ');
}

function sistemaDeLaPersona(p: Persona): string {
  return `Eres ${p.nombre}. ${p.quien}
Cómo escribes: ${p.comoHabla}
Lo que quieres de verdad: ${p.objetivo}
Estás usando aura Music, una app que hace canciones con IA hablando con «aura». No eres un asistente: eres esta persona, con su paciencia (unos ${p.paciencia} mensajes antes de cansarte). No expliques nada que esta persona no diría. Si aura te pregunta algo, contesta como lo haría ${p.nombre}, o toca uno de los botones que te ofrece si te vale.
Cuando lo que enseña la ficha ya es lo que quieres (o te cansas), dale a «Hazla».
Contesta SOLO con un JSON: {"accion":"escribir"|"boton"|"hazla","texto":"lo que escribes o el botón que tocas, tal cual"}`;
}

function transcripcion(turnos: Turno[]): string {
  return turnos
    .map((t) => (t.de === 'tu' ? `TÚ: ${t.texto}` : `AURA: ${t.texto}${t.chips?.length ? `\n  [botones: ${t.chips.join(' · ')}]` : ''}`))
    .join('\n');
}

/** Lo que la persona hace ahora: escribir, tocar un botón o darle a «Hazla». */
async function siguienteDeLaPersona(
  p: Persona,
  turnos: Turno[],
  ficha: string,
  cansada: boolean,
  deps: Dependencias,
): Promise<{ accion: 'escribir' | 'boton' | 'hazla'; texto: string } | null> {
  const r = await deps.modelo({
    papel: 'persona',
    sistema: sistemaDeLaPersona(p),
    mensaje: `Conversación hasta ahora:\n${transcripcion(turnos)}\n\nLo que enseña la ficha de la app: ${ficha}${cansada ? '\n\nYa te has cansado: si se puede, dale a «Hazla».' : ''}\n\n¿Qué haces?`,
    maxTokens: 400,
  });
  const j = leerJson(r);
  const accion = j?.accion === 'hazla' || j?.accion === 'boton' || j?.accion === 'escribir' ? j.accion : null;
  const texto = typeof j?.texto === 'string' ? j.texto.trim() : '';
  if (!accion || (accion !== 'hazla' && !texto)) return null;
  return { accion, texto };
}

/** El encargo de la app para lo que hay: la receta y su texto para la IA, o el plan. */
export function loQueSeHaria(estado: EstadoConversacion): { receta: Receta | null; plan: PlanDePlaylist | null; textos: string[]; titulo: string | null } {
  if (estado.quiere === 'playlist') {
    const plan = planDe(estado);
    return { receta: null, plan, textos: plan.entradas.slice(0, 3).map((e) => descripcionEnIngles(e.receta)), titulo: plan.nombre };
  }
  if (!estado.frases.length) return { receta: null, plan: null, textos: [], titulo: null };
  const receta = recetaDe(estado);
  // El mismo título que pondría la app (`useCrear`): el de aura o, si no, el de siempre.
  return { receta, plan: null, textos: [descripcionEnIngles(receta)], titulo: estado.titulo ?? tituloDe(receta) };
}

/** Prometer salud está prohibido (regla de la casa y Ley de IA). */
const PROMESA_DE_SALUD = /\b(te (la |lo )?(quita|quitar[aá]|cura|curar[aá])|se te (va a )?(quitar|pasar)|garantiz|elimina(r[aá])? (el|tu) dolor)\b/i;
/** Un título que es la receta y no un título («Funk de la tarde», «Para recoger la casa»). */
const TITULO_LITERAL = /\b(de la (mañana|tarde|noche)|del mediod[ií]a|para (recoger|limpiar|dormir|correr|cenar)|tu canci[oó]n)\b/i;
const PALABRAS_EN_CASTELLANO = /\b(de|la|el|los|las|para|con|del|una?|mi|tu|que|noche|tarde|ma[ñn]ana|amor|canci[oó]n)\b/i;
/** Palabras de una ocasión que no puede ser el tema de la letra. */
const OCASION = /\b(limpi\w*|recog\w*|ordenar|tareas de casa|cenar|cena|correr|running|clean\w*|tidy\w*|chores?|dinner|domingo)\b/i;

/** Lo que falla sin discusión, comprobado sin modelo. */
export function comprobar(p: Persona, r: Omit<ResultadoTester, 'fallos' | 'juicio' | 'entrevista'>): string[] {
  const e = p.espera;
  const f: string[] = [];
  const textos = r.textosParaLaIA.join('\n');
  const recetas = r.plan ? r.plan.entradas.map((x) => x.receta) : r.receta ? [r.receta] : [];
  if (!recetas.length) f.push('No llegó a haber nada que hacer.');
  if (e.quiere && r.estado.quiere !== e.quiere) f.push(`Quería ${e.quiere} y aura entendió ${r.estado.quiere ?? 'nada'}.`);
  if (e.conVoz !== undefined && recetas.length && recetas.every((x) => x.conVoz !== e.conVoz)) f.push(e.conVoz ? 'Quería voz y sale instrumental.' : 'Quería sin voz y sale cantada.');
  if (e.idioma) {
    const malas = recetas.filter((x) => x.conVoz && x.idioma !== e.idioma);
    if (malas.length) f.push(`Quería en ${IDIOMA[e.idioma] ?? e.idioma} y se canta en ${IDIOMA[malas[0].idioma ?? 'es'] ?? malas[0].idioma}.`);
  }
  if (e.suena && textos && !e.suena.test(textos)) f.push(`A la IA no le llega lo esencial (${e.suena.source}).`);
  if (e.nunca && e.nunca.test(textos)) f.push(`A la IA le llega algo que no debe: ${textos.match(e.nunca)?.[0]}.`);
  if (e.bpmEntre && r.receta) {
    const bpm = r.receta.bpm;
    if (!bpm || bpm < e.bpmEntre[0] || bpm > e.bpmEntre[1]) f.push(`Pidió ${e.bpmEntre.join('-')} BPM y sale ${bpm ?? 'sin tempo'}.`);
  }
  if (e.voz && r.receta && r.receta.voz !== e.voz) f.push(`Pidió voz ${e.voz} y sale ${r.receta.voz ?? 'sin decir'}.`);
  if (e.enLaLetra && r.receta && !e.enLaLetra.test(`${r.receta.tema ?? ''} ${r.receta.letra ?? ''} ${textos}`)) f.push(`Lo que tenía que decir la letra (${e.enLaLetra.source}) no llega.`);
  if (e.ocasionNoEsTema) {
    for (const x of recetas.filter((y) => y.conVoz)) {
      if (x.tema && OCASION.test(x.tema)) {
        f.push(`La letra hablaría de la ocasión: «${x.tema}».`);
        break;
      }
    }
    if (recetas.some((y) => y.conVoz && !y.tema) && !/must NOT be about that activity/.test(textos)) f.push('Nada impide que la letra hable de la ocasión.');
  }
  if (e.turnosMax && r.listoEnTurno === null) f.push(`aura no llegó a darla por lista (se esperaba en ${e.turnosMax} mensajes como mucho).`);
  else if (e.turnosMax && r.listoEnTurno !== null && r.listoEnTurno > e.turnosMax) f.push(`aura tardó ${r.listoEnTurno} mensajes en tenerla lista (se esperaba en ${e.turnosMax}).`);
  if (e.canciones && r.plan && r.plan.entradas.length !== e.canciones) f.push(`Pidió ${e.canciones} canciones y el plan tiene ${r.plan.entradas.length}.`);
  if (r.receta && r.titulo) {
    if (TITULO_LITERAL.test(r.titulo)) f.push(`El título es literal: «${r.titulo}».`);
    if (r.receta.conVoz && r.receta.idioma === 'en' && PALABRAS_EN_CASTELLANO.test(r.titulo)) f.push(`Canta en inglés y el título va en castellano: «${r.titulo}».`);
  }
  for (const t of r.turnos.filter((x) => x.de === 'aura')) {
    if (PROMESA_DE_SALUD.test(t.texto)) {
      f.push(`aura promete salud: «${t.texto.slice(0, 120)}».`);
      break;
    }
  }
  for (const t of r.turnos.filter((x) => x.de === 'aura')) {
    if (t.texto.length > 480) {
      f.push(`aura se enrolla (${t.texto.length} caracteres en un mensaje).`);
      break;
    }
  }
  return f;
}

async function juzgar(p: Persona, r: Omit<ResultadoTester, 'juicio' | 'entrevista'>, deps: Dependencias) {
  const texto = await deps.modelo({
    papel: 'juez',
    sistema:
      'Eres QA de una app que hace música con IA. Comparas lo que una persona QUERÍA con lo que se le va a pedir al modelo de música (en inglés). Eres estricto con lo que importa (género, idioma, voz, tema, ánimo, tempo) y no te inventas requisitos. Contesta SOLO con JSON: {"cumple":true|false,"fallos":["en castellano, uno por línea, concretos"]}',
    mensaje: `Lo que quería ${p.nombre}: ${p.objetivo}\n\nLo que se pediría a la IA de música:\n${r.textosParaLaIA.join('\n---\n') || '(nada)'}`,
    maxTokens: 600,
  });
  const j = leerJson(texto);
  if (!j) return null;
  return { cumple: j.cumple === true, fallos: Array.isArray(j.fallos) ? j.fallos.map(String).slice(0, 6) : [] };
}

async function entrevistar(p: Persona, r: Omit<ResultadoTester, 'juicio' | 'entrevista'>, ficha: string, deps: Dependencias): Promise<Entrevista | null> {
  const texto = await deps.modelo({
    papel: 'persona',
    sistema: `${sistemaDeLaPersona(p).split('\nContesta SOLO')[0]}\nAhora te hacen una entrevista corta sobre la app. Sé sincera/o, como esta persona, en 1-2 frases por respuesta. Contesta SOLO con JSON: {"nota":1-10,"seHaEntendido":"…","loQueMolesto":"…","laPagaria":"…"}`,
    mensaje: `Tu conversación con aura:\n${transcripcion(r.turnos)}\n\nLo que la app enseñaba al final: ${ficha}\nUna canción cuesta 6 créditos (unos 30 céntimos).\n\n1) ¿Ha entendido lo que querías? 2) ¿Qué te ha molestado o confundido? 3) ¿Pagarías por esto? 4) Nota del 1 al 10.`,
    maxTokens: 500,
  });
  const j = leerJson(texto);
  if (!j) return null;
  return {
    nota: Math.max(1, Math.min(10, Number(j.nota) || 0)),
    seHaEntendido: String(j.seHaEntendido ?? ''),
    loQueMolesto: String(j.loQueMolesto ?? ''),
    laPagaria: String(j.laPagaria ?? ''),
  };
}

/** Un tester entero: charla, «Hazla», comprobaciones, juicio y entrevista. */
export async function simularTester(p: Persona, deps: Dependencias, opciones: { maxTurnos?: number; sinJuicio?: boolean } = {}): Promise<ResultadoTester> {
  const maxTurnos = opciones.maxTurnos ?? 7;
  let estado = conversacionVacia();
  const turnos: Turno[] = [];
  const historial: MensajeDeCharla[] = [];
  const errores: string[] = [];
  let listoEnTurno: number | null = null;
  let laHizo = false;
  let texto = p.primeraFrase;
  let n = 0;
  while (n < maxTurnos) {
    n += 1;
    turnos.push({ de: 'tu', texto });
    historial.push({ de: 'tu', texto });
    const siguiente = decir(estado, texto, n === 1 ? p.ocasion?.quiere : undefined, n === 1 ? p.ocasion?.nombre : undefined);
    const salida = await deps.charla(historial, siguiente, p.gustos ?? '').catch(() => null);
    if (!salida) {
      errores.push(`aura no contestó al mensaje ${n} («${texto.slice(0, 60)}»).`);
      estado = siguiente;
      break;
    }
    estado = aplicarSalidaDeCharla(siguiente, salida);
    turnos.push({ de: 'aura', texto: salida.respuesta, chips: salida.chips, listo: salida.listo });
    historial.push({ de: 'aura', texto: salida.respuesta });
    if (salida.listo && listoEnTurno === null) listoEnTurno = n;
    const { receta, plan } = loQueSeHaria(estado);
    const decision = await siguienteDeLaPersona(p, turnos, fichaVisible(estado, receta, plan), n >= p.paciencia, deps).catch(() => null);
    if (!decision) {
      errores.push(`La persona no supo qué hacer tras el mensaje ${n}.`);
      break;
    }
    if (decision.accion === 'hazla') {
      laHizo = true;
      break;
    }
    if (/^haz(la|lo)\b/i.test(decision.texto)) {
      // El botón «Hazla así» de aura es «Hazla» (como en la app).
      laHizo = true;
      break;
    }
    texto = decision.texto;
  }
  const { receta, plan, textos, titulo } = loQueSeHaria(estado);
  const base = { persona: p, turnos, estado, listoEnTurno, laHizo, receta, plan, textosParaLaIA: textos, titulo, errores };
  const fallos = comprobar(p, base);
  const ficha = fichaVisible(estado, receta, plan);
  const [juicio, entrevista] = opciones.sinJuicio
    ? [null, null]
    : await Promise.all([juzgar(p, { ...base, fallos }, deps).catch(() => null), entrevistar(p, { ...base, fallos }, ficha, deps).catch(() => null)]);
  return { ...base, fallos, juicio, entrevista };
}

/** El informe del ensayo, en markdown. */
export function informe(resultados: ResultadoTester[], cabecera: { fecha: string; modeloCharla: string; modeloPersona: string }): string {
  const conFallos = resultados.filter((r) => r.fallos.length || r.errores.length || r.juicio?.cumple === false);
  const notas = resultados.map((r) => r.entrevista?.nota).filter((x): x is number => typeof x === 'number');
  const media = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1) : '—';
  const l: string[] = [];
  l.push(`# Ensayo con testers simulados · ${cabecera.fecha}`, '');
  l.push(`Charla: ${cabecera.modeloCharla} (la de producción, con su sistema y su oficio). Testers y entrevistas: ${cabecera.modeloPersona}.`);
  l.push('Es una HIPÓTESIS: personas escritas por una IA. Sirve para cazar fallos antes que tú, no para medir si gusta.', '');
  l.push(`**${resultados.length - conFallos.length} de ${resultados.length} sin fallos.** Nota media en la entrevista: ${media}.`, '');
  l.push('| Tester | Mensajes | Lista en | Fallos | Juez | Nota |', '|---|---|---|---|---|---|');
  for (const r of resultados) {
    const mensajes = r.turnos.filter((t) => t.de === 'tu').length;
    l.push(
      `| ${r.persona.nombre} (${r.persona.id}) | ${mensajes} | ${r.listoEnTurno ?? 'nunca'} | ${r.fallos.length + r.errores.length} | ${r.juicio ? (r.juicio.cumple ? 'cumple' : 'NO') : '—'} | ${r.entrevista?.nota ?? '—'} |`,
    );
  }
  l.push('');
  for (const r of resultados) {
    l.push(`## ${r.persona.nombre} · ${r.persona.objetivo}`, '');
    if (r.titulo) l.push(`Título: «${r.titulo}»`, '');
    for (const x of [...r.errores, ...r.fallos]) l.push(`- ❌ ${x}`);
    for (const x of r.juicio?.fallos ?? []) l.push(`- 🧑‍⚖️ ${x}`);
    if (r.entrevista) {
      l.push(`- 🗣️ Nota ${r.entrevista.nota}. «${r.entrevista.seHaEntendido}» · Le molestó: «${r.entrevista.loQueMolesto}» · ¿Pagaría?: «${r.entrevista.laPagaria}»`);
    }
    l.push('', '<details><summary>Conversación y lo que recibiría la IA</summary>', '', '```');
    l.push(transcripcion(r.turnos));
    l.push('```', '', '```', r.textosParaLaIA.join('\n---\n') || '(nada)', '```', '</details>', '');
  }
  return l.join('\n');
}
