/**
 * Lo que la charla de Crear lee del cerebro: un resumen de unas líneas, nunca
 * el cerebro entero (plan §4.a, «Cómo lo lee la charla»). Lo activo de tus
 * gustos, el momento que encaja con lo que pides o con la hora, y las tres o
 * cuatro lecciones que tocan. Así la segunda vez pregunta menos: «¿La de
 * siempre para limpiar, o probamos otra?».
 *
 * Topes: 6 líneas y 700 caracteres. Y la red de salud al SALIR: una línea que
 * parezca de salud o que nombre a alguien no viaja, se haya colado como se
 * haya colado.
 */

import { pareceImitacion } from '../reglas';
import { estadoDe, estadoDeLeccion } from './cerebro';
import { cuandoLoSueles, diaHabitual, momentoDelTexto, vecesCercaDeLaHora } from './momentos';
import { textoDeIdioma } from './rasgos';
import { pareceSalud, seGuarda } from './salud';
import { enLista, normalizar } from '../crear/interpretar';
import type { CerebroMusical, Gusto, Leccion, MomentoMusical } from './tipos';

export const MAX_LINEAS = 6;
export const MAX_CARACTERES = 700;
const MAX_LINEA = 200;

function recorta(s: string, n = MAX_LINEA): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const corte = t.slice(0, n - 1);
  const fin = corte.lastIndexOf(', ');
  return `${(fin > n * 0.6 ? corte.slice(0, fin) : corte).replace(/[\s,;:]+$/, '')}…`;
}

const porPeso = <T extends Gusto | Leccion>(a: T, b: T) =>
  Number(!!(b.regla || b.confirmada)) - Number(!!(a.regla || a.confirmada)) || b.pruebas.length - a.pruebas.length || b.ultimaVez - a.ultimaVez;

/** El momento que encaja: el que nombras; si no nombras ninguno, el que sueles pedir a esta hora. */
export function momentoQueEncaja(c: CerebroMusical, opciones: { ahora: number; texto?: string }): MomentoMusical | undefined {
  const dormido = (m: MomentoMusical) => opciones.ahora - m.ultimaVez > 90 * 86_400_000;
  const vivos = c.momentos.filter((m) => !dormido(m));
  const nombrado = momentoDelTexto(opciones.texto);
  // Si nombras un momento que aún no conoce, no te propone otro: lo que pides manda.
  if (nombrado) return vivos.find((m) => m.momento === nombrado);
  const hoy = new Date(opciones.ahora);
  const hora = hoy.getHours();
  return vivos
    // Lo de los sábados no se propone un martes a la misma hora.
    .filter((m) => {
      const dia = diaHabitual(m);
      return dia === null || dia === hoy.getDay();
    })
    .map((m) => ({ m, veces: vecesCercaDeLaHora(m, hora) }))
    .filter((x) => x.veces > 0)
    .sort((a, b) => b.veces - a.veces)[0]?.m;
}

function lineaDelMomento(m: MomentoMusical, nombrado: boolean): string | null {
  const cuando = cuandoLoSueles(m);
  const r = m.receta;
  if (r?.estilo && seGuarda(r.estilo)) {
    const voz = r.conVoz === false ? ', sin voz' : r.voz === 'femenina' ? ', voz femenina' : r.voz === 'masculina' ? ', voz masculina' : r.conVoz ? ', con voz' : '';
    const idioma = r.conVoz && r.idioma ? ` ${textoDeIdioma(r.idioma) ?? ''}` : '';
    return `Para ${m.nombre}${cuando ? ` (lo sueles pedir ${cuando})` : ''} te quedaste con: ${r.estilo}${r.bpm ? `, ${r.bpm} BPM` : ''}${voz}${idioma}.`;
  }
  if (!nombrado) return `A esta hora sueles pedir música para ${m.nombre}.`;
  return cuando ? `Para ${m.nombre} lo sueles pedir ${cuando}.` : null;
}

