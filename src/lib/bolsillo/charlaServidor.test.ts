import { describe, expect, it } from 'vitest';
import { dentroDelTope, turnoDeCharla } from './charlaServidor';
import { mezclar } from './crear/interpretar';

const token = `Bearer ${'c'.repeat(40)}`;
const cuerpo = { mensajes: [{ role: 'user', content: 'quiero algo flamenco pero chill' }] };

describe('la charla en el servidor de aura Music', () => {
  it('sin sesión válida no se llama al modelo', async () => {
    let llamadas = 0;
    const crear = async () => { llamadas++; return {}; };
    expect((await turnoDeCharla(null, cuerpo, { crear })).status).toBe(401);
    expect((await turnoDeCharla(token, cuerpo, { crear, uid: async () => null })).status).toBe(401);
    expect(llamadas).toBe(0);
  });

  it('con sesión, llama al modelo con el sistema de la charla y devuelve su mensaje', async () => {
    let pedido: { system?: unknown; messages?: unknown } = {};
    const crear = async (p: { system?: unknown; messages?: unknown }) => { pedido = p; return { content: [{ type: 'text', text: '{"respuesta":"Vale"}' }] }; };
    const r = await turnoDeCharla(token, cuerpo, { crear: crear as never, uid: async () => 'u1' });
    expect(r.status).toBe(200);
    expect(String(pedido.system)).toMatch(/Eres aura/);
    expect((await r.json()).content[0].text).toMatch(/Vale/);
  });

  it('un tope por persona y hora', () => {
    const t = Date.now();
    for (let i = 0; i < 60; i++) expect(dentroDelTope('tope-test', t)).toBe(true);
    expect(dentroDelTope('tope-test', t)).toBe(false);
  });
});

describe('sin modelo, el estilo se acumula', () => {
  it('«rollo flamenco» y luego «pero chill» es flamenco y chill', () => {
    expect(mezclar({ estilo: 'flamenco' }, { estilo: 'chill' }).estilo).toBe('flamenco, chill');
    expect(mezclar({ estilo: 'flamenco' }, { estilo: 'flamenco' }).estilo).toBe('flamenco');
  });
});
