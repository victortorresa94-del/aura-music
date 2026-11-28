import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { almacenEnMemoria, ponerAlmacenParaPruebas } from '../almacen';
import { ponerMotorParaPruebas } from '../motor/motores';
import type { MotorDeCanciones } from '../motor/tipos';
import type { Receta } from '../tipos';
import { generarCancion, retomarPendientes } from './generar';
import { completarReceta } from './receta';

const receta: Receta = completarReceta({ tipo: 'cancion', momento: 'desconectar', conVoz: false }, { motor: 'lyria3', frase: 'Para el sofá, tranquila' });

/** Un motor de pago que tarda: la primera consulta dice «generando», la segunda trae el audio. */
function motorQueTarda(): MotorDeCanciones & { pedidas: number; consultas: number } {
  const m = {
    id: 'prueba',
    gratis: false,
    pedidas: 0,
    consultas: 0,
    async iniciar() {
      m.pedidas += 1;
      return { referencia: { jobId: 'j1', provider: 'fal' }, estado: { estado: 'en-cola' as const } };
    },
    async consultar() {
      m.consultas += 1;
      return m.consultas < 2
        ? { estado: 'generando' as const }
        : { estado: 'lista' as const, audio: new Blob([new Uint8Array(8)], { type: 'audio/mpeg' }) };
    },
  };
  return m as unknown as MotorDeCanciones & { pedidas: number; consultas: number };
}

describe('crear con IA de verdad', () => {
  beforeEach(() => ponerAlmacenParaPruebas(almacenEnMemoria()));
  afterEach(() => {
    ponerMotorParaPruebas(null);
    ponerAlmacenParaPruebas(null);
  });

  it('avisa en cuanto la versión está apuntada, antes de que termine', async () => {
    ponerMotorParaPruebas(motorQueTarda(), { falso: false });
    let empezada: string | null = null;
    const hecho = generarCancion(receta, { titulo: 'Sofá', alEmpezar: (r) => (empezada = r.cancionId) });
    await new Promise((r) => setTimeout(r, 0));
    expect(empezada).not.toBeNull();
    const r = await hecho;
    expect(r.cancionId).toBe(empezada);
  }, 15_000);

  it('retoma lo que se estaba haciendo al cerrar la app, sin volver a pedirlo', async () => {
    const motor = motorQueTarda();
    ponerMotorParaPruebas(motor, { falso: false });
    const { almacen } = await import('../almacen');
    const a = almacen();
    await a.canciones.poner({ id: 'c1', titulo: 'Sofá', tipo: 'cancion', creadaEn: 1, actualizadaEn: 1, guardada: false, portada: { tipo: 'generativa', semilla: 1 } } as never);
    await a.versiones.poner({
      id: 'v1', cancionId: 'c1', n: 1, receta, estado: 'generando', creditos: 6, motor: 'lyria3', creadaEn: Date.now(),
      trabajo: { referencia: { jobId: 'j1', provider: 'fal' }, lanzadoEn: Date.now() },
    } as never);
    motor.consultas = 1; // la nube ya lo tiene hecho
    expect(await retomarPendientes()).toBe(1);
    const v = (await a.versiones.todos()).find((x) => x.id === 'v1');
    expect(v?.estado).toBe('lista');
    expect(v?.audioId).toBe('aud_v1');
    expect(motor.pedidas).toBe(0);
  });

  it('una petición que no llegó a salir se da por fallida pasados unos minutos, sin cobrar', async () => {
    ponerMotorParaPruebas(motorQueTarda(), { falso: false });
    const { almacen } = await import('../almacen');
    const a = almacen();
    await a.versiones.poner({ id: 'v2', cancionId: 'c2', n: 1, receta, estado: 'generando', creditos: 6, motor: 'lyria3', creadaEn: 0 } as never);
    await retomarPendientes(11 * 60_000);
    const v = (await a.versiones.todos()).find((x) => x.id === 'v2');
    expect(v?.estado).toBe('fallo');
  });
});
