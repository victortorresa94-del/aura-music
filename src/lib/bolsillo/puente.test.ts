import { describe, expect, it } from 'vitest';
import { reenviarAAuraStudio } from './puente';

const token = `Bearer ${'a'.repeat(40)}`;

function grabador(respuesta: Response | Error) {
  const llamadas: { url: string; init: RequestInit }[] = [];
  const pedir = (async (url: string, init: RequestInit) => {
    llamadas.push({ url, init });
    if (respuesta instanceof Error) throw respuesta;
    return respuesta;
  }) as unknown as typeof fetch;
  return { llamadas, pedir };
}

describe('el puente a aura Studio (sin CORS desde el navegador)', () => {
  it('reenvía crear música a /api/fal con la misma sesión y devuelve lo que contesta', async () => {
    const g = grabador(new Response(JSON.stringify({ requestId: 'r1', queueSlug: 'fal-ai/x' }), { status: 200, headers: { 'content-type': 'application/json' } }));
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: token, cuerpo: { op: 'music', prompt: 'calm' }, pedir: g.pedir, base: 'https://estudio.test' });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ requestId: 'r1', queueSlug: 'fal-ai/x' });
    expect(g.llamadas[0].url).toBe('https://estudio.test/api/fal');
    expect((g.llamadas[0].init.headers as Record<string, string>).Authorization).toBe(token);
    expect(JSON.parse(String(g.llamadas[0].init.body))).toEqual({ op: 'music', prompt: 'calm' });
  });

  it('el saldo va a /api/admin?action=saldo por GET', async () => {
    const g = grabador(new Response('{"saldo":40}', { status: 200 }));
    await reenviarAAuraStudio({ que: 'saldo', autorizacion: token, pedir: g.pedir, base: 'https://estudio.test' });
    expect(g.llamadas[0].url).toBe('https://estudio.test/api/admin?action=saldo');
    expect(g.llamadas[0].init.method).toBe('GET');
  });

  it('solo pasan crear y consultar: otra op de /api/fal no sale', async () => {
    const g = grabador(new Response('{}'));
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: token, cuerpo: { op: 'video' }, pedir: g.pedir });
    expect(r.status).toBe(400);
    expect(g.llamadas).toHaveLength(0);
  });

  it('sin sesión no llama a aura Studio', async () => {
    const g = grabador(new Response('{}'));
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: null, cuerpo: { op: 'music' }, pedir: g.pedir });
    expect(r.status).toBe(401);
    expect(g.llamadas).toHaveLength(0);
  });

  it('los errores de aura Studio llegan tal cual (el monedero dice que faltan créditos)', async () => {
    const g = grabador(new Response('{"error":"SIN_CREDITOS · Te faltan"}', { status: 402 }));
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: token, cuerpo: { op: 'music' }, pedir: g.pedir });
    expect(r.status).toBe(402);
  });

  it('si aura Studio no contesta, un 502 con su motivo (no un error sin texto)', async () => {
    const g = grabador(new TypeError('fetch failed'));
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: token, cuerpo: { op: 'job-status' }, pedir: g.pedir });
    expect(r.status).toBe(502);
    expect((await r.json()).error).toMatch(/no contesta/);
  });
});
