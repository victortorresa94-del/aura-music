import { describe, expect, it } from 'vitest';
import { reenviarAAuraStudio, MODELO_DE_PORTADA } from '../puente';
import { pedirPortadaConAura, promptDePortada } from './portadaConAura';

const token = `Bearer ${'p'.repeat(40)}`;

describe('la portada con aura Studio (opcional)', () => {
  it('el prompt es corto, dice de qué va y prohíbe texto en la imagen', () => {
    const p = promptDePortada({ titulo: 'Tardes de Cádiz', tipo: 'cancion', porque: 'Para el verano' }, { estilo: 'rumba', tema: 'un verano con los amigos' });
    expect(p).toMatch(/Tardes de Cádiz/);
    expect(p).toMatch(/rumba/);
    expect(p).toMatch(/un verano con los amigos/);
    expect(p).toMatch(/Sin ningún texto/);
    expect(p.split('\n').length).toBeLessThanOrEqual(4);
  });

  it('ni artistas reales ni datos de salud en el prompt', () => {
    const p = promptDePortada({ titulo: 'Para la migraña', tipo: 'paisaje' }, { estilo: 'como Rosalía' });
    expect(p).not.toMatch(/Rosalía/);
    expect(p).not.toMatch(/migra/i);
  });

  it('el puente fija el modelo y el formato: del navegador solo entra el texto', async () => {
    let enviado: Record<string, unknown> = {};
    const pedir = (async (_u: string, init: RequestInit) => {
      enviado = JSON.parse(String(init.body));
      return new Response('{"url":"https://v3.fal.media/x.png"}', { status: 200 });
    }) as unknown as typeof fetch;
    const r = await reenviarAAuraStudio({
      que: 'fal',
      autorizacion: token,
      cuerpo: { op: 'image', prompt: 'una portada', model: 'flux-dev', refUrls: ['https://otra.web/cara.jpg'], queue: true },
      pedir,
      base: 'https://estudio.test',
    });
    expect(r.status).toBe(200);
    expect(enviado).toEqual({ op: 'image', prompt: 'una portada', model: MODELO_DE_PORTADA, aspectRatio: '1:1' });
  });

  it('una portada sin texto no sale del puente', async () => {
    const r = await reenviarAAuraStudio({ que: 'fal', autorizacion: token, cuerpo: { op: 'image' }, base: 'https://estudio.test', pedir: (async () => new Response('{}')) as unknown as typeof fetch });
    expect(r.status).toBe(400);
  });

  it('se guarda la copia local; sin copia, la URL', async () => {
    const pedir = (async () => new Response('{"url":"https://v3.fal.media/x.png"}', { status: 200 })) as unknown as typeof fetch;
    const conCopia = await pedirPortadaConAura({ titulo: 'A', tipo: 'cancion' }, undefined, { pedir, token: async () => 't', copiar: async () => 'data:image/jpeg;base64,xx' });
    expect(conCopia).toEqual({ tipo: 'imagen', url: 'data:image/jpeg;base64,xx' });
    const sinCopia = await pedirPortadaConAura({ titulo: 'A', tipo: 'cancion' }, undefined, { pedir, token: async () => 't', copiar: async () => null });
    expect(sinCopia).toEqual({ tipo: 'imagen', url: 'https://v3.fal.media/x.png' });
  });

  it('sin créditos lo dice claro, y no guarda nada', async () => {
    const pedir = (async () => new Response('{"error":"SIN_CREDITOS · te faltan"}', { status: 402 })) as unknown as typeof fetch;
    await expect(pedirPortadaConAura({ titulo: 'A', tipo: 'cancion' }, undefined, { pedir, token: async () => 't' })).rejects.toThrow(/créditos/);
  });
});