/** Las lecciones que tocan: las del momento que encaja, las que hablan de lo que pides, y luego las de más peso. */
function leccionesQueTocan(c: CerebroMusical, momento: MomentoMusical | undefined, texto: string, ahora: number, n: number): Leccion[] {
  const t = normalizar(texto);
  const activas = c.lecciones.filter((l) => estadoDeLeccion(l, c, ahora) === 'activa' && seGuarda(l.texto));
  const toca = (l: Leccion) => (momento && l.momento === momento.momento ? 2 : 0) + (l.sobre && t.includes(normalizar(l.sobre)) ? 1 : 0);
  // Una lección de otro momento («para dormir la pides más lenta») no viene a cuento si pides para correr.
  return activas
    .filter((l) => !l.momento || !momento || l.momento === momento.momento || !momentoDelTexto(texto))
    .sort((a, b) => toca(b) - toca(a) || porPeso(a, b))
    .slice(0, n);
}

/**
 * El resumen para la charla. Vacío si aún no sabe nada que esté activo (lo
 * propuesto no viaja: es una sospecha, no un gusto).
 */
export function resumenParaLaCharla(c: CerebroMusical, opciones: { ahora: number; texto?: string }): string {
  const { ahora } = opciones;
  const texto = opciones.texto ?? '';
  // Cada cosa pasa la red antes de entrar en una línea: una colada no se lleva por delante a las buenas.
  const activos = c.gustos.filter((g) => estadoDe(g, ahora) === 'activa' && seGuarda(g.texto)).sort(porPeso);
  const de = (...tipos: Gusto['tipo'][]) => activos.filter((g) => tipos.includes(g.tipo));
  const nunca = new Set(de('nunca').map((g) => normalizar(g.texto)));
  const lineas: string[] = [];

  const estilos = de('estilo', 'epoca')
    .filter((g) => !nunca.has(normalizar(g.texto)))
    .slice(0, 6)
    .map((g) => g.texto);
  const instrumentos = de('instrumento')
    .filter((g) => !nunca.has(normalizar(g.texto)))
    .slice(0, 4)
    .map((g) => g.texto);
  if (estilos.length || instrumentos.length) {
    const partes = [estilos.length ? enLista(estilos) : '', instrumentos.length ? `${estilos.length ? 'y de instrumentos, ' : ''}${enLista(instrumentos)}` : ''];
    lineas.push(`Te gusta: ${partes.filter(Boolean).join('; ')}.`);
  }
  const voces = [...de('voz').slice(0, 2), ...de('idioma').slice(0, 2)].map((g) => g.texto);
  if (voces.length) lineas.push(`Cuando canta: ${enLista(voces)}.`);
  if (nunca.size) lineas.push(`Nunca: ${enLista(de('nunca').slice(0, 5).map((g) => g.texto))}.`);

  const momento = momentoQueEncaja(c, { ahora, texto });
  const lm = momento ? lineaDelMomento(momento, !!momentoDelTexto(texto)) : null;
  if (lm) lineas.push(lm);

  const lecciones = leccionesQueTocan(c, momento, texto, ahora, 4).map((l) => l.texto.charAt(0).toLowerCase() + l.texto.slice(1));
  if (lecciones.length) lineas.push(`De lo que haces: ${lecciones.join('; ')}.`);

  // La red de salida: ni salud ni nombres, aunque algo se hubiera colado al entrar.
  const limpias = lineas.map((l) => recorta(l)).filter((l) => !pareceSalud(l) && !pareceImitacion(l));
  const salida: string[] = [];
  let largo = 0;
  for (const l of limpias.slice(0, MAX_LINEAS)) {
    if (largo + l.length + (salida.length ? 1 : 0) > MAX_CARACTERES) break;
    salida.push(l);
    largo += l.length + (salida.length > 1 ? 1 : 0);
  }
  return salida.join('\n');
}
