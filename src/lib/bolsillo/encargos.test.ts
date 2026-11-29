import { describe, expect, it, vi } from 'vitest';
import { reenviarAAuraStudio } from './puente';
import { encargoValido, uidDelToken } from './encargos';
import { crearMotorAuraStudio } from './motor/auraStudio';
import { almacenEnMemoria, ponerAlmacenParaPruebas } from './almacen';
import { ponerMotorParaPruebas } from './motor/motores';
import { generarCancion, retomarPendientes } from './crear/generar';
import { completarReceta } from './crear/receta';
import { ErrorDeMotor, type MotorDeCanciones } from './motor/tipos';

// Un token con la forma de los de Firebase (la firma la comprueba Firestore, no esto).
const carga = Buffer.from(JSON.stringify({ user_id: 'uid_de_prueba_1', sub: 'uid_de_prueba_1' })).toString('base64url');
const TOKEN = `cabecera.${carga}.firmaDePruebaLargaParaQuePaseElFiltro`;
const responde = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

describe('los encargos: una canción pagada se recoge aunque el móvil corte la espera', () => {
  it('lee el uid del token y solo acepta encargos con su forma', () => {
    expect(uidDelToken(TOKEN)).toBe('uid_de_prueba_1');
    expect(uidDelToken('no-es-un-token')).toBeNull();
    expect(encargoValido('enc_v123abc')).toBe('enc_v123abc');
    expect(encargoValido('enc_../../otra')).toBeNull();
    expect(encargoValido('cualquiera')).toBeNull();
  });

  it('el puente apunta lo que contesta aura Studio en la cuenta y no le pasa el encargo', async () => {
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'proyecto-de-prueba';
    const pedir = vi.fn().mockResolvedValue(responde({ audioUrl: 'https://storage.test/a.mp3' }));
    const firestore = vi.fn().mockResolvedValue(responde({}));
    const r = await reenviarAAuraStudio({
      que: 'fal',
      autorizacion: `Bearer ${TOKEN}`,
      cuerpo: { op: 'music', prompt: 'funk', encargo: 'enc_v1abcdef' },
      base: 'https://aura.test',
      pedir: pedir as unknown as typeof fetch,
      pedirFirestore: firestore as unknown as typeof fetch,
    });
    expect(r.status).toBe(200);
    expect(JSON.parse(pedir.mock.calls[0][1].body)).toEqual({ op: 'music', prompt: 'funk' });
    const [url, init] = firestore.mock.calls[0];
    expect(url).toBe('https://firestore.googleapis.com/v1/projects/proyecto-de-prueba/databases/(default)/documents/users/uid_de_prueba_1/musicaEncargos/enc_v1abcdef');
    expect(init.method).toBe('PATCH');
    expect(init.headers.Authorization).toBe(`Bearer ${TOKEN}`);
    expect(JSON.parse(JSON.parse(init.body).fields.cuerpo.stringValue)).toEqual({ audioUrl: 'https://storage.test/a.mp3' });
  });

  it('si aura Studio no contesta a tiempo, también se apunta (para no esperar para siempre)', async () => {
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'proyecto-de-prueba';
    const pedir = vi.fn().mockRejectedValue(new Error('caído'));
    const firestore = vi.fn().mockResolvedValue(responde({}));
    const r = await reenviarAAuraStudio({
      que: 'fal', autorizacion: `Bearer ${TOKEN}`, cuerpo: { op: 'music', prompt: 'x', encargo: 'enc_v1abcdef' },
      base: 'https://aura.test', pedir: pedir as unknown as typeof fetch, pedirFirestore: firestore as unknown as typeof fetch,
    });
    expect(r.status).toBe(502);
    expect(JSON.parse(firestore.mock.calls[0][1].body).fields.status.integerValue).toBe('502');
  });

  it('el puente devuelve lo apuntado, y «no está» mientras aura Studio sigue', async () => {
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'proyecto-de-prueba';
    const vacio = vi.fn().mockResolvedValue(new Response('{}', { status: 404 }));
    const r1 = await reenviarAAuraStudio({ que: 'fal', autorizacion: `Bearer ${TOKEN}`, cuerpo: { op: 'encargo', encargo: 'enc_v1abcdef' }, pedirFirestore: vacio as unknown as typeof fetch });
    expect(await r1.json()).toEqual({ encontrado: false });
    const lleno = vi.fn().mockResolvedValue(responde({ fields: { status: { integerValue: '200' }, cuerpo: { stringValue: '{"audioUrl":"https://storage.test/a.mp3"}' } } }));
    const r2 = await reenviarAAuraStudio({ que: 'fal', autorizacion: `Bearer ${TOKEN}`, cuerpo: { op: 'encargo', encargo: 'enc_v1abcdef' }, pedirFirestore: lleno as unknown as typeof fetch });
    expect(await r2.json()).toEqual({ encontrado: true, status: 200, datos: { audioUrl: 'https://storage.test/a.mp3' } });
  });

  it('el motor: si se corta la espera, queda en la cola con su encargo y luego se recoge', async () => {
    const pedir = vi.fn()
      .mockRejectedValueOnce(new TypeError('Load failed'))
      .mockResolvedValueOnce(responde({ encontrado: false }))
      .mockResolvedValueOnce(responde({ encontrado: true, status: 200, datos: { audioUrl: 'https://storage.test/a.mp3', lyrics: 'Hola' } }));
    const m = crearMotorAuraStudio({ url: () => 'https://aura.test', token: async () => 'tok', pedir: pedir as unknown as typeof fetch });
    const t = await m.iniciar({ descripcion: 'funk', segundos: 150, motor: 'lyria-3.5', conVoz: true, encargo: 'enc_v1abcdef' });
    expect(t.estado).toEqual({ estado: 'en-cola' });
    expect(t.referencia.encargo).toBe('enc_v1abcdef');
    expect(await m.consultar(t.referencia)).toEqual({ estado: 'generando' });
    expect(await m.consultar(t.referencia)).toEqual({ estado: 'lista', url: 'https://storage.test/a.mp3', letra: 'Hola' });
  });

  it('el motor: un encargo de un modelo en cola sigue mirando su cola', async () => {
    const pedir = vi.fn()
      .mockResolvedValueOnce(responde({ encontrado: true, status: 200, datos: { requestId: 'r1', queueSlug: 'fal-ai/lyria3/pro' } }))
      .mockResolvedValueOnce(responde({ status: 'COMPLETED', audioUrl: 'https://fal.test/a.mp3' }));
    const m = crearMotorAuraStudio({ url: () => 'https://aura.test', token: async () => 'tok', pedir: pedir as unknown as typeof fetch });
    expect(await m.consultar({ encargo: 'enc_v1abcdef', desde: String(Date.now()) })).toEqual({ estado: 'lista', url: 'https://fal.test/a.mp3' });
    expect(JSON.parse(pedir.mock.calls[1][1].body)).toEqual({ op: 'job-status', requestId: 'r1', queueSlug: 'fal-ai/lyria3/pro' });
  });

  it('el motor: un «no» de aura apuntado es un fallo con su motivo', async () => {
    const pedir = vi.fn().mockResolvedValue(responde({ encontrado: true, status: 402, datos: { error: 'SIN_CREDITOS · ' } }));
    const m = crearMotorAuraStudio({ url: () => 'https://aura.test', token: async () => 'tok', pedir: pedir as unknown as typeof fetch });
    const e = await m.consultar({ encargo: 'enc_v1abcdef', desde: String(Date.now()) });
    expect(e.estado).toBe('fallo');
  });

  it('una canción cuya espera se cortó no se da por fallida: se recoge al volver', async () => {
    ponerAlmacenParaPruebas(almacenEnMemoria());
    let recogida = false;
    const m: MotorDeCanciones = {
      id: 'nube',
      gratis: false,
      async iniciar() {
        throw new ErrorDeMotor('No llego a aura.', 'red', true);
      },
      async consultar(ref) {
        expect(ref.encargo).toMatch(/^enc_/);
        recogida = true;
        return { estado: 'lista', url: 'https://storage.test/a.mp3' };
      },
    };
    ponerMotorParaPruebas(m, { falso: false });
    const receta = completarReceta({ tipo: 'cancion', conVoz: true, estilo: 'funk' }, { motor: 'lyria-3.5', frase: 'funk' });
    await expect(generarCancion(receta, { titulo: 'Funk' })).rejects.toThrow();
    const { almacen } = await import('./almacen');
    const v1 = (await almacen().versiones.todos())[0];
    expect(v1.estado).toBe('generando');
    expect(await retomarPendientes()).toBe(1);
    const v2 = (await almacen().versiones.todos())[0];
    expect(recogida).toBe(true);
    expect(v2.estado).toBe('lista');
    expect(v2.urlRemota).toBe('https://storage.test/a.mp3');
    ponerMotorParaPruebas(null);
    ponerAlmacenParaPruebas(null);
  });
});
