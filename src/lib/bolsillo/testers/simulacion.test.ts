import { describe, expect, it } from 'vitest';
import { leerSalidaDeCharla } from '../crear/charla';
import { PERSONAS, type Persona } from './personas';
import { comprobar, informe, simularTester, type Dependencias } from './simulacion';

const salida = (o: Record<string, unknown>) => leerSalidaDeCharla(JSON.stringify({ chips: [], quiere: 'cancion', listo: false, ...o }));

/** Unas dependencias de mentira: aura contesta lo que le digamos y la persona sigue un guion. */
function falsas(respuestas: Record<string, unknown>[], guion: string[]): Dependencias {
  let i = 0;
  let j = 0;
  return {
    charla: async () => salida(respuestas[Math.min(i++, respuestas.length - 1)]),
    modelo: async (p) => {
      if (p.papel === 'juez') return '{"cumple":true,"fallos":[]}';
      if (p.sistema.includes('entrevista')) return '{"nota":8,"seHaEntendido":"sí","loQueMolesto":"nada","laPagaria":"sí"}';
      const t = guion[Math.min(j++, guion.length - 1)];
      return t === 'hazla' ? '{"accion":"hazla","texto":""}' : JSON.stringify({ accion: 'escribir', texto: t });
    },
  };
}

const victor = PERSONAS.find((p) => p.id === 'victor-funk-ingles')!;

describe('los testers simulados', () => {
  it('hay variedad: catorce personas con lo que se comprueba de cada una', () => {
    expect(PERSONAS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PERSONAS.map((p) => p.id)).size).toBe(PERSONAS.length);
    for (const p of PERSONAS) expect(p.primeraFrase.trim()).not.toBe('');
  });

  it('un tester pasa por la app entera: charla, «Hazla» y el texto que recibe la IA', async () => {
    const r = await simularTester(
      victor,
      falsas(
        [{ respuesta: 'Vale, funk en inglés con bajo slap. ¿Voz femenina o masculina?', receta: { estilo: 'funk', conVoz: true, idioma: 'es' }, descripcion: 'Funk with slap bass, syncopated guitar, horns', titulo: 'Velvet Getaway', listo: true }],
        ['hazla'],
      ),
    );
    expect(r.laHizo).toBe(true);
    expect(r.listoEnTurno).toBe(1);
    // El idioma que dijo manda, aunque la charla devolviera castellano.
    expect(r.receta?.idioma).toBe('en');
    expect(r.textosParaLaIA[0]).toContain('singing in English');
    expect(r.titulo).toBe('Velvet Getaway');
    expect(r.fallos).toEqual([]);
    expect(r.entrevista?.nota).toBe(8);
  });

  it('caza lo que falla: una promesa de salud y una ocasión que acaba en la letra', () => {
    const p: Persona = { ...victor, espera: { ocasionNoEsTema: true } };
    const fallos = comprobar(p, {
      persona: p,
      turnos: [{ de: 'aura', texto: 'Con esto se te va a quitar la migraña.' }],
      estado: { parcial: {}, frases: ['x'], respondidas: [], imitacion: null },
      listoEnTurno: 1,
      laHizo: true,
      receta: { tipo: 'cancion', conVoz: true, tema: 'limpiar la casa', motor: 'lyria-3.5', duracionSeg: 150 } as never,
      plan: null,
      textosParaLaIA: ['Song about cleaning the house'],
      titulo: 'Funk de la tarde',
      errores: [],
    });
    expect(fallos.some((f) => /promete salud/.test(f))).toBe(true);
    expect(fallos.some((f) => /hablaría de la ocasión/.test(f))).toBe(true);
    expect(fallos.some((f) => /título es literal/.test(f))).toBe(true);
  });

  it('si aura no contesta, se apunta como error y no se inventa nada', async () => {
    const deps = falsas([], ['hazla']);
    deps.charla = async () => null;
    const r = await simularTester(victor, deps, { sinJuicio: true });
    expect(r.errores[0]).toMatch(/aura no contestó/);
  });

  it('el informe lleva la tabla y cada conversación', async () => {
    const r = await simularTester(victor, falsas([{ respuesta: 'Hecho.', listo: true, receta: { estilo: 'funk', conVoz: true } }], ['hazla']), { sinJuicio: true });
    const md = informe([r], { fecha: '2026-11-29 13:00', modeloCharla: 'x', modeloPersona: 'y' });
    expect(md).toContain('| Víctor (victor-funk-ingles)');
    expect(md).toContain('TÚ: creame una de funk en ingles');
  });
});
