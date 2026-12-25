/**
 * Generar una pieza: crea la canción (o la versión nueva de una que ya
 * existe) en el almacén, la pide al motor, guarda el audio en el móvil y la
 * marca como lista. Lo usan Crear, los retoques y las playlists.
 *
 * - La versión se escribe en estado `generando` ANTES de llamar al motor, con
 *   su `trabajo` en cuanto lo hay: si se cierra la app, se sabe qué se pidió.
 * - Si la receta es un paisaje, el trozo generado se alarga en el móvil
 *   (`renderizarPaisaje`) con sus capas antes de guardarse.
 * - El audio se guarda en el móvil además de su URL: perder una canción que
 *   te gusta es lo único que no se perdona.
 */

import { almacen } from '../almacen';
import { nuevaCancion, nuevaVersion } from '../biblioteca';
import { apuntarRetoqueEnElCerebro } from '../cerebro/guardado';
import { avisarSaldoCambiado } from '../cuenta';
import { motorDeBoceto, motorPara } from '../motor/motores';
import { ErrorDeMotor, type EstadoTrabajo } from '../motor/tipos';
import { renderizarPaisaje } from '../paisaje/render';
import { creditosDeBoceto, creditosDeReceta, segundosAGenerar } from '../precios';
import type { Artista, Receta, Version } from '../tipos';
import { descripcionEnIngles } from './receta';

export interface ResultadoGenerar {
  cancionId: string;
  versionId: string;
}

export interface DatosGenerar {
  titulo: string;
  porque?: string;
  /** Si viene, es una versión nueva de esa canción. */
  cancionId?: string;
  /** Qué cambia respecto a la anterior. */
  cambio?: string;
  /** Cambiar solo una parte de una versión de Lyria 4 (`unaParte.ts`): su id y la orden. */
  parte?: { cambiaDe: string; orden: string };
  /** Boceto de 30 s (Lyria 3) para comprobar el rumbo. */
  boceto?: boolean;
  artista?: Artista;
  paraQuien?: string;
  /** Para enseñar el avance: «En cola», «Generando», «Guardando». */
  alAvanzar?: (fase: string) => void;
  /** En cuanto la versión está apuntada (antes de pedirla): para ir ya a la canción y no esperar en Crear. */
  alEmpezar?: (r: ResultadoGenerar) => void;
}

const ESPERA_MAX_MS = 9 * 60_000;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

function textoDe(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'No ha salido. Prueba otra vez en un momento.';
}

