/**
 * El cerebro, guardado en el móvil (IndexedDB, el mismo almacén que la
 * biblioteca). Sin nube todavía: subir una copia a tu cuenta
 * (`users/{uid}/auraMusic/cerebro`) es una decisión de Víctor (plan §6.3).
 *
 * Cada señal es una llamada que NO lanza y no hace esperar a nadie: apuntar lo
 * que haces nunca puede romper escuchar, quedarte una canción o crear. Los
 * cambios van en fila (uno detrás de otro) para que dos señales seguidas no se
 * pisen al leer y escribir el mismo registro.
 */

import { almacen as almacenDeLaPagina, type Almacen } from '../almacen';
import { semillaDe, versionQueSuena, versionesDe } from '../biblioteca';
import type { Cancion, Receta, Version } from '../tipos';
import {
  apuntarCharla,
  apuntarDescarte,
  apuntarEscucha,
  apuntarQuedarme,
  apuntarRetoque,
  leerCerebro,
  olvidarCancion,
  type ComoEscucha,
} from './cerebro';
import { rasgosDeReceta, type DichoEnLaCharla } from './rasgos';
import { resumenParaLaCharla } from './resumen';
import type { CerebroMusical, Rasgos } from './tipos';

const ID = 'cerebro';

export async function leerCerebroGuardado(a: Almacen = almacenDeLaPagina(), ahora = Date.now()): Promise<CerebroMusical> {
  return leerCerebro(await a.cerebro.leer(ID), ahora);
}

let fila: Promise<unknown> = Promise.resolve();

/**
 * Cambia el cerebro guardado con una función pura. Va en fila y nunca lanza:
 * si el almacén falla, se avisa en la consola y no pasa nada más.
 */
export function cambiarCerebro(
  cambio: (c: CerebroMusical, ahora: number) => CerebroMusical,
  a: Almacen = almacenDeLaPagina(),
): Promise<void> {
  const turno = fila.then(async () => {
    const ahora = Date.now();
    const antes = await leerCerebroGuardado(a, ahora);
    const despues = cambio(antes, ahora);
    if (despues !== antes) await a.cerebro.poner(despues);
  });
  fila = turno.catch(() => undefined);
  return turno.catch((error: unknown) => {
    console.warn('[cerebro] no se ha podido guardar:', error instanceof Error ? error.message : error);
  });
}

/** Espera a que se haya guardado todo lo que estaba en fila (para los tests y para leer justo después). */
export function cerebroAlDia(): Promise<void> {
  return fila.then(() => undefined);
}

/* ── Las señales, desde donde pasan ───────────────────────────────────── */

/** La conversación de la charla, sin guardar ningún texto: el día y una huella de la primera frase. */
export function idDeConversacion(primeraFrase: string, ahora = Date.now()): string {
  const d = new Date(ahora);
  const dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return `${dia}:${semillaDe(primeraFrase.trim().toLowerCase()).toString(36)}`;
}

/** Un turno de la charla de Crear (lo llama `useCrear` tras `aplicarSalidaDeCharla`). */
export function apuntarCharlaEnElCerebro(datos: { frases: string[]; salida: DichoEnLaCharla }, a?: Almacen): Promise<void> {
  if (!datos.frases.length) return Promise.resolve();
  return cambiarCerebro((c, ahora) => {
    const d = new Date(ahora);
    return apuntarCharla(c, {
      conversacion: idDeConversacion(datos.frases[0], ahora),
      frases: datos.frases,
      salida: datos.salida,
      ahora,
      hora: d.getHours(),
      dia: d.getDay(),
    });
  }, a);
}

/** La versión de la que se habla: la que se pide o, si no, la que suena. */
function versionDe(cancion: Cancion, versiones: Version[], versionId?: string): Version | null {
  if (versionId) return versiones.find((v) => v.id === versionId) ?? null;
  const suyas = versionesDe(cancion.id, versiones);
  return versionQueSuena(cancion, versiones) ?? suyas[suyas.length - 1] ?? null;
}

/** Los rasgos de una canción del almacén (los de la versión que suena, o la pedida). */
export async function rasgosDeLaCancion(a: Almacen, cancionId: string, versionId?: string): Promise<Rasgos | null> {
  const cancion = await a.canciones.leer(cancionId);
  if (!cancion) return null;
  const version = versionDe(cancion, await a.versiones.todos(), versionId);
  return version ? rasgosDeReceta(version.receta) : null;
}

