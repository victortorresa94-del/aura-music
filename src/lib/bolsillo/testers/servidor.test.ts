import { describe, expect, it, vi } from 'vitest';
import { leerSalidaDeCharla } from '../crear/charla';
import { ensayoEnElServidor } from './servidor';
import type { Dependencias } from './simulacion';

const TOKEN = 'Bearer token-de-prueba-largo-para-el-filtro';
const responde = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

const rapidas = (): Dependencias => ({
  charla: async () => leerSalidaDeCharla(JSON.stringify({ respuesta: 'Hecho.', chips: [], quiere: 'cancion', listo: true, receta: { estilo: 'rock', conVoz: true } })),
  modelo: async (p) => (p.papel === 'juez' ? '{"cumple":true,"fallos":[]}' : '{"accion":"hazla","texto":""}'),
});

describe('el ensayo en el servidor', () => {
  it('sin sesión, nada', async () => {
    const r = await ensayoEnElServidor('POST', null, {});
    expect(r.status).toBe(401);
  });

  it('solo para admins de aura (lo dice aura Studio)', async () => {
    const noAdmin = vi.fn().mockResolvedValue(responde({ esAdmin: false }));
    expect((await ensayoEnElServidor('POST', TOKEN, {}, { pedir: noAdmin as unknown as typeof fetch, dependencias: () => rapidas() })).status).toBe(403);
    const r = await ensayoEnElServidor('GET', TOKEN, null, { pedir: noAdmin as unknown as typeof fetch });
    expect(await r.json()).toEqual({ puede: false });
    expect(noAdmin.mock.calls[0][0]).toMatch(/\/api\/admin\?action=soy-admin$/);
  });

  it('lanza los testers pedidos y devuelve el informe y un resumen', async () => {
    const admin = vi.fn().mockResolvedValue(responde({ esAdmin: true }));
    const r = await ensayoEnElServidor('POST', TOKEN, { ids: ['rocio-prisa'], sinJuicio: true }, { pedir: admin as unknown as typeof fetch, dependencias: () => rapidas() });
    expect(r.status).toBe(200);
    const d = (await r.json()) as { informe: string; resumen: { id: string }[]; sinTerminar: string[] };
    expect(d.resumen.map((x) => x.id)).toEqual(['rocio-prisa']);
    expect(d.informe).toContain('Rocío');
    expect(d.sinTerminar).toEqual([]);
  });

  it('lo que no termina a tiempo se dice, no se espera', async () => {
    const admin = vi.fn().mockResolvedValue(responde({ esAdmin: true }));
    const lenta: Dependencias = { ...rapidas(), charla: () => new Promise(() => undefined) };
    const r = await ensayoEnElServidor('POST', TOKEN, { ids: ['rocio-prisa'], sinJuicio: true }, { pedir: admin as unknown as typeof fetch, dependencias: () => lenta, topeMs: 50 });
    const d = (await r.json()) as { sinTerminar: string[] };
    expect(d.sinTerminar).toEqual(['rocio-prisa']);
  });
});