export async function generarCancion(receta: Receta, datos: DatosGenerar): Promise<ResultadoGenerar> {
  const a = almacen();
  const ahora = Date.now();
  let cancion = datos.cancionId ? await a.canciones.leer(datos.cancionId) : null;
  if (datos.cancionId && !cancion) throw new Error('Esa canción ya no está en tu biblioteca.');
  if (!cancion) {
    cancion = nuevaCancion(receta, { titulo: datos.titulo, porque: datos.porque, ahora });
    await a.canciones.poner(cancion);
  }

  const motorId = datos.boceto ? motorDeBoceto() : receta.motor;
  const pedida: Receta = { ...receta, motor: motorId };
  const motor = motorPara(motorId);
  const creditos = motor.gratis ? 0 : datos.boceto ? creditosDeBoceto() : creditosDeReceta(pedida);
  let version: Version = nuevaVersion(cancion, await a.versiones.todos(), pedida, {
    cambio: datos.cambio ?? (datos.boceto ? 'Boceto de 30 segundos' : 'La primera'),
    creditos,
    ahora,
  });
  // El encargo va apuntado ANTES de pedirla: si el móvil corta la espera (o se cierra la app), la
  // canción ya pagada se recoge después con él (`encargos.ts`).
  const encargo = `enc_${version.id}`;
  if (!motor.gratis) version = { ...version, trabajo: { referencia: { encargo, desde: String(Date.now()) }, lanzadoEn: Date.now() } };
  await a.versiones.poner(version);
  // Un retoque («Más lenta», «Sin voz») le dice al cerebro de música cómo la quieres. No espera ni falla.
  if (datos.cancionId && datos.cambio) void apuntarRetoqueEnElCerebro(cancion.id, datos.cambio, receta, a);
  datos.alEmpezar?.({ cancionId: cancion.id, versionId: version.id });
  enMarcha.add(version.id);

  try {
    datos.alAvanzar?.('En cola');
    const segundos = datos.boceto ? 30 : segundosAGenerar(pedida);
    const inicio = await motor.iniciar({
      ...(datos.parte ? { cambiaDe: datos.parte.cambiaDe } : {}),
      descripcion: datos.parte ? datos.parte.orden : descripcionEnIngles(pedida, { artista: datos.artista, paraQuien: datos.paraQuien }),
      segundos,
      motor: motorId,
      conVoz: pedida.conVoz,
      ...(pedida.letra && !datos.parte ? { letra: pedida.letra } : {}),
      ...(pedida.bpm ? { bpm: pedida.bpm } : {}),
      ...(pedida.energia !== undefined ? { energia: pedida.energia } : {}),
      semilla: version.n * 7919 + cancion.creadaEn,
      ...(motor.gratis ? {} : { encargo }),
    });
    version = { ...version, trabajo: { referencia: inicio.referencia, lanzadoEn: Date.now() } };
    await a.versiones.poner(version);
    if (!motor.gratis) avisarSaldoCambiado();

    return await terminar(version, cancion.id, pedida, inicio.referencia, inicio.estado, datos.alAvanzar);
  } catch (error) {
    // Ya pedida y sin un «no» de aura (la red, el móvil que se durmió, que tarda): sigue pagada en la
    // nube. Se deja «generando» y se recoge al volver (`retomarPendientes`). Darla por fallida era
    // perder una canción cobrada.
    if (!version.trabajo || !sigueEnLaNube(error)) await a.versiones.poner({ ...version, estado: 'fallo', error: textoDe(error) });
    // Y si sigue en la nube, se vuelve a mirar en un rato aunque no cambies de app.
    else if (typeof window !== 'undefined') setTimeout(() => void retomarPendientes().catch(() => undefined), 20_000);
    throw error;
  } finally {
    enMarcha.delete(version.id);
  }
}

/** Un fallo que no es un «no» de aura: la canción sigue en la nube y se puede recoger después. */
function sigueEnLaNube(error: unknown): boolean {
  return !(error instanceof ErrorDeMotor) || error.reintentable || error.tipo === 'sin-cuenta' || error.tipo === 'red';
}

/** Las versiones que esta pestaña está siguiendo ahora: retomar no las sigue dos veces. */
const enMarcha = new Set<string>();

/**
 * De «pedida» a «lista»: espera a la nube, baja el audio, lo alarga si es un
 * paisaje y lo guarda en el móvil. La usan crear y retomar (una canción que
 * se estaba haciendo cuando se cerró la app ya está pagada: no se pierde).
 */
