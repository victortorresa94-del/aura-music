/**
 * Cambiar una canción YA HECHA hablándole a aura. Víctor, 29-nov-2026: «debería poder editar
 * una canción también mediante aura y prompting una ya creada». Puro.
 *
 * Es la MISMA charla de Crear (`charla.ts`, mismo servidor, mismo sistema), sembrada con la
 * receta de la versión que tienes delante: así aura sabe lo que ya hay («encargo actual») y solo
 * cambia lo que pides. Lo que devuelve se aplica sobre esa receta, nunca desde cero: un cambio de
 * ritmo no tiene por qué perder la letra, el idioma ni el motor.
 *
 * Nada se gasta aquí: la nueva receta se enseña con su precio y se hace con un toque (la regla de
 * la casa, «nada se gasta sin que lo veas»).
 */

import { elegirMotor, motor, sirvePara } from '../motores';
import type { Receta } from '../tipos';
import type { EstadoConversacion } from './conversacion';

/** La conversación de partida: todo lo de la receta ya se sabe y no falta nada. */
export function estadoDesdeReceta(r: Receta): EstadoConversacion {
  return {
    quiere: r.tipo,
    parcial: {
      tipo: r.tipo,
      momento: r.momento,
      conVoz: r.conVoz,
      idioma: r.idioma,
      voz: r.voz,
      duracionSeg: r.duracionSeg,
      bpm: r.bpm,
      energia: r.energia,
      estilo: r.estilo,
      letra: r.letra,
      tema: r.tema,
      capas: r.capas,
      artistaId: r.artistaId,
    },
    frases: [r.frase],
    respondidas: ['momento', 'voz', 'duracion', 'tamano', 'capas'],
    imitacion: null,
    resumen: r.frase,
    descripcion: r.descripcion,
    falta: [],
  };
}

/** El primer mensaje para aura: deja claro que la canción existe y que se pide un CAMBIO. */
export function pedidoDeCambio(instruccion: string): string {
  return `Esta canción ya está hecha y quiero cambiarle algo. Cambia solo esto y deja lo demás como está: ${instruccion.trim()}`;
}

/**
 * La receta nueva: la de la versión, con lo que la charla cambió encima. El tipo no cambia (una
 * canción sigue siendo una canción). Si ahora canta y el motor no sabe cantar, se elige uno que sí.
 */
export function recetaEditada(original: Receta, estado: EstadoConversacion, opciones: { falso?: boolean } = {}): Receta {
  const p = estado.parcial;
  const conVoz = p.conVoz ?? original.conVoz;
  const nueva: Receta = {
    ...original,
    ...(p.momento ? { momento: p.momento } : {}),
    ...(p.estilo ? { estilo: p.estilo } : {}),
    conVoz,
    ...(p.idioma ? { idioma: p.idioma } : {}),
    ...(p.voz ? { voz: p.voz } : {}),
    ...(p.bpm !== undefined ? { bpm: p.bpm } : {}),
    ...(p.energia !== undefined ? { energia: p.energia } : {}),
    ...(p.tema ? { tema: p.tema } : {}),
    ...(p.capas ? { capas: p.capas } : {}),
    ...(original.tipo === 'paisaje' && p.duracionSeg ? { duracionSeg: p.duracionSeg } : {}),
    ...(estado.descripcion ? { descripcion: estado.descripcion } : {}),
  };
  // Sin voz no hay letra que cantar; con voz, la letra nueva si la hay.
  if (!conVoz) delete nueva.letra;
  else if (p.letra) nueva.letra = p.letra;
  if (opciones.falso) return { ...nueva, motor: 'falso' };
  if (!sirvePara(motor(nueva.motor), nueva)) nueva.motor = elegirMotor(nueva);
  return nueva;
}

/** La frase que queda en la versión: lo que pediste, corto y con mayúscula («Con cajón y más lenta»). */
export function cambioDe(instrucciones: string[]): string {
  const t = instrucciones
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' · ');
  if (!t) return 'Cambiada con aura';
  const corto = t.length > 60 ? `${t.slice(0, 59).replace(/[\s,;:·]+\S*$/, '')}…` : t;
  return corto.charAt(0).toUpperCase() + corto.slice(1);
}
