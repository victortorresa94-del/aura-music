import { describe, expect, it } from 'vitest';
import type { Receta } from '../tipos';
import { apuntarCharla, apuntarDescarte, apuntarQuedarme, apuntarRetoque, cerebroVacio, leerCerebro } from './cerebro';
import { rasgosDeReceta } from './rasgos';
import { resumenParaLaCharla } from './resumen';
import { pareceSalud, seGuarda } from './salud';
import type { CerebroMusical, Gusto } from './tipos';

const T0 = new Date(2026, 10, 28, 19, 0).getTime();
const receta = (r: Partial<Receta>): Receta => ({ tipo: 'cancion', frase: '', conVoz: false, duracionSeg: 150, motor: 'lyria3', ...r });

/** Todo lo que el cerebro guardaría, en texto: ahí no puede aparecer nada de salud. */
const SALUD_EN_EL_GUARDADO = /migra|jaqueca|cefalea|dolor|insomni|ansie|depres|p[aá]nico|tdah|autis|medic|pastill|terapi|embaraz/i;

describe('la regla de salud: nada de salud entra ni sale', () => {
  it('reconoce lo que suena a condición de salud', () => {
    for (const t of ['para mi migraña', 'tengo ansiedad', 'no puedo dormir', 'el TDAH de mi hijo', 'dolor de cabeza', 'depresión', 'con la medicación', 'insomnio']) {
      expect(pareceSalud(t), t).toBe(true);
    }
    for (const t of ['para dormir', 'algo para desconectar', 'funk con jazz', 'bajar el ritmo']) expect(pareceSalud(t), t).toBe(false);
  });

  it('una charla «para la migraña» no deja ni rastro de la migraña: solo el momento y la música', () => {
    let c = apuntarCharla(cerebroVacio(), {
      conversacion: 'c1',
      frases: ['Algo para mi migraña, lento y sin voz, con piano', 'tengo ansiedad y no duermo'],
      // Aunque el modelo se colara y lo pusiera en el estilo, no entra.
      salida: { quiere: 'paisaje', estilo: 'piano para la migraña', conVoz: false },
      ahora: T0,
      hora: 19,
      dia: 6,
    });
    c = apuntarQuedarme(c, {
      cancionId: 'can_1',
      rasgos: rasgosDeReceta(receta({ tipo: 'paisaje', momento: 'desconectar', frase: 'Para mi migraña, lenta', estilo: 'piano y pad para la ansiedad' })),
      ahora: T0,
    });
    c = apuntarRetoque(c, { cancionId: 'can_1', cambio: 'Más lenta por el dolor', rasgos: rasgosDeReceta(receta({ frase: 'migraña' })), ahora: T0 });
    c = apuntarDescarte(c, { cancionId: 'can_2', rasgos: rasgosDeReceta(receta({ frase: 'para el insomnio', estilo: 'ambient' })), ahora: T0 });
    expect(JSON.stringify(c)).not.toMatch(SALUD_EN_EL_GUARDADO);
    // Lo que sí aprende es de la música y del momento («no duermo» es para dormir, como «insomnio» en `sinDatosDeSalud`).
    expect(c.momentos.map((m) => m.momento).sort()).toEqual(['desconectar', 'dormir']);
    expect(c.gustos.some((g) => g.texto === 'piano')).toBe(true);
  });

  it('lo que llegue guardado con salud (una versión vieja, tocado a mano) se tira al leerlo', () => {
    const malo = {
      ...cerebroVacio(),
      gustos: [{ clave: 'gusto:estilo:x', texto: 'para la migraña', tipo: 'estilo', origen: 'dicho', pruebas: ['a', 'b'], primeraVez: T0, ultimaVez: T0 }],
    };
    expect(leerCerebro(malo).gustos).toEqual([]);
  });

  it('y si algo se colara en el cerebro, el resumen no lo deja salir hacia el modelo', () => {
    const colado: Gusto = { clave: 'gusto:estilo:x', texto: 'música para la ansiedad', tipo: 'estilo', origen: 'dicho', pruebas: ['a', 'b'], regla: true, primeraVez: T0, ultimaVez: T0 };
    const bueno: Gusto = { ...colado, clave: 'gusto:estilo:funk', texto: 'funk' };
    const c: CerebroMusical = { ...cerebroVacio(), gustos: [colado, bueno] };
    const r = resumenParaLaCharla(c, { ahora: T0, texto: 'algo para mi migraña' });
    expect(r).not.toMatch(SALUD_EN_EL_GUARDADO);
    expect(r).toMatch(/funk/);
  });
});

describe('artistas reales: rasgos sí, el nombre nunca', () => {
  it('ni «me encanta Rosalía» ni un estilo con su nombre dejan el nombre en el cerebro', () => {
    const c = apuntarCharla(cerebroVacio(), {
      conversacion: 'c1',
      frases: ['Me encanta Rosalía, algo tipo Rosalía con palmas', 'rollo Estopa pero más lento'],
      salida: { quiere: 'cancion', estilo: 'flamenco urbano como Rosalía, rumba', conVoz: true, voz: 'femenina', idioma: 'es' },
      ahora: T0,
      hora: 19,
      dia: 6,
    });
    const guardado = JSON.stringify(c);
    expect(guardado).not.toMatch(/Rosal|Estopa/i);
    expect(c.gustos.map((g) => g.texto)).toEqual(expect.arrayContaining(['flamenco', 'rumba', 'palmas']));
  });

  it('seGuarda: ni nombres propios ni imitaciones', () => {
    expect(seGuarda('funk con jazz')).toBe(true);
    expect(seGuarda('flamenco como Rosalía')).toBe(false);
    expect(seGuarda('rumba de Lucía')).toBe(false);
    expect(seGuarda('')).toBe(false);
  });
});