async function terminar(
  inicial: Version,
  cancionId: string,
  pedida: Receta,
  referencia: Record<string, string>,
  primerEstado: EstadoTrabajo,
  alAvanzar?: (fase: string) => void,
  esperaMaxMs = ESPERA_MAX_MS,
): Promise<ResultadoGenerar> {
  const a = almacen();
  let version = inicial;
  const motor = motorPara(pedida.motor);
    let estado: EstadoTrabajo = primerEstado;
    const limite = Date.now() + esperaMaxMs;
    while (estado.estado === 'en-cola' || estado.estado === 'generando') {
      alAvanzar?.(estado.estado === 'en-cola' ? 'En cola' : 'Generando');
      if (Date.now() > limite) throw new Error('Está tardando más de lo normal. Sigue en marcha: mírala en un rato.');
      await espera(motor.gratis ? 250 : 4000);
      estado = await motor.consultar(referencia);
    }
    if (estado.estado === 'fallo') throw new ErrorDeMotor(estado.error, 'otro');

    alAvanzar?.('Guardando');
    let audio: Blob | null = estado.audio ?? null;
    if (!audio && estado.url) {
      try {
        const r = await fetch(estado.url);
        if (r.ok) audio = await r.blob();
      } catch {
        /* sin CORS: se queda con la URL, que el <audio> sí puede tocar */
      }
    }
    if (pedida.tipo === 'paisaje' && audio) {
      alAvanzar?.('Alargándola en el móvil');
      const cuidado = pedida.momento === 'dormir' || pedida.momento === 'desconectar';
      // Si no se puede alargar en este móvil, se queda la pieza tal cual (suena en bucle): está pagada.
      audio = await renderizarPaisaje(audio, pedida.capas ?? {}, { cuidado }).catch(() => audio);
    }
    const audioId = audio ? `aud_${version.id}` : undefined;
    if (audio && audioId) await a.audios.poner(audioId, audio);
    const { trabajo: _hecho, ...sinTrabajo } = version;
    version = {
      ...sinTrabajo,
      estado: 'lista',
      ...(audioId ? { audioId } : {}),
      ...(estado.url ? { urlRemota: estado.url } : {}),
      ...(estado.letra ? { letra: estado.letra } : {}),
      ...(estado.interaccion && pedida.tipo !== 'paisaje' ? { interaccion: estado.interaccion } : {}),
      // Si Lyria 4 no pudo y salió con la 3.5: la ficha dice quién la hizo de verdad.
      ...(pedida.motor === 'lyria-4' && estado.modelo === 'google/lyria-3.5' ? { motor: 'lyria-3.5' as const } : {}),
      ...(pedida.tipo === 'paisaje' ? { bucle: true } : {}),
    };
    await a.versiones.poner(version);
    const fresca = await a.canciones.leer(cancionId);
    if (fresca) await a.canciones.poner({ ...fresca, actualizadaEn: Date.now() });
    return { cancionId: cancionId, versionId: version.id };
}

/**
 * Lo que se estaba haciendo cuando se cerró la app o se bloqueó el móvil: ya
 * está pagado y aura Studio lo tiene en su cola, así que se recoge (consultar
 * es gratis). Una versión sin trabajo apuntado es una petición que no llegó a
 * salir: pasados unos minutos se dice que no salió, sin cobrar nada.
 */
export async function retomarPendientes(ahora = Date.now()): Promise<number> {
  const a = almacen();
  const versiones = await a.versiones.todos();
  let retomadas = 0;
  await Promise.all(
    versiones
      .filter((v) => v.estado === 'generando' && !enMarcha.has(v.id))
      .map(async (v) => {
        if (!v.trabajo?.referencia) {
          if (ahora - v.creadaEn > 10 * 60_000) await a.versiones.poner({ ...v, estado: 'fallo', error: 'Se cortó antes de pedirla. Pídela otra vez.' });
          return;
        }
        enMarcha.add(v.id);
        retomadas += 1;
        try {
          const estado = await motorPara(v.receta.motor).consultar(v.trabajo.referencia);
          await terminar(v, v.cancionId, v.receta, v.trabajo.referencia, estado);
        } catch (error) {
          // Sin cuenta, sin red o «tarda más de lo normal»: sigue pagada y en la cola, se mira la próxima vez.
          if (sigueEnLaNube(error)) return;
          const fresca = (await a.versiones.todos()).find((x) => x.id === v.id);
          if (fresca?.estado === 'generando') await a.versiones.poner({ ...fresca, estado: 'fallo', error: textoDe(error) });
        } finally {
          enMarcha.delete(v.id);
        }
      }),
  );
  return retomadas;
}
