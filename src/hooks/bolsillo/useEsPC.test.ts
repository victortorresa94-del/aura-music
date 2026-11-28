import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONSULTA_PC, esPCEn } from './useEsPC';

describe('¿se ve en un PC?', () => {
  it('desde 1024 px de ancho', () => {
    expect(CONSULTA_PC).toBe('(min-width: 1024px)');
  });

  it('sin navegador (servidor, tests) se pinta el móvil', () => {
    expect(esPCEn(undefined)).toBe(false);
    expect(esPCEn({})).toBe(false);
  });

  it('dice lo que dice la consulta del navegador, con la consulta del PC', () => {
    const pedidas: string[] = [];
    const ventana = (ancho: number) => ({
      matchMedia: (q: string) => {
        pedidas.push(q);
        return { matches: ancho >= 1024 };
      },
    });
    expect(esPCEn(ventana(1440))).toBe(true);
    expect(esPCEn(ventana(1024))).toBe(true);
    expect(esPCEn(ventana(390))).toBe(false);
    expect(new Set(pedidas)).toEqual(new Set([CONSULTA_PC]));
  });

  it('si el navegador falla al preguntar, el móvil', () => {
    expect(
      esPCEn({
        matchMedia: () => {
          throw new Error('roto');
        },
      }),
    ).toBe(false);
  });

  it('la app lo apunta en el contexto y el móvil sigue con su barra de tres pestañas', () => {
    const app = readFileSync(join(process.cwd(), 'src/components/bolsillo/BolsilloApp.tsx'), 'utf8');
    expect(app).toMatch(/const esPC = useEsPC\(\);/);
    expect(app).toMatch(/\{ biblioteca, reproductor, cuenta, nav, esPC \}/);
    expect(app).toMatch(/<RailEscritorio /);
    expect(app).toMatch(/<BarraReproduccion /);
    expect(app).toMatch(/<MiniReproductor /);
  });
});
