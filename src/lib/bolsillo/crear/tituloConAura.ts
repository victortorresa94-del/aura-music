/**
 * Que aura elija el título de una canción según su letra (29-nov-2026: «haz que aura
 * pueda elegir el nombre también de las canciones cuando la edito, según letra»).
 *
 * Usa la misma charla de Crear, que ya sabe poner títulos (corto, con gancho, nunca
 * literal y en el idioma de la letra): se le pasa la letra que canta la versión que
 * suena y su receta, y se queda solo con el título. Propone; el cambio lo hace la persona.
 */

import type { Receta } from '../tipos';
import { estadoDesdeReceta } from './editarConAura';
import { pedirCharla } from './pedirCharla';

/** La letra sin marcas de tiempo ni de sección, para leerla. */
export function letraParaLeer(letra: string): string {
  return letra
    .replace(/\[[^\]]*\]|<[^>]*>/g, ' ')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' / ');
}

/** Lo que se le dice a aura para que proponga el título. */
export function peticionDeTitulo(receta: Receta, letra: string | undefined, tituloActual: string): string {
  const texto = letra ? letraParaLeer(letra).slice(0, 900) : '';
  return [
    `Ponle un título a esta canción (ahora se llama «${tituloActual}»).`,
    texto ? `Su letra: «${texto}».` : `No tiene letra: es ${receta.estilo ?? 'instrumental'}.`,
    'Elige el título leyendo la letra: una frase o una imagen que salga de ella, en su idioma. Devuélvelo en "titulo" y en la respuesta dilo en una frase.',
  ].join(' ');
}

export async function tituloConAura(
  receta: Receta,
  letra: string | undefined,
  tituloActual: string,
  dependencias: { pedir?: typeof pedirCharla } = {},
): Promise<string | null> {
  const pedir = dependencias.pedir ?? pedirCharla;
  const salida = await pedir([{ de: 'tu', texto: peticionDeTitulo(receta, letra, tituloActual) }], estadoDesdeReceta(receta), { gustos: async () => '' }).catch(() => null);
  const t = salida?.titulo?.trim();
  return t && t.toLowerCase() !== tituloActual.trim().toLowerCase() ? t : null;
}
