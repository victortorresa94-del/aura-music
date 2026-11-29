/**
 * Arrastrar canciones de un sitio a otro (en el PC, como en Spotify): se coge una
 * canción de cualquier lista y se suelta en una playlist o un artista de «Tu
 * biblioteca». Víctor, 29-nov-2026: «debería poder arrastrar canciones manualmente
 * de un sitio a otro». En el móvil lo mismo va por el botón «Mover» de la canción.
 */

/** El tipo propio de lo que se arrastra: así no se confunde con un texto o un enlace. */
export const TIPO_CANCION = 'application/x-aura-cancion';

type ConDatos = { dataTransfer: DataTransfer | null };

export function empezarArrastre(e: ConDatos, cancionId: string, titulo: string): void {
  if (!e.dataTransfer) return;
  e.dataTransfer.setData(TIPO_CANCION, cancionId);
  // Fuera de la app se suelta como su título (en una nota, en un correo).
  e.dataTransfer.setData('text/plain', titulo);
  e.dataTransfer.effectAllowed = 'copyMove';
}

/** ¿Lo que pasa por encima es una canción de aura Music? */
export function llevaCancion(e: ConDatos): boolean {
  return !!e.dataTransfer && Array.from(e.dataTransfer.types).includes(TIPO_CANCION);
}

export function cancionArrastrada(e: ConDatos): string | null {
  const id = e.dataTransfer?.getData(TIPO_CANCION) ?? '';
  return /^[\w-]{3,80}$/.test(id) ? id : null;
}
