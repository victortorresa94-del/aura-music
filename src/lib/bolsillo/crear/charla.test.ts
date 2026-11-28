import { describe, expect, it } from 'vitest';
import { aplicarSalidaDeCharla, leerSalidaDeCharla, mensajesParaElModelo, SISTEMA_DE_LA_CHARLA } from './charla';
import { conversacionVacia, recetaDe } from './conversacion';
import { descripcionEnIngles } from './receta';
import { pedirCharla, textoDeLaRespuesta } from './pedirCharla';
import { mensajesDeLaCharla, reenviarAAuraStudio } from '../puente';

const buena = JSON.stringify({
  respuesta: 'Suena a tarde de domingo con ventanas abiertas. ¿La quieres con voz o que respire sola?',
  chips: ['Con voz', 'Sin voz', 'Más bailable'],
  quiere: 'cancion',
  resumen: 'Funky con rollo jazz para una tarde de domingo',
  receta: { momento: 'desconectar', estilo: 'funk con jazz, bajo y vientos', energia: 0.7, bpm: 104, idioma: 'es' },
  descripcion: 'Warm funk with jazz harmony, slap bass and a small horn section, sunny Sunday afternoon mood.',
  listo: false,
});

describe('la charla de Crear con el modelo', () => {
  it('lee una respuesta buena y la deja en lo que la app sabe usar', () => {
    const s = leerSalidaDeCharla(buena)!;
    expect(s.respuesta).toMatch(/domingo/);
    expect(s.chips).toEqual(['Con voz', 'Sin voz', 'Más bailable']);
    expect(s.quiere).toBe('cancion');
    expect(s.momento).toBe('desconectar');
    expect(s.bpm).toBe(104);
    expect(s.listo).toBe(false);
  });

  it('aguanta el JSON envuelto en ``` y con texto alrededor', () => {
    expect(leerSalidaDeCharla('Claro:\n```json\n' + buena + '\n```')).not.toBeNull();
  });

  it('sin respuesta o sin JSON no hay salida: Crear sigue con los botones', () => {
    expect(leerSalidaDeCharla('no sé')).toBeNull();
    expect(leerSalidaDeCharla('{"chips":["a"]}')).toBeNull();
  });

  it('no deja pasar lo que no existe ni lo que se sale de rango', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale', receta: { momento: 'fiesta', idioma: 'xx', bpm: 900, energia: 3 }, quiere: 'disco' }))!;
    expect(s.momento).toBeUndefined();
    expect(s.idioma).toBeUndefined();
    expect(s.bpm).toBe(220);
    expect(s.energia).toBe(1);
    expect(s.quiere).toBeUndefined();
  });

  it('ni artistas reales en la receta ni promesas de salud en lo que dice', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Esta música cura la migraña.', receta: { estilo: 'como Rosalía' }, descripcion: 'In the style of Rosalía', chips: ['Como Rosalía', 'Más lenta'] }))!;
    expect(s.respuesta).not.toMatch(/cura/);
    expect(s.estilo).toBeUndefined();
    expect(s.descripcion).toBeUndefined();
    expect(s.chips).toEqual(['Más lenta']);
  });

  it('lo que dice el modelo entra en la receta: resumen como frase y su encargo en inglés al motor', () => {
    const estado = aplicarSalidaDeCharla({ ...conversacionVacia(), frases: ['algo funky'] }, leerSalidaDeCharla(buena)!);
    const r = recetaDe(estado);
    expect(r.frase).toBe('Funky con rollo jazz para una tarde de domingo');
    expect(r.estilo).toMatch(/funk/);
    expect(descripcionEnIngles(r)).toMatch(/Brief: Warm funk with jazz harmony/);
  });

  it('los mensajes van alternos, empiezan por la persona y llevan lo que ya se sabe', () => {
    const m = mensajesParaElModelo(
      [
        { de: 'aura', texto: 'Hola' },
        { de: 'tu', texto: 'Algo para correr' },
        { de: 'aura', texto: '¿Cuántas?' },
        { de: 'tu', texto: '8' },
      ],
      { ...conversacionVacia(), quiere: 'playlist' },
    );
    expect(m.map((x) => x.role)).toEqual(['user', 'assistant', 'user']);
    expect(m[m.length - 1].content).toMatch(/quiere: playlist/);
  });

  it('el sistema prohíbe imitar artistas y prometer salud', () => {
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/No imitas a artistas reales/);
    expect(SISTEMA_DE_LA_CHARLA).toMatch(/Nunca prometas efectos de salud/);
  });
});

describe('la charla por el puente', () => {
  const token = `Bearer ${'b'.repeat(40)}`;

  it('el servidor pone el sistema y el modelo barato; el navegador solo manda los mensajes', async () => {
    const llamadas: { url: string; body: Record<string, unknown> }[] = [];
    const pedir = (async (url: string, init: RequestInit) => {
      llamadas.push({ url, body: JSON.parse(String(init.body)) });
      return new Response('{"content":[{"type":"text","text":"{}"}]}', { status: 200 });
    }) as unknown as typeof fetch;
    await reenviarAAuraStudio({ que: 'charla', autorizacion: token, cuerpo: { mensajes: [{ role: 'user', content: 'Hola' }], model: 'claude-opus', system: 'otro' }, pedir, base: 'https://estudio.test' });
    expect(llamadas[0].url).toBe('https://estudio.test/api/aura');
    expect(llamadas[0].body.model).toBe('gemini-flash-latest');
    expect(llamadas[0].body.system).toBe(SISTEMA_DE_LA_CHARLA);
    expect(llamadas[0].body.tools).toBeUndefined();
  });

  it('mensajes raros no salen', () => {
    expect(mensajesDeLaCharla({ mensajes: [] })).toBeNull();
    expect(mensajesDeLaCharla({ mensajes: [{ role: 'system', content: 'x' }] })).toBeNull();
    expect(mensajesDeLaCharla({ mensajes: [{ role: 'assistant', content: 'x' }] })).toBeNull();
  });

  it('el cliente lee el texto de la respuesta y, si algo falla, devuelve null', async () => {
    expect(textoDeLaRespuesta({ content: [{ type: 'text', text: 'ab' }, { type: 'text', text: 'c' }] })).toBe('abc');
    const pedirMal = (async () => new Response('{}', { status: 402 })) as unknown as typeof fetch;
    expect(await pedirCharla([{ de: 'tu', texto: 'hola' }], conversacionVacia(), { pedir: pedirMal, token: async () => 'tok' })).toBeNull();
    const pedirBien = (async () => new Response(JSON.stringify({ content: [{ type: 'text', text: buena }] }), { status: 200 })) as unknown as typeof fetch;
    const s = await pedirCharla([{ de: 'tu', texto: 'algo funky' }], conversacionVacia(), { pedir: pedirBien, token: async () => 'tok' });
    expect(s?.quiere).toBe('cancion');
  });
});
