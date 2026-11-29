import { describe, expect, it } from 'vitest';
import { conOficio, dentroDelTope, loQueEscribio, TOPES, turnoDeCharla } from './charlaServidor';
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
    expect(JSON.stringify(pedido.system)).toMatch(/Eres aura/);
    expect((await r.json()).content[0].text).toMatch(/Vale/);
  });

  it('solo vuelve la salida leída: el texto libre del modelo no sale del servidor', async () => {
    const libre = async () => ({ content: [{ type: 'text', text: 'Aquí tienes el ensayo de 1.200 palabras que me pediste…' }] });
    expect((await turnoDeCharla(token, cuerpo, { crear: libre as never, uid: async () => 'u-libre' })).status).toBe(502);
    const conExtra = async () => ({
      content: [{ type: 'text', text: JSON.stringify({ respuesta: 'Vale, flamenco tranquilo.', chips: ['Con voz'], receta: { estilo: 'flamenco' }, falta: ['voz'], otraCosa: 'texto largo que no se pidió', listo: false }) }],
    });
    const r = await turnoDeCharla(token, cuerpo, { crear: conExtra as never, uid: async () => 'u-extra' });
    const texto = (await r.json()).content[0].text as string;
    expect(texto).not.toMatch(/otraCosa|no se pidió/);
    expect(JSON.parse(texto)).toMatchObject({ respuesta: 'Vale, flamenco tranquilo.', receta: { estilo: 'flamenco' }, falta: ['voz'], listo: false });
  });

  it('si el modelo no existe en la cuenta (404), prueba el de reserva', async () => {
    const modelos: string[] = [];
    const crear = async (p: { model: string }) => {
      modelos.push(p.model);
      if (modelos.length === 1) throw Object.assign(new Error('not_found'), { status: 404 });
      return { content: [{ type: 'text', text: '{"respuesta":"Vale"}' }] };
    };
    const r = await turnoDeCharla(token, cuerpo, { crear: crear as never, uid: async () => 'u-404' });
    expect(r.status).toBe(200);
    expect(modelos).toHaveLength(2);
    expect(modelos[0]).not.toBe(modelos[1]);
  });

  it('un fallo que no es 404 no se reintenta con otro modelo: 502', async () => {
    let llamadas = 0;
    const crear = async () => { llamadas++; throw Object.assign(new Error('overloaded'), { status: 529 }); };
    const r = await turnoDeCharla(token, cuerpo, { crear: crear as never, uid: async () => 'u-529' });
    expect(r.status).toBe(502);
    expect(llamadas).toBe(1);
  });

  it('la respuesta llega por la herramienta forzada, con su esquema (no como JSON en texto)', async () => {
    let pedido: { tools?: { name: string }[]; tool_choice?: { type: string; name?: string } } = {};
    const crear = async (p: typeof pedido) => {
      pedido = p;
      return {
        stop_reason: 'tool_use',
        content: [{ type: 'tool_use', name: 'responder', input: { respuesta: 'Vale, flamenco para dormir: guitarra lenta con mucho reverb.', chips: ['Con voz', 'Sin voz'], receta: { momento: 'dormir', estilo: 'flamenco' }, falta: ['voz'], listo: false } }],
      };
    };
    const r = await turnoDeCharla(token, { mensajes: [{ role: 'user', content: 'Quiero crear música para dormir con un rollo flamenco, guitarra mucho reverb, y con frecuencias clave' }] }, { crear: crear as never, uid: async () => 'u-herramienta' });
    expect(r.status).toBe(200);
    expect(pedido.tools?.[0].name).toBe('responder');
    expect(pedido.tool_choice).toEqual({ type: 'tool', name: 'responder' });
    const salida = JSON.parse((await r.json()).content[0].text);
    expect(salida.respuesta).toMatch(/flamenco para dormir/);
    expect(salida.receta).toMatchObject({ momento: 'dormir', estilo: 'flamenco' });
  });

  it('el oficio de aura va pegado al último mensaje (no al sistema) y solo cuando encaja', async () => {
    const funk = conOficio([{ role: 'user' as const, content: 'quiero algo funky pero chill con voz femenina' }]);
    expect(funk[0].content).toMatch(/OFICIO DE AURA/);
    expect(funk[0].content).toMatch(/slap/i);
    expect(conOficio([{ role: 'user' as const, content: 'hola' }])[0].content).toBe('hola');
    // Con el envoltorio que arma el navegador, se elige solo con lo que escribió la persona.
    const hola = 'hola\n\n(Lo que ya sabes: Aún no sabes nada.)\n\n(Lo que sé de tus gustos:\nTe gusta: funk, jazz.)';
    expect(conOficio([{ role: 'user' as const, content: hola }])[0].content).toBe(hola);
    const limpiar = 'algo para limpiar la casa\n\n(Lo que ya sabes: quiere: playlist.)\n\n(Lo que sé de tus gustos:\nNunca: funk.)';
    expect(conOficio([{ role: 'user' as const, content: limpiar }])[0].content).not.toMatch(/Funk de verdad/);
    let pedido: { system?: unknown; messages?: { content: string }[] } = {};
    const crear = async (p: typeof pedido) => { pedido = p; return { content: [{ type: 'text', text: '{"respuesta":"Vale"}' }] }; };
    await turnoDeCharla(token, { mensajes: [{ role: 'user', content: 'una rumba para el sábado' }] }, { crear: crear as never, uid: async () => 'u-oficio' });
    expect(JSON.stringify(pedido.system)).not.toMatch(/OFICIO DE AURA/);
    expect(pedido.messages?.[0].content).toMatch(/OFICIO DE AURA/);
  });

  it('la ciencia del turno va detrás del oficio, se elige con lo que escribió la persona y nunca va al sistema', async () => {
    const frecuencias = conOficio([{ role: 'user' as const, content: 'ponme algo con frecuencias para dormir, tipo 432 Hz' }])[0].content;
    expect(frecuencias).toMatch(/CIENCIA PARA ESTE TURNO/);
    expect(frecuencias.indexOf('OFICIO DE AURA')).toBeLessThan(frecuencias.indexOf('CIENCIA PARA ESTE TURNO'));
    expect(frecuencias).toMatch(/evidencia D/);
    // Solo ciencia, sin oficio: el bloque va igual.
    const binaurales = conOficio([{ role: 'user' as const, content: '¿los binaurales funcionan?' }])[0].content;
    expect(binaurales).toMatch(/CIENCIA PARA ESTE TURNO[\s\S]*Pulsos binaurales/);
    // Lo que el navegador pega detrás no elige ciencia.
    const hola = 'hola\n\n(Lo que ya sabes: Aún no sabes nada.)\n\n(Lo que sé de tus gustos:\nTe gusta: binaurales para dormir, 432 Hz.)';
    expect(conOficio([{ role: 'user' as const, content: hola }])[0].content).toBe(hola);
    expect(loQueEscribio(hola)).toBe('hola');
    let pedido: { system?: unknown; messages?: { content: string }[] } = {};
    const crear = async (p: typeof pedido) => { pedido = p; return { content: [{ type: 'text', text: '{"respuesta":"Vale"}' }] }; };
    await turnoDeCharla(token, { mensajes: [{ role: 'user', content: '¿el ruido rosa ayuda a dormir?' }] }, { crear: crear as never, uid: async () => 'u-ciencia' });
    // El sistema solo NOMBRA el bloque (para decir cómo usarlo); el bloque va en el mensaje.
    expect(JSON.stringify(pedido.system)).not.toMatch(/CIENCIA PARA ESTE TURNO \(/);
    expect(pedido.messages?.[0].content).toMatch(/CIENCIA PARA ESTE TURNO \(/);
  });

  it('un tope por persona y hora, y otro por día', () => {
    const t = Date.now();
    for (let i = 0; i < TOPES.porHora; i++) expect(dentroDelTope('tope-test', t)).toBe(true);
    expect(dentroDelTope('tope-test', t)).toBe(false);
    // Pasada la hora vuelve a poder, hasta el tope del día.
    let dentro = 0;
    for (let h = 1; h <= 6; h++) for (let i = 0; i < TOPES.porHora; i++) if (dentroDelTope('tope-dia', t + h * 3_600_001)) dentro++;
    expect(dentro).toBe(TOPES.porDia);
  });
});

describe('sin modelo, el estilo se acumula', () => {
  it('«rollo flamenco» y luego «pero chill» es flamenco y chill', () => {
    expect(mezclar({ estilo: 'flamenco' }, { estilo: 'chill' }).estilo).toBe('flamenco, chill');
    expect(mezclar({ estilo: 'flamenco' }, { estilo: 'flamenco' }).estilo).toBe('flamenco');
  });
});
