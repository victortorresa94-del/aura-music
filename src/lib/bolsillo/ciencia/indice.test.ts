/**
 * El índice generado tiene que estar al día con las carpetas de `ciencia-musica/`:
 * si alguien cambia una ficha y no corre `npm run ciencia:indice`, esto se cae.
 * Y cada ficha tiene que poder defenderse: evidencia, fuentes con DOI o PMID,
 * y nada que prometa salud en lo que aura puede decir o en la receta.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { esencialDe, EVIDENCIAS, generar, RUTA_BIBLIOTECA, RUTA_INDICE, SECCIONES } from '../../../../scripts/ciencia-musica-indice.mjs';
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';
import { bloqueDeCiencia, TOPE_DEL_BLOQUE_DE_CIENCIA } from './ciencia';
import { cuerpoDeFicha } from './cuerpos';
import { EVIDENCIAS_EN_PALABRAS } from './evidencia';
import { ESTUDIOS_EN_LAS_REVISIONES, FICHAS_DE_CIENCIA, FUENTES_COMPROBADAS, REVISIONES_CITADAS } from './indice.generado';

const RAIZ = resolve(__dirname, '../../../..');
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');

/** Los temas del encargo (29-nov-2026): tienen que estar todos. */
const OBLIGATORIAS = [
  'ciencia-tempo-y-activacion',
  'ciencia-musica-y-sueno',
  'ciencia-musica-y-dolor',
  'ciencia-estres-y-ansiedad',
  'ciencia-musica-de-fondo-para-concentrarse',
  'ciencia-efecto-mozart',
  'ciencia-modulacion-beta-y-atencion',
  'ciencia-pulsos-binaurales',
  'ciencia-tonos-isocronicos',
  'ciencia-40-hz-y-gamma',
  'ciencia-ruido-blanco-rosa-marron',
  'ciencia-432-hz-y-solfeggio',
  'ciencia-escalofrios-y-dopamina',
  'ciencia-prediccion-y-placer',
  'ciencia-correr-y-ejercicio',
  'ciencia-memoria-y-nostalgia',
  'ciencia-modo-mayor-menor-y-cultura',
  'ciencia-volumen-y-oido',
  'ciencia-musica-y-migrana',
  'ciencia-bebes-y-nanas',
  'ciencia-musica-y-tdah',
  'ciencia-musica-y-depresion',
  'ciencia-letra-y-tarea',
  'ciencia-repeticion-y-familiaridad',
  'ciencia-hora-del-dia',
];

/** Las viñetas de una sección del cuerpo de una ficha. */
function seccion(id: string, nombre: string): string[] {
  const cuerpo = cuerpoDeFicha(id) ?? '';
  const trozo = cuerpo.split(/^## /m).find((t) => t.startsWith(`${nombre}\n`)) ?? '';
  return trozo
    .split('\n')
    .map((l) => /^-\s+(.*)$/.exec(l)?.[1])
    .filter((l): l is string => !!l);
}

describe('la biblioteca de ciencia de la música', () => {
  const r = generar(RAIZ);

  it('cumple las reglas de la casa (las comprueba el mismo script que la genera)', () => {
    expect(r.problemas).toEqual([]);
  });

  it('el índice está al día con las carpetas (si no: npm run ciencia:indice)', () => {
    expect(leer(RUTA_INDICE)).toBe(r.indice);
  });

  it('cada carpeta con FICHA.md está en el índice, y no hay nada en el índice que no sea una carpeta', () => {
    const dir = join(RAIZ, RUTA_BIBLIOTECA);
    const carpetas = readdirSync(dir)
      .filter((c) => statSync(join(dir, c)).isDirectory() && existsSync(join(dir, c, 'FICHA.md')))
      .sort();
    expect(FICHAS_DE_CIENCIA.map((f) => f.id)).toEqual(carpetas);
    expect(carpetas.length).toBeGreaterThanOrEqual(25);
    expect(carpetas.length).toBeLessThanOrEqual(40);
  });

  it('están los temas del encargo', () => {
    const ids = FICHAS_DE_CIENCIA.map((f) => f.id);
    for (const id of OBLIGATORIAS) expect(ids).toContain(id);
  });

  it('cada ficha tiene su evidencia, al menos una fuente con DOI o PMID y sus cinco secciones', () => {
    for (const f of FICHAS_DE_CIENCIA) {
      expect(['A', 'B', 'C', 'D'], f.id).toContain(f.evidencia);
      expect(f.fuentes.length, f.id).toBeGreaterThan(0);
      for (const fu of f.fuentes) expect(fu.doi ?? fu.pmid, f.id).toBeTruthy();
      for (const s of SECCIONES) expect(seccion(f.id, s).length, `${f.id} · ${s}`).toBeGreaterThan(0);
      expect(seccion(f.id, 'Qué dice la ciencia').length, f.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('la escala en palabras del código es la misma que la del script', () => {
    expect(EVIDENCIAS_EN_PALABRAS).toEqual(EVIDENCIAS);
  });

  it('lo que aura puede decir y la receta no prometen salud ni nombran a nadie a quien imitar', () => {
    for (const f of FICHAS_DE_CIENCIA) {
      for (const linea of [...seccion(f.id, 'Lo que aura puede decir'), ...seccion(f.id, 'Cómo se lleva a la receta')]) {
        expect(linea, f.id).not.toMatch(PROMESAS_DE_SALUD);
        expect(pareceImitacion(linea), f.id).toBeNull();
      }
      expect(pareceImitacion(f.esencial), f.id).toBeNull();
    }
  });

  it('lo esencial es lo que dice la ficha, y dos fichas cualesquiera caben enteras en el bloque', () => {
    for (const f of FICHAS_DE_CIENCIA) {
      expect(f.esencial).toBe(esencialDe(f));
      expect(f.puede).toBe(seccion(f.id, 'Lo que aura puede decir')[0]);
      expect(f.nunca).toBe(seccion(f.id, 'Lo que aura NO dice nunca')[0]);
      expect(f.receta).toBe(seccion(f.id, 'Cómo se lleva a la receta')[0]);
    }
    for (const a of FICHAS_DE_CIENCIA) {
      for (const b of FICHAS_DE_CIENCIA) {
        if (a.id === b.id) continue;
        const { ids, bloque } = bloqueDeCiencia([a.id, b.id]);
        expect(ids, `${a.id} + ${b.id}`).toEqual([a.id, b.id]);
        expect(bloque.length).toBeLessThanOrEqual(TOPE_DEL_BLOQUE_DE_CIENCIA);
        expect(bloque).toContain(b.receta);
      }
    }
  });

  it('el LEEME dice las cifras que salen del índice y nombra cada ficha', () => {
    const leeme = leer(`${RUTA_BIBLIOTECA}/LEEME.md`);
    const es = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
    expect(leeme).toContain(`${es(ESTUDIOS_EN_LAS_REVISIONES)} estudios`);
    expect(leeme).toContain(`${FUENTES_COMPROBADAS} fuentes`);
    expect(leeme).toContain(`${REVISIONES_CITADAS} revisiones`);
    for (const f of FICHAS_DE_CIENCIA) expect(leeme, f.id).toContain(`\`${f.id}\``);
    expect(r.estudios).toBe(ESTUDIOS_EN_LAS_REVISIONES);
  });
});
