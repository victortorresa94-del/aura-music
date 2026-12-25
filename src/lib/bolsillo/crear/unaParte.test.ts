import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { almacen, almacenEnMemoria, ponerAlmacenParaPruebas } from '../almacen';
import { crearMotorAuraStudio } from '../motor/auraStudio';
import { ponerMotorParaPruebas } from '../motor/motores';
import { segundosAGenerar } from '../precios';
import { generarCancion } from './generar';
import { completarReceta } from './receta';
import { cambioDeLaParte, ordenDeCambio, recetaDeLaParte, sePuedeCambiar } from './unaParte';

const receta = completarReceta({ tipo: 'cancion', estilo: 'rumba', conVoz: true }, { motor: 'lyria-4', frase: 'Una rumba' });
const responde = (status: number, j: unknown) => new Response(JSON.stringify(j), { status });
const conRespuestas = (...rs: [number, unknown][]) => {
  const pedir = vi.fn();
  for (const [s, j] of rs) pedir.mockImplementationOnce(async () => responde(s, j));
  ponerMotorParaPruebas(crearMotorAuraStudio({ url: () => 'https://studio.test', token: async () => 't', pedir: pedir as unknown as typeof fetch }), { falso: false });
  return pedir;
};
const cuerpo = (pedir: ReturnType<typeof vi.fn>, n: number) => JSON.parse(String((pedir.mock.calls[n][1] as RequestInit).body)) as Record<string, unknown>;

describe('cambiar solo una parte (Lyria 4)', () => {
  beforeEach(() => ponerAlmacenParaPruebas(almacenEnMemoria()));
  afterEach(() => {
    ponerMotorParaPruebas(null);
    ponerAlmacenParaPruebas(null);
    vi.unstubAllGlobals();
  });

  it('la orden dice qué se toca y que lo demás se queda igual', () => {
    expect(ordenDeCambio('trozo', 'el estribillo, solo con palmas')).toMatch(/Regenerate only the passage.*palmas.*rest of the song exactly the same/);
    expect(ordenDeCambio('instrumento', 'la batería por un cajón')).toMatch(/only one instrument/);
    expect(ordenDeCambio('alargar', 'un final con guitarra')).toMatch(/keeping everything before it/);
  });

  it('un artista real no llega al modelo', () => {
    expect(ordenDeCambio('trozo', 'que suene como Rosalía')).toBe('');
  });

  it('la canción guarda su id, y el cambio va sobre ella con la orden, no con la receta', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('sin red'); }));
    const pedir = conRespuestas(
      [200, { audioUrl: 'https://x.test/1.mp3', modelUsed: 'google/lyria-4', interactionId: 'v1_primera' }],
      [200, { audioUrl: 'https://x.test/2.mp3', modelUsed: 'google/lyria-4', interactionId: 'v1_segunda' }],
    );
    const r1 = await generarCancion(receta, { titulo: 'Rumba' });
    const v1 = (await almacen().versiones.todos()).find((v) => v.id === r1.versionId)!;
    expect(v1.interaccion).toBe('v1_primera');
    expect(sePuedeCambiar(v1)).toBe(true);
    expect(cuerpo(pedir, 0)).toMatchObject({ musicModel: 'lyria-4' });
    expect(cuerpo(pedir, 0)).not.toHaveProperty('interaccionId');

    const r2 = await generarCancion(recetaDeLaParte(v1.receta), {
      titulo: 'Rumba', cancionId: r1.cancionId, cambio: 'Con palmas', parte: { cambiaDe: v1.interaccion!, orden: 'ORDEN' },
    });
    expect(cuerpo(pedir, 1)).toMatchObject({ interaccionId: 'v1_primera', prompt: 'ORDEN', musicModel: 'lyria-4' });
    const todas = await almacen().versiones.todos();
    expect(todas.find((v) => v.id === r2.versionId)?.interaccion).toBe('v1_segunda');
    expect(todas.find((v) => v.id === r1.versionId)?.estado).toBe('lista');
  });

  it('si salió con Lyria 3.5, la ficha lo dice y no ofrece cambiar una parte', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('sin red'); }));
    conRespuestas([200, { audioUrl: 'https://x.test/1.mp3', modelUsed: 'google/lyria-3.5', warning: 'ha salido con Lyria 3.5' }]);
    const r = await generarCancion(receta, { titulo: 'Rumba' });
    const v = (await almacen().versiones.todos()).find((x) => x.id === r.versionId)!;
    expect(v.motor).toBe('lyria-3.5');
    expect(sePuedeCambiar(v)).toBe(false);
  });

  it('pasados 55 días ya no se ofrece', () => {
    expect(sePuedeCambiar({ interaccion: 'v1_x', estado: 'lista', creadaEn: Date.now() - 56 * 86_400_000 })).toBe(false);
  });

  it('Lyria 4 llega a 5 minutos y los demás se quedan en 3', () => {
    expect(segundosAGenerar({ tipo: 'cancion', duracionSeg: 300, motor: 'lyria-4' })).toBe(300);
    expect(segundosAGenerar({ tipo: 'cancion', duracionSeg: 300, motor: 'lyria-3.5' })).toBe(180);
    // Lo pedido llega entero a la receta: «de 5 minutos» se quedaba en 3 sin decirlo.
    expect(completarReceta({ tipo: 'cancion', duracionSeg: 300 }, { motor: 'lyria-4', frase: 'x' }).duracionSeg).toBe(300);
    expect(completarReceta({ tipo: 'cancion', duracionSeg: 300 }, { motor: 'lyria3', frase: 'x' }).duracionSeg).toBe(180);
    expect(cambioDeLaParte('  solo   piano ')).toBe('Solo piano');
  });
});
