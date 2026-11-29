/**
 * El índice generado tiene que estar al día con las carpetas de `skills-musica/`:
 * si alguien cambia una skill y no corre `npm run skills:indice`, esto se cae.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generar, RUTA_INDICE, RUTA_PACK, RUTA_TERCEROS } from '../../../../scripts/skills-musica-indice.mjs';
import { pareceImitacion, PROMESAS_DE_SALUD } from '../reglas';
import { cuerpoDeSkill } from './cuerpos';
import { SKILLS_DE_MUSICA } from './indice.generado';

const RAIZ = resolve(__dirname, '../../../..');
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');

const OBLIGATORIAS = [
  'musica-que-no-suene-a-ia',
  'musica-del-momento-al-sonido',
  'musica-artista-a-rasgos',
  'musica-receta-por-secciones',
  'musica-preguntar-sin-formulario',
  'musica-letra-en-castellano',
  'musica-armonia-para-quien-escucha',
  'musica-sorprendeme',
  'musica-playlist-con-hilo',
  'musica-motores',
  'musica-estilo-funk',
  'musica-estilo-rumba-y-flamenco',
  'musica-estilo-bolero-y-latino',
  'musica-estilo-lofi-y-chill',
  'musica-estilo-jazz',
  'musica-estilo-electronica',
];

describe('el pack «musica»', () => {
  const r = generar(RAIZ);

  it('cumple las reglas de la casa (las comprueba el mismo script que lo genera)', () => {
    expect(r.problemas).toEqual([]);
  });

  it('el índice y TERCEROS.md están al día con las carpetas (si no: npm run skills:indice)', () => {
    expect(leer(RUTA_INDICE)).toBe(r.indice);
    expect(leer(RUTA_TERCEROS)).toBe(r.terceros);
  });

  it('cada carpeta con SKILL.md está en el índice, y no hay nada en el índice que no sea una carpeta', () => {
    const dir = join(RAIZ, RUTA_PACK);
    const carpetas = readdirSync(dir)
      .filter((c) => statSync(join(dir, c)).isDirectory() && existsSync(join(dir, c, 'SKILL.md')))
      .sort();
    expect(SKILLS_DE_MUSICA.map((s) => s.id)).toEqual(carpetas);
  });

  it('están las del encargo', () => {
    const ids = SKILLS_DE_MUSICA.map((s) => s.id);
    for (const id of OBLIGATORIAS) expect(ids).toContain(id);
  });

  it('los estilos van marcados como borrador hasta el sí de Víctor', () => {
    for (const s of SKILLS_DE_MUSICA.filter((x) => x.estilo)) expect(s.borrador).toBe('revisar con Víctor');
  });

  it('lo de fuera lleva su fuente, una licencia abierta y el texto de la licencia', () => {
    for (const s of SKILLS_DE_MUSICA.filter((x) => x.fuente)) {
      expect(['MIT', 'Apache-2.0', 'CC-BY-4.0']).toContain(s.licencia);
      const [, owner, repo] = /^https:\/\/github\.com\/([^/]+)\/([^/]+)/.exec(s.fuente!) ?? [];
      expect(existsSync(join(RAIZ, RUTA_PACK, 'licencias', `${owner}__${repo}.txt`))).toBe(true);
    }
  });

  it('ninguna promete salud, ni pide parecerse a alguien con nombre', () => {
    for (const s of SKILLS_DE_MUSICA) {
      const cuerpo = cuerpoDeSkill(s.id) ?? '';
      expect(cuerpo, s.id).not.toMatch(PROMESAS_DE_SALUD);
      expect(pareceImitacion(s.esencial), s.id).toBeNull();
      expect(pareceImitacion(s.cuando), s.id).toBeNull();
      expect(pareceImitacion(cuerpo), s.id).toBeNull();
    }
  });

  it('tres esenciales caben en el bloque de la charla', () => {
    for (const s of SKILLS_DE_MUSICA) expect(s.esencial.length, s.id).toBeLessThanOrEqual(760);
  });
});