/** Envuelve una señal que tiene que leer antes la canción: nunca lanza. */
function sinRomper(trabajo: () => Promise<void>): Promise<void> {
  return trabajo().catch((error: unknown) => {
    console.warn('[cerebro] no se ha podido apuntar:', error instanceof Error ? error.message : error);
  });
}

/** «Me la quedo» (lo llama `useBiblioteca.quedarme`). */
export function apuntarQuedarmeEnElCerebro(cancionId: string, versionId: string, a: Almacen = almacenDeLaPagina()): Promise<void> {
  return sinRomper(async () => {
    const rasgos = await rasgosDeLaCancion(a, cancionId, versionId);
    if (rasgos) await cambiarCerebro((c, ahora) => apuntarQuedarme(c, { cancionId, rasgos, ahora }), a);
  });
}

/** Una escucha, una escucha entera o un salto (lo llaman `useBiblioteca` y el reproductor). */
export function apuntarEscuchaEnElCerebro(cancionId: string, como: ComoEscucha, a: Almacen = almacenDeLaPagina()): Promise<void> {
  return sinRomper(async () => {
    const rasgos = await rasgosDeLaCancion(a, cancionId);
    if (rasgos) await cambiarCerebro((c, ahora) => apuntarEscucha(c, { cancionId, como, rasgos, ahora }), a);
  });
}

/** Un retoque con su motivo (lo llama `generarCancion` al pedir una versión nueva). */
export function apuntarRetoqueEnElCerebro(cancionId: string, cambio: string, receta: Receta, a: Almacen = almacenDeLaPagina()): Promise<void> {
  return sinRomper(() => cambiarCerebro((c, ahora) => apuntarRetoque(c, { cancionId, cambio, rasgos: rasgosDeReceta(receta), ahora }), a));
}

/**
 * Lo que hay que mirar de una canción ANTES de borrarla: si era un borrador que
 * llegó a sonar (descartarla dice algo de ti) y sus rasgos.
 */
export async function antesDeBorrar(cancionId: string, a: Almacen = almacenDeLaPagina()): Promise<{ descarte: boolean; rasgos: Rasgos | null }> {
  try {
    const cancion = await a.canciones.leer(cancionId);
    if (!cancion) return { descarte: false, rasgos: null };
    const versiones = await a.versiones.todos();
    const sono = versionesDe(cancionId, versiones).some((v) => v.estado === 'lista');
    const version = versionDe(cancion, versiones);
    return { descarte: !cancion.guardada && sono, rasgos: version ? rasgosDeReceta(version.receta) : null };
  } catch {
    return { descarte: false, rasgos: null };
  }
}

/**
 * Borrar una canción: el cerebro olvida lo que sacó de ella. Si era un borrador
 * que llegó a sonar, queda solo «descartas las de X» (el género, sin título).
 */
export function apuntarBorradoEnElCerebro(cancionId: string, antes: { descarte: boolean; rasgos: Rasgos | null }, a?: Almacen): Promise<void> {
  return sinRomper(() =>
    cambiarCerebro((c, ahora) => {
      const sin = olvidarCancion(c, cancionId, ahora);
      return antes.descarte && antes.rasgos ? apuntarDescarte(sin, { cancionId, rasgos: antes.rasgos, ahora }) : sin;
    }, a),
  );
}

/* ── Lo que lee la charla ─────────────────────────────────────────────── */

/** Lo que tarde más que `ms` se deja: la charla no espera al cerebro. */
function conTope<T>(promesa: Promise<T>, ms: number, siNo: T): Promise<T> {
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const tope = new Promise<T>((resolver) => {
    reloj = setTimeout(() => resolver(siNo), ms);
  });
  return Promise.race([promesa, tope]).finally(() => clearTimeout(reloj));
}

/**
 * El resumen del cerebro guardado para lo que pides ahora. Vacío si falla, si
 * tarda (un almacén atascado no puede dejar a aura «pensando») o si aún no sabe nada.
 */
export async function resumenGuardado(texto: string, a: Almacen = almacenDeLaPagina(), ahora = Date.now()): Promise<string> {
  try {
    // Lo último que se apuntó, si llega a tiempo; si no, con lo que ya está guardado.
    await conTope(cerebroAlDia(), 400, undefined);
    const cerebro = await conTope(leerCerebroGuardado(a, ahora), 1500, null);
    return cerebro ? resumenParaLaCharla(cerebro, { ahora, texto }) : '';
  } catch {
    return '';
  }
}
