import { describe, expect, it, vi } from 'vitest';
import { bloqueDeTuBrain, fichasQueEncajan, palabrasClave } from './brainDelUsuario';
import { BUSCAR_EN_INTERNET, turnoDeCharla } from './charlaServidor';

const carga = Buffer.from(JSON.stringify({ user_id: 'uid_de_victor_1' })).toString('base64url');
const TOKEN = `cabecera.${carga}.firmaDePruebaLargaParaQuePaseElFiltro`;
const responde = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

const fichas = [
  { id: 'skill-salistre', kind: 'skill', title: 'Salistre: el sonido del grupo', slug: 'salistre', tags: ['musica', 'salistre'], summary: 'Flamenquito playero' },
  { id: 'skill-otra', kind: 'skill', title: 'Cómo hacer un carrusel', slug: 'carrusel', tags: ['instagram'], summary: '' },
  { id: 'sesion', kind: 'report', title: 'Sesión sobre Salistre', slug: 'sesion-salistre', tags: [], summary: '' },
];

describe('tu aura Brain en la charla', () => {
  it('saca las palabras que pueden nombrar algo tuyo', () => {
    expect(palabrasClave('si pero suave, ¿conoces el grupo Salistre?')).toEqual(['salistre']);
  });

  it('encuentra tu skill de Salistre y no tus informes de sesiones', () => {
    expect(fichasQueEncajan(fichas, 'conoces el grupo salistre?').map((f) => f.id)).toEqual(['skill-salistre']);
    expect(fichasQueEncajan(fichas, 'una de funk')).toEqual([]);
  });

  it('lee la ficha con TU sesión y pasa su texto, recortado', async () => {
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'proyecto-de-prueba';
    const pedir = vi.fn(async (url: string) => {
      if (url.endsWith(':runQuery')) {
        return responde(fichas.map((f) => ({ document: { name: `projects/x/databases/(default)/documents/users/uid_de_victor_1/auraStorage/${f.id}`, fields: { kind: { stringValue: f.kind }, title: { stringValue: f.title }, slug: { stringValue: f.slug }, tags: { arrayValue: { values: f.tags.map((t) => ({ stringValue: t })) } }, summary: { stringValue: f.summary } } } })));
      }
      return responde({ documents: [{ fields: { path: { stringValue: 'SKILL.md' }, content: { stringValue: '---\nname: salistre\n---\nRumba playera de Cádiz: guitarra de nailon, palmas, cajón y coros de verano.' } } }] });
    });
    const bloque = await bloqueDeTuBrain(TOKEN, '¿conoces el grupo Salistre?', pedir as unknown as typeof fetch);
    expect(bloque).toContain('De tu aura Brain');
    expect(bloque).toContain('Rumba playera de Cádiz');
    expect(bloque).not.toContain('name: salistre');
    const [url, init] = pedir.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/users/uid_de_victor_1:runQuery');
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${TOKEN}`);
  });

  it('sin sesión de verdad (los testers) no busca nada', async () => {
    const pedir = vi.fn();
    expect(await bloqueDeTuBrain('tester-de-ensayo-sin-sesion-real', 'salistre', pedir as unknown as typeof fetch)).toBe('');
    expect(pedir).not.toHaveBeenCalled();
  });
});

describe('la charla busca en internet y usa tu Brain', () => {
  const respuesta = { stop_reason: 'tool_use', content: [{ type: 'tool_use', name: 'responder', input: { respuesta: 'Salistre: rumba playera.', chips: [], quiere: 'cancion', listo: false } }] };

  it('lleva la búsqueda en internet y lo de tu Brain en el último mensaje', async () => {
    const crear = vi.fn().mockResolvedValue(respuesta);
    const r = await turnoDeCharla(`Bearer ${TOKEN}`, { mensajes: [{ role: 'user', content: '¿conoces el grupo Salistre?' }] }, { uid: async () => 'uid_de_victor_1', crear, brain: async () => '(De tu aura Brain: «Salistre»: rumba playera)' });
    expect(r.status).toBe(200);
    const pedido = crear.mock.calls[0][0];
    expect(pedido.tools).toContainEqual(BUSCAR_EN_INTERNET);
    expect(pedido.messages[pedido.messages.length - 1].content).toContain('De tu aura Brain');
  });

  it('si la búsqueda se pausa, sigue una vez con lo que llevaba', async () => {
    const crear = vi.fn()
      .mockResolvedValueOnce({ stop_reason: 'pause_turn', content: [{ type: 'server_tool_use', name: 'web_search', input: { query: 'Salistre grupo' } }] })
      .mockResolvedValueOnce(respuesta);
    const r = await turnoDeCharla(`Bearer ${TOKEN}`, { mensajes: [{ role: 'user', content: 'conoces salistre?' }] }, { uid: async () => 'uid_de_victor_1', crear, brain: async () => '' });
    expect(r.status).toBe(200);
    expect(crear).toHaveBeenCalledTimes(2);
    const segundo = crear.mock.calls[1][0];
    expect(segundo.messages[segundo.messages.length - 1].role).toBe('assistant');
  });
});
