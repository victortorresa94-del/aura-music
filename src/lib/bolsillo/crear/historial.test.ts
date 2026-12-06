import { describe, expect, it } from 'vitest';
import { almacenEnMemoria } from '../almacen';
import { aplicarSalidaDeCharla, leerSalidaDeCharla } from './charla';
import { conversacionVacia, decir, planDe } from './conversacion';
import { charlaParaGuardar, charlasQueSobran, cuandoFue, hayQueGuardar, tituloDeCharla, type CharlaGuardada } from './historial';
import { idiomaDe } from './interpretar';
import { completarReceta, descripcionEnIngles, sinOtrosIdiomas } from './receta';

const tu = (texto: string) => ({ id: texto, de: 'tu' as const, texto });
const aura = (texto: string) => ({ id: `a-${texto}`, de: 'aura' as const, texto });

describe('el historial de Crear', () => {
  it('una charla vacía no se guarda; una en la que has dicho algo, sí', () => {
    expect(hayQueGuardar([])).toBe(false);
    expect(hayQueGuardar([aura('Hola')])).toBe(false);
    expect(hayQueGuardar([tu('Una de funk')])).toBe(true);
  });

  it('se llama por lo que aura entendió y, si no, por lo primero que dijiste', () => {
    expect(tituloDeCharla({ ...conversacionVacia(), resumen: 'Funk en inglés con voz femenina' }, [tu('hola')])).toBe('Funk en inglés con voz femenina');
    expect(tituloDeCharla(conversacionVacia(), [aura('Hola'), tu('Una para el sofá')])).toBe('Una para el sofá');
    expect(tituloDeCharla(conversacionVacia(), [])).toBe('Charla con aura');
    expect(tituloDeCharla(conversacionVacia(), [tu('a'.repeat(120))]).length).toBeLessThanOrEqual(56);
  });

  it('al volver a guardarla recuerda la canción que hizo y cuándo empezó', () => {
    const primera = charlaParaGuardar(null, { id: 'ch1', mensajes: [tu('funk')], estado: conversacionVacia(), ahora: 100, cancionId: 'c1' });
    const despues = charlaParaGuardar(primera, { id: 'ch1', mensajes: [tu('funk'), tu('más lenta')], estado: conversacionVacia(), ahora: 200 });
    expect(despues.cancionId).toBe('c1');
    expect(despues.creadaEn).toBe(100);
    expect(despues.actualizadaEn).toBe(200);
    expect(despues.mensajes).toHaveLength(2);
  });

  it('se queda con las más recientes', () => {
    const charlas = Array.from({ length: 5 }, (_, i) => ({ id: `c${i}`, actualizadaEn: i }) as CharlaGuardada);
    expect(charlasQueSobran(charlas, 3).sort()).toEqual(['c0', 'c1']);
  });

  it('dice cuándo fue en palabras', () => {
    const ahora = new Date(2026, 10, 29, 12).getTime();
    expect(cuandoFue(new Date(2026, 10, 29, 9).getTime(), ahora)).toBe('Hoy');
    expect(cuandoFue(new Date(2026, 10, 28, 23).getTime(), ahora)).toBe('Ayer');
    expect(cuandoFue(new Date(2026, 10, 26, 10).getTime(), ahora)).toBe('Hace 3 días');
  });

  it('el almacén guarda las charlas', async () => {
    const a = almacenEnMemoria();
    await a.charlas.poner(charlaParaGuardar(null, { id: 'ch1', mensajes: [tu('funk')], estado: conversacionVacia(), ahora: 1 }));
    expect((await a.charlas.leer('ch1'))?.titulo).toBe('funk');
  });
});

describe('el idioma que dices manda', () => {
  it('lo entiende en castellano y en inglés', () => {
    expect(idiomaDe('una de funk en inglés')).toBe('en');
    expect(idiomaDe('make it in English')).toBe('en');
    expect(idiomaDe('con english lyrics')).toBe('en');
    expect(idiomaDe('una de funk')).toBeUndefined();
  });

  it('el modelo no lo cambia aunque tus canciones de antes fueran en castellano', () => {
    const dicho = decir(conversacionVacia(), 'Créame una de funk en inglés', 'cancion');
    expect(dicho.idiomaDicho).toBe('en');
    const salida = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Funk con voz en castellano, ¿vale?', chips: [], quiere: 'cancion', receta: { estilo: 'funk', conVoz: true, idioma: 'es' }, listo: true }));
    expect(salida).not.toBeNull();
    const junto = aplicarSalidaDeCharla(dicho, salida!);
    expect(junto.parcial.idioma).toBe('en');
  });

  it('si cambias de idioma a mitad, manda lo último que dijiste', () => {
    const uno = decir(conversacionVacia(), 'Una de funk en inglés', 'cancion');
    const dos = decir(uno, 'Bueno, mejor en castellano');
    expect(dos.idiomaDicho).toBe('es');
  });

  it('del encargo se quita el idioma que no es', () => {
    expect(sinOtrosIdiomas('Upbeat funk with Spanish lyrics, slap bass.', 'en')).toBe('Upbeat funk with lyrics, slap bass.');
    expect(sinOtrosIdiomas('Funk groove, female vocal sung in Spanish from Spain, tight drums.', 'en')).toBe('Funk groove, female vocal, tight drums.');
    expect(sinOtrosIdiomas('Funk with English lyrics.', 'en')).toBe('Funk with English lyrics.');
  });

  it('la canción le llega a la IA en inglés', () => {
    const dicho = decir(conversacionVacia(), 'Créame una de funk en inglés', 'cancion');
    const r = {
      ...completarReceta({ ...dicho.parcial, tipo: 'cancion', conVoz: true, idioma: dicho.idiomaDicho }, { motor: 'lyria3', frase: 'Créame una de funk en inglés' }),
      descripcion: 'Funk with Spanish lyrics and slap bass',
    };
    const prompt = descripcionEnIngles(r);
    expect(prompt).toContain('singing in English');
    expect(prompt).not.toMatch(/Spanish lyrics/);
  });

  it('una playlist pedida en inglés canta en inglés', () => {
    const e = decir(conversacionVacia(), 'Una playlist de funk en inglés para recoger la casa', 'playlist');
    const plan = planDe({ ...e, parcial: { ...e.parcial, conVoz: true } });
    expect(plan.entradas.every((x) => !x.receta.conVoz || x.receta.idioma === 'en')).toBe(true);
  });
});

