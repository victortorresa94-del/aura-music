/**
 * Inventar un artista hablándole a aura: describiéndolo con tus palabras o a partir de un TEMA tuyo
 * (una canción ya hecha). Víctor, 29-nov-2026: «debería poder crear el artista también con la
 * propia aura y en base a un tema». Puro.
 *
 * Va por la MISMA charla de Crear (`/api/aura-studio/charla`): el pedido explica que es un artista
 * y no una canción, y la salida de siempre se traduce a su ADN (estilo, voz, instrumentos, tempo,
 * de qué habla). El nombre viaja en `playlist.nombre`, el único campo de nombre corto que la charla
 * ya sabe leer y limpiar. Lo propuesto RELLENA la ficha de «Nuevo artista»: se cambia a mano y
 * se guarda con el botón de siempre (gratis: es una ficha), pasando por `validarArtista`.
 */

import type { SalidaDeCharla } from '../crear/charla';
import { idDeTempo, imitaA, MAX_INSTRUMENTOS, type IdTempo } from './adn';

/** Lo que se le pide a aura, con el tema de partida si lo hay. */
export function pedidoDeArtista(texto: string, desdeTema?: string): string {
  const base =
    'Quiero que me inventes un ARTISTA, no una canción: una banda o una persona que no existe y que siempre suene a sí misma. ' +
    'En "receta" pon su estilo, sus instrumentos, si canta (conVoz), con qué voz e idioma, su tempo (bpm) y de qué habla (tema); en "receta.animo", cómo suena su voz en 2-5 palabras; ' +
    'en "playlist.nombre", un nombre inventado para el artista que no sea el de nadie real; y en "respuesta", cómo es en una o dos frases. Nada de artistas reales.';
  const tema = desdeTema ? ` Que nazca de mi tema «${desdeTema}»: su sonido es el de esa canción.` : '';
  const suyo = texto.trim() ? ` Lo que quiero: ${texto.trim()}` : '';
  return `${base}${tema}${suyo}`;
}

const VOZ_EN_PALABRAS: Record<NonNullable<SalidaDeCharla['voz']>, string> = {
  femenina: 'Voz femenina',
  masculina: 'Voz masculina',
  duo: 'A dúo',
  coro: 'A coro',
};

export interface ArtistaPropuesto {
  nombre?: string;
  estilo?: string;
  /** Como en las fichas: «Sin voz» o la voz descrita («Voz femenina, cálida y rota»). */
  voz?: string;
  idioma?: string;
  instrumentos: string[];
  tempo?: IdTempo;
  temas?: string;
}

/** La ficha que propone aura, lista para rellenar el formulario. Lo que no dice, no se toca. */
export function artistaDesdeSalida(s: SalidaDeCharla): ArtistaPropuesto {
  const animo = s.animo?.trim();
  let voz: string | undefined;
  if (s.conVoz === false) voz = 'Sin voz';
  else if (s.voz || s.conVoz) voz = [s.voz ? VOZ_EN_PALABRAS[s.voz] : 'Voz', animo].filter(Boolean).join(', ');
  // Un nombre que suena a alguien real no se propone: la ficha sugiere otros.
  const nombre = s.nombre && !imitaA(s.nombre) ? s.nombre : undefined;
  return {
    ...(nombre ? { nombre } : {}),
    ...(s.estilo ? { estilo: s.estilo } : {}),
    ...(voz ? { voz } : {}),
    ...(s.idioma ? { idioma: s.idioma } : {}),
    instrumentos: (s.instrumentos ?? []).slice(0, MAX_INSTRUMENTOS),
    ...(s.bpm ? { tempo: idDeTempo({ min: s.bpm, max: s.bpm }) ?? undefined } : {}),
    ...(s.tema ? { temas: s.tema } : {}),
  };
}
