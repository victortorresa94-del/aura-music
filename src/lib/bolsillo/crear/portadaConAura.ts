/**
 * La portada de una canción hecha con aura Studio (GPT Image 2.5), opcional:
 * por defecto la portada es generativa y gratis. Víctor, 28-nov-2026: «que se
 * genere una portada también con el propio aura Studio, opcional».
 *
 * - El prompt es CORTO y con gusto (la guía de prompteo de aura: tres bloques,
 *   referencias de gusto, sin listas de prohibiciones), y NUNCA lleva texto:
 *   el título se pinta encima en la app, un modelo lo escribiría mal.
 * - Va por el puente (`/api/aura-studio/fal`, `op:'image'`): cobra el monedero
 *   de aura con sus frenos. El puente fija el modelo y el formato.
 * - La imagen se guarda DENTRO de la canción, reducida a 640 px: la URL que
 *   devuelve el proveedor caduca, y perder la portada que elegiste es perderla.
 */

import { obtenerToken } from '../cuenta';
import { creditosDeCosteEur } from '../precios';

/** Lo que cuesta GPT Image 2.5 a aura Studio (`api/_precios.ts`, `EUR_POR_IMAGEN`). */
const EUR_DE_PORTADA = 0.07;
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';
import { sinDatosDeSalud } from './interpretar';
import type { Cancion, Portada, Receta } from '../tipos';

/** Lo que cuesta, con la regla de aura Studio (0,07 € de GPT Image 2.5, `EUR_POR_IMAGEN`): 5 créditos. */
export const CREDITOS_DE_PORTADA = creditosDeCosteEur(EUR_DE_PORTADA);

function limpio(s: string | undefined, max = 120): string | undefined {
  if (!s) return undefined;
  let t = sinDatosDeSalud(s).replace(/\s+/g, ' ').trim();
  if (!t || pareceImitacion(t) || PROMESAS_DE_SALUD.test(t)) return undefined;
  t = t.slice(0, max);
  return t;
}

/** El prompt de la portada, en castellano (GPT Image lo entiende) y sin un solo texto dentro. */
export function promptDePortada(cancion: Pick<Cancion, 'titulo' | 'porque' | 'tipo'>, receta?: Pick<Receta, 'estilo' | 'tema'>): string {
  const titulo = limpio(cancion.titulo, 80);
  const estilo = limpio(receta?.estilo, 80);
  const tema = limpio(receta?.tema, 120);
  const porque = limpio(cancion.porque, 140);
  const idea = [
    titulo ? `una canción llamada «${titulo}»` : 'una canción',
    estilo ? `de ${estilo}` : null,
    tema ? `que habla de ${tema}` : porque ? `pensada ${porque.replace(/^para\s+/i, 'para ')}` : null,
  ]
    .filter(Boolean)
    .join(', ');
  return [
    `Portada de disco cuadrada para ${idea}.`,
    cancion.tipo === 'paisaje'
      ? 'Una imagen serena y abstracta, con textura de papel o de película, que se pueda mirar mucho rato.'
      : 'Una sola imagen con fuerza, como las portadas de los sellos independientes que mejor cuidan el diseño: fotografía o ilustración con intención, luz bonita y color con criterio.',
    'Sin ningún texto, letra ni logotipo en la imagen.',
  ].join('\n');
}

/** Reduce la imagen a un JPEG de `lado` px (data URL). Si el navegador no puede leerla, null. */
async function copiaLocal(url: string, lado = 640): Promise<string | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  try {
    const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) return null;
    const blob = await r.blob();
    const local = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'async';
      await new Promise<void>((ok, mal) => {
        img.onload = () => ok();
        img.onerror = () => mal(new Error('imagen'));
        img.src = local;
      });
      const lienzo = document.createElement('canvas');
      lienzo.width = lado;
      lienzo.height = lado;
      const ctx = lienzo.getContext('2d');
      if (!ctx) return null;
      // Recorte al centro: la portada es cuadrada aunque el modelo devuelva otra cosa.
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, lado, lado);
      return lienzo.toDataURL('image/jpeg', 0.86);
    } finally {
      URL.revokeObjectURL(local);
    }
  } catch {
    return null;
  }
}

export interface DependenciasDePortada {
  pedir?: typeof fetch;
  token?: () => Promise<string | null>;
  copiar?: (url: string) => Promise<string | null>;
}

/**
 * Pide la portada a aura Studio. Devuelve la portada lista para guardar o
 * lanza un Error con el motivo en castellano (sin créditos, sin sesión…).
 */
export async function pedirPortadaConAura(
  cancion: Pick<Cancion, 'titulo' | 'porque' | 'tipo'>,
  receta: Pick<Receta, 'estilo' | 'tema'> | undefined,
  d: DependenciasDePortada = {},
): Promise<Portada> {
  const token = await (d.token ?? (() => obtenerToken()))();
  if (!token) throw new Error('Entra con tu cuenta de aura para hacerle una portada.');
  const pedir = d.pedir ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const r = await pedir('/api/aura-studio/fal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ op: 'image', prompt: promptDePortada(cancion, receta) }),
  });
  let datos: { url?: unknown; error?: unknown; code?: unknown } = {};
  try {
    datos = (await r.json()) as typeof datos;
  } catch {
    /* sin cuerpo: el código basta */
  }
  if (!r.ok || typeof datos.url !== 'string' || !/^https:\/\//.test(datos.url)) {
    const texto = typeof datos.error === 'string' ? datos.error : '';
    if (r.status === 402 || /SIN_CREDITOS/.test(texto)) throw new Error('No te quedan créditos para la portada.');
    if (r.status === 401) throw new Error('Tu sesión de aura ha caducado. Sal y vuelve a entrar.');
    if (r.status === 429 || /LIMITE_ALCANZADO/.test(texto)) throw new Error('Has hecho muchas seguidas. Prueba en un rato.');
    throw new Error('La portada no ha salido. Prueba otra vez en un momento.');
  }
  const local = await (d.copiar ?? copiaLocal)(datos.url);
  return { tipo: 'imagen', url: local ?? datos.url };
}