describe('la ocasión es el ánimo, no el tema de la letra', () => {
  it('una canción para recoger la casa no habla de limpiar', () => {
    const e = decir(conversacionVacia(), 'Una playlist alegre y con ritmo para recoger la casa', 'playlist');
    const plan = planDe({ ...e, parcial: { ...e.parcial, conVoz: true } });
    const prompt = descripcionEnIngles(plan.entradas[0].receta);
    expect(prompt).toMatch(/must NOT be about that activity/);
    expect(prompt).toMatch(/not the topic of the lyrics/);
  });

  it('si pides de qué habla, habla de eso', () => {
    const r = completarReceta({ tipo: 'cancion', conVoz: true, tema: 'limpiar la casa un domingo' }, { motor: 'lyria3', frase: 'Una que hable de limpiar' });
    const prompt = descripcionEnIngles(r);
    expect(prompt).toContain('The lyrics are about');
    expect(prompt).not.toMatch(/must NOT be about that activity/);
  });

  it('una instrumental no lleva la regla de la letra', () => {
    const r = completarReceta({ tipo: 'cancion', conVoz: false, momento: 'desconectar' }, { motor: 'lyria3', frase: 'Para recoger la casa' });
    expect(descripcionEnIngles(r)).not.toMatch(/must NOT be about/);
  });
});

describe('el título', () => {
  it('aura propone un título y viaja hasta la canción', () => {
    const s = leerSalidaDeCharla(JSON.stringify({ respuesta: 'Vale.', chips: [], quiere: 'cancion', titulo: '«Velvet Getaway»', listo: true }));
    expect(s?.titulo).toBe('Velvet Getaway');
    const e = aplicarSalidaDeCharla(decir(conversacionVacia(), 'una de funk en inglés', 'cancion'), s!);
    expect(e.titulo).toBe('Velvet Getaway');
  });

  it('sin título de aura, si canta en inglés el de siempre también va en inglés', async () => {
    const { tituloDe } = await import('./receta');
    const r = completarReceta({ tipo: 'cancion', conVoz: true, idioma: 'en', estilo: 'funk' }, { motor: 'lyria3', frase: 'funk' });
    const t = tituloDe(r, { ahora: new Date(2026, 10, 29, 22).getTime() });
    expect(t).toBe('Late Night Funk');
  });
});

describe('las canciones de una playlist las escribe aura', () => {
  const salida = (o: Record<string, unknown>) => leerSalidaDeCharla(JSON.stringify({ respuesta: 'Hecho.', chips: [], quiere: 'playlist', listo: true, ...o }))!;

  it('títulos en inglés, su sabor y su porqué llegan al plan', () => {
    const s = salida({
      receta: { estilo: 'lo-fi hip hop', conVoz: false },
      playlist: {
        nombre: 'Focus Flavors',
        canciones: [
          { titulo: 'Late Commit', estilo: 'lo-fi hip hop', porque: 'Para arrancar.', descripcion: 'Dusty lo-fi hip hop beat, vinyl crackle.' },
          { titulo: 'Soft Rumba Loop', estilo: 'lo-fi con guitarra flamenca muy suave', porque: 'El toque flamenco.' },
          { titulo: 'Funky Tabs', estilo: 'lo-fi funk', porque: 'Sube un punto.' },
        ],
      },
    });
    expect(s.canciones).toHaveLength(3);
    const e = aplicarSalidaDeCharla(decir(conversacionVacia(), 'una playlist para trabajar, sin voz', 'playlist'), s);
    expect(e.n).toBe(3);
    const plan = planDe(e);
    expect(plan.entradas.map((x) => x.titulo)).toEqual(['Late Commit', 'Soft Rumba Loop', 'Funky Tabs']);
    expect(plan.entradas[1].receta.estilo).toContain('flamenca');
    expect(plan.entradas[0].receta.descripcion).toContain('Dusty lo-fi');
    expect(plan.entradas.every((x) => !x.receta.conVoz)).toBe(true);
  });

  it('sin voz, el plan de fábrica no pone coros', () => {
    const e = { ...decir(conversacionVacia(), 'una playlist de funk sin voz', 'playlist'), n: 12 };
    const plan = planDe({ ...e, parcial: { ...e.parcial, conVoz: false, estilo: 'funk' } });
    expect(plan.entradas.some((x) => /coros/.test(x.porque))).toBe(false);
  });
});
